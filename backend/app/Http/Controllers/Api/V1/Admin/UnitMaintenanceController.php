<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UnitMaintenance\StoreMaintenanceRequest;
use App\Http\Requests\Admin\UnitMaintenance\UpdateMaintenanceRequest;
use App\Models\CameraUnit;
use App\Models\UnitMaintenance;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class UnitMaintenanceController extends Controller
{
    /**
     * API-AIV-16: List Maintenance History for a Unit
     */
    public function index(string $unitId): JsonResponse
    {
        /** @var CameraUnit|null $unit */
        $unit = CameraUnit::query()->find($unitId);

        if (! $unit) {
            return response()->json([
                'success' => false,
                'message' => 'Unit fisik tidak ditemukan.',
            ], 404);
        }

        $maintenances = $unit->maintenances()
            ->with('creator')
            ->orderByDesc('start_date')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Riwayat perawatan unit berhasil diambil.',
            'data' => $maintenances,
        ]);
    }

    /**
     * API-AIV-17: Schedule or Register Unit Maintenance
     */
    public function store(StoreMaintenanceRequest $request, string $unitId): JsonResponse
    {
        /** @var CameraUnit|null $unit */
        $unit = CameraUnit::query()->find($unitId);

        if (! $unit) {
            return response()->json([
                'success' => false,
                'message' => 'Unit fisik tidak ditemukan.',
            ], 404);
        }

        /** @var User|null $admin */
        $admin = $request->user();
        $validated = $request->validated();
        $validated['camera_unit_id'] = $unit->id;
        $validated['created_by'] = $admin?->id;
        $validated['status'] = $validated['status'] ?? 'scheduled';

        $maintenance = DB::transaction(function () use ($unit, $validated) {
            /** @var UnitMaintenance $maintenance */
            $maintenance = UnitMaintenance::query()->create($validated);

            // If status is in_progress, update unit operational status to maintenance
            if ($validated['status'] === 'in_progress') {
                $unit->update(['operational_status' => 'maintenance']);
            }

            return $maintenance;
        });

        return response()->json([
            'success' => true,
            'message' => 'Jadwal perawatan unit berhasil disimpan.',
            'data' => $maintenance,
        ], 201);
    }

    /**
     * API-AIV-18: Update Maintenance Record
     */
    public function update(UpdateMaintenanceRequest $request, string $id): JsonResponse
    {
        /** @var UnitMaintenance|null $maintenance */
        $maintenance = UnitMaintenance::query()->with('cameraUnit')->find($id);

        if (! $maintenance) {
            return response()->json([
                'success' => false,
                'message' => 'Catatan perawatan tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validated();

        DB::transaction(function () use ($maintenance, $validated): void {
            $maintenance->update($validated);

            $unit = $maintenance->cameraUnit;
            if ($unit) {
                if (isset($validated['status']) && $validated['status'] === 'in_progress') {
                    $unit->update(['operational_status' => 'maintenance']);
                } elseif (isset($validated['status']) && $validated['status'] === 'completed') {
                    // Check if other in_progress maintenance exists
                    $hasOther = $unit->maintenances()
                        ->where('id', '!=', $maintenance->id)
                        ->where('status', 'in_progress')
                        ->exists();

                    if (! $hasOther && $unit->operational_status === 'maintenance') {
                        $unit->update(['operational_status' => 'active']);
                    }
                }
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'Catatan perawatan berhasil diperbarui.',
            'data' => $maintenance->fresh(),
        ]);
    }

    /**
     * API-AIV-19: Delete Maintenance Record
     */
    public function destroy(string $id): JsonResponse
    {
        /** @var UnitMaintenance|null $maintenance */
        $maintenance = UnitMaintenance::query()->find($id);

        if (! $maintenance) {
            return response()->json([
                'success' => false,
                'message' => 'Catatan perawatan tidak ditemukan.',
            ], 404);
        }

        $maintenance->delete();

        return response()->json([
            'success' => true,
            'message' => 'Catatan perawatan berhasil dihapus.',
        ]);
    }
}
