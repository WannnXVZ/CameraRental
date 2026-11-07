<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CameraUnit\StoreCameraUnitRequest;
use App\Http\Requests\Admin\CameraUnit\UpdateCameraUnitRequest;
use App\Models\Camera;
use App\Models\CameraUnit;
use Illuminate\Http\JsonResponse;

class CameraUnitController extends Controller
{
    /**
     * API-AIV-11: List Units of a Specific Camera
     */
    public function index(string $cameraId): JsonResponse
    {
        /** @var Camera|null $camera */
        $camera = Camera::query()->find($cameraId);

        if (! $camera) {
            return response()->json([
                'success' => false,
                'message' => 'Kamera induk tidak ditemukan.',
            ], 404);
        }

        $units = $camera->units()
            ->with(['maintenances' => function ($q): void {
                $q->latest()->limit(3);
            }])
            ->orderBy('unit_code')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar unit fisik berhasil diambil.',
            'data' => $units,
        ]);
    }

    /**
     * API-AIV-12: Store New Camera Unit
     */
    public function store(StoreCameraUnitRequest $request, string $cameraId): JsonResponse
    {
        /** @var Camera|null $camera */
        $camera = Camera::query()->find($cameraId);

        if (! $camera) {
            return response()->json([
                'success' => false,
                'message' => 'Kamera induk tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validated();
        $validated['camera_id'] = $camera->id;
        $validated['operational_status'] = $validated['operational_status'] ?? 'active';

        /** @var CameraUnit $unit */
        $unit = CameraUnit::query()->create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Unit fisik berhasil didaftarkan.',
            'data' => $unit,
        ], 201);
    }

    /**
     * API-AIV-13: Show Camera Unit Detail
     */
    public function show(string $id): JsonResponse
    {
        /** @var CameraUnit|null $unit */
        $unit = CameraUnit::query()
            ->with(['camera', 'maintenances'])
            ->find($id);

        if (! $unit) {
            return response()->json([
                'success' => false,
                'message' => 'Unit fisik tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Detail unit fisik berhasil diambil.',
            'data' => $unit,
        ]);
    }

    /**
     * API-AIV-14: Update Camera Unit Status & Details
     */
    public function update(UpdateCameraUnitRequest $request, string $id): JsonResponse
    {
        /** @var CameraUnit|null $unit */
        $unit = CameraUnit::query()->find($id);

        if (! $unit) {
            return response()->json([
                'success' => false,
                'message' => 'Unit fisik tidak ditemukan.',
            ], 404);
        }

        $unit->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Data unit fisik berhasil diperbarui.',
            'data' => $unit->fresh(),
        ]);
    }

    /**
     * API-AIV-15: Delete / Decommission Camera Unit
     */
    public function destroy(string $id): JsonResponse
    {
        /** @var CameraUnit|null $unit */
        $unit = CameraUnit::query()->find($id);

        if (! $unit) {
            return response()->json([
                'success' => false,
                'message' => 'Unit fisik tidak ditemukan.',
            ], 404);
        }

        // Cannot delete if allocated in active non-released booking
        $hasActiveBooking = $unit->bookingItemUnits()
            ->whereNull('released_at')
            ->exists();

        if ($hasActiveBooking) {
            return response()->json([
                'success' => false,
                'message' => 'Unit fisik sedang dialokasikan dalam transaksi sewa aktif dan tidak dapat dihapus.',
            ], 422);
        }

        $unit->delete();

        return response()->json([
            'success' => true,
            'message' => 'Unit fisik berhasil dinonaktifkan (soft delete).',
        ]);
    }
}

