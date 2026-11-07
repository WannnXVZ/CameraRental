<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Camera\StoreCameraRequest;
use App\Http\Requests\Admin\Camera\UpdateCameraRequest;
use App\Models\Camera;
use App\Models\CameraImage;
use App\Models\CameraSpecification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CameraController extends Controller
{
    /**
     * API-AIV-06: List All Cameras with Inventory Metrics (Admin)
     */
    public function index(Request $request): JsonResponse
    {
        $query = Camera::query()
            ->with(['category', 'primaryImage'])
            ->withCount([
                'units as total_units_count',
                'units as active_units_count' => function ($q): void {
                    $q->where('operational_status', 'active');
                },
                'units as maintenance_units_count' => function ($q): void {
                    $q->where('operational_status', 'maintenance');
                },
            ]);

        $like = DB::connection()->getDriverName() === 'pgsql' ? 'ilike' : 'like';

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->string('category_id'));
        }

        if ($request->filled('search')) {
            $search = '%'.(string) $request->string('search').'%';
            $query->where(function ($q) use ($search, $like): void {
                $q->where('name', $like, $search)
                    ->orWhere('brand', $like, $search);
            });
        }

        $perPage = $request->integer('per_page', 20);
        $paginated = $query->latest()->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Daftar inventaris kamera berhasil diambil.',
            'data' => $paginated->items(),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    /**
     * API-AIV-07: Create Camera with Specifications and Images
     */
    public function store(StoreCameraRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $camera = DB::transaction(function () use ($validated) {
            $name = (string) $validated['name'];
            $slug = Str::slug($name);

            // Ensure unique slug
            $existingCount = Camera::query()->where('slug', 'like', $slug.'%')->count();
            if ($existingCount > 0) {
                $slug .= '-'.($existingCount + 1);
            }

            /** @var Camera $camera */
            $camera = Camera::query()->create([
                'category_id' => $validated['category_id'],
                'name' => $name,
                'slug' => $slug,
                'brand' => $validated['brand'],
                'description' => $validated['description'] ?? null,
                'kit_contents' => $validated['kit_contents'] ?? null,
                'daily_price' => $validated['daily_price'],
                'replacement_value' => $validated['replacement_value'] ?? null,
                'is_active' => $validated['is_active'] ?? true,
            ]);

            // Save specifications
            if (! empty($validated['specifications']) && is_array($validated['specifications'])) {
                foreach ($validated['specifications'] as $index => $spec) {
                    CameraSpecification::query()->create([
                        'camera_id' => $camera->id,
                        'spec_name' => $spec['spec_name'],
                        'spec_value' => $spec['spec_value'],
                        'sort_order' => $spec['sort_order'] ?? $index,
                    ]);
                }
            }

            // Save images
            if (! empty($validated['images']) && is_array($validated['images'])) {
                foreach ($validated['images'] as $index => $img) {
                    CameraImage::query()->create([
                        'camera_id' => $camera->id,
                        'storage_path' => $img['storage_path'],
                        'alt_text' => $img['alt_text'] ?? null,
                        'is_primary' => $img['is_primary'] ?? ($index === 0),
                        'sort_order' => $img['sort_order'] ?? $index,
                    ]);
                }
            }

            return $camera->load(['category', 'images', 'specifications']);
        });

        return response()->json([
            'success' => true,
            'message' => 'Kamera berhasil ditambahkan.',
            'data' => $camera,
        ], 201);
    }

    /**
     * API-AIV-08: Camera Detail (Admin)
     */
    public function show(string $id): JsonResponse
    {
        /** @var Camera|null $camera */
        $camera = Camera::query()
            ->with(['category', 'images', 'specifications', 'units'])
            ->find($id);

        if (! $camera) {
            return response()->json([
                'success' => false,
                'message' => 'Kamera tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Detail kamera berhasil diambil.',
            'data' => $camera,
        ]);
    }

    /**
     * API-AIV-09: Update Camera
     */
    public function update(UpdateCameraRequest $request, string $id): JsonResponse
    {
        /** @var Camera|null $camera */
        $camera = Camera::query()->find($id);

        if (! $camera) {
            return response()->json([
                'success' => false,
                'message' => 'Kamera tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validated();

        DB::transaction(function () use ($camera, $validated): void {
            if (isset($validated['name']) && $validated['name'] !== $camera->name) {
                $validated['slug'] = Str::slug((string) $validated['name']);
            }

            $camera->update($validated);

            // Update specifications if provided
            if (isset($validated['specifications']) && is_array($validated['specifications'])) {
                $camera->specifications()->delete();
                foreach ($validated['specifications'] as $index => $spec) {
                    CameraSpecification::query()->create([
                        'camera_id' => $camera->id,
                        'spec_name' => $spec['spec_name'],
                        'spec_value' => $spec['spec_value'],
                        'sort_order' => $spec['sort_order'] ?? $index,
                    ]);
                }
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'Data kamera berhasil diperbarui.',
            'data' => $camera->fresh(['category', 'images', 'specifications']),
        ]);
    }

    /**
     * API-AIV-10: Delete / Archive Camera
     */
    public function destroy(string $id): JsonResponse
    {
        /** @var Camera|null $camera */
        $camera = Camera::query()->find($id);

        if (! $camera) {
            return response()->json([
                'success' => false,
                'message' => 'Kamera tidak ditemukan.',
            ], 404);
        }

        // Check if any unit has active non-released bookings
        $hasActiveBookings = $camera->units()
            ->whereHas('bookingItemUnits', function ($q): void {
                $q->whereNull('released_at');
            })
            ->exists();

        if ($hasActiveBookings) {
            return response()->json([
                'success' => false,
                'message' => 'Kamera tidak dapat dihapus karena salah satu unit fisiknya sedang dialokasikan dalam transaksi sewa aktif.',
            ], 422);
        }

        $camera->delete();

        return response()->json([
            'success' => true,
            'message' => 'Kamera berhasil dihapus (soft delete).',
        ]);
    }
}
