<?php

namespace App\Http\Controllers\Api\V1\Catalog;

use App\Http\Controllers\Controller;
use App\Http\Requests\Catalog\CatalogIndexRequest;
use App\Http\Requests\Catalog\CheckAvailabilityRequest;
use App\Models\Camera;
use App\Services\AvailabilityService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CameraController extends Controller
{
    /**
     * API-CAT-01: List Cameras with Filtering and Date-Range Availability
     */
    public function index(CatalogIndexRequest $request, AvailabilityService $availabilityService): JsonResponse
    {
        $query = Camera::query()
            ->where('is_active', true)
            ->with(['category', 'primaryImage', 'specifications']);

        $like = DB::connection()->getDriverName() === 'pgsql' ? 'ilike' : 'like';

        // Filter by category slug or ID
        if ($request->filled('category')) {
            $categoryVal = (string) $request->string('category');
            $query->whereHas('category', function (Builder $q) use ($categoryVal): void {
                $q->where('slug', $categoryVal)->orWhere('id', $categoryVal);
            });
        }

        // Filter by brand
        if ($request->filled('brand')) {
            $query->where('brand', $like, (string) $request->string('brand'));
        }

        // Filter by search keyword
        if ($request->filled('search')) {
            $search = '%'.(string) $request->string('search').'%';
            $query->where(function (Builder $q) use ($search, $like): void {
                $q->where('name', $like, $search)
                    ->orWhere('brand', $like, $search)
                    ->orWhere('description', $like, $search);
            });
        }

        // Filter by price range
        if ($request->filled('min_price')) {
            $query->where('daily_price', '>=', $request->float('min_price'));
        }
        if ($request->filled('max_price')) {
            $query->where('daily_price', '<=', $request->float('max_price'));
        }

        // Filter by date range availability
        $startDate = $request->string('start_date')->value();
        $endDate = $request->string('end_date')->value();

        if ($startDate && $endDate) {
            $query->whereHas('units', function (Builder $unitQuery) use ($startDate, $endDate): void {
                $unitQuery->where('operational_status', 'active')
                    ->whereDoesntHave('maintenances', function (Builder $mQuery) use ($startDate, $endDate): void {
                        $mQuery->whereIn('status', ['scheduled', 'in_progress'])
                            ->where('start_date', '<=', $endDate)
                            ->where('end_date', '>=', $startDate);
                    })
                    ->whereDoesntHave('bookingItemUnits', function (Builder $bQuery) use ($startDate, $endDate): void {
                        $bQuery->whereNull('released_at')
                            ->where('start_date', '<=', $endDate)
                            ->where('end_date', '>=', $startDate);
                    });
            });
        }

        // Sorting
        $sort = $request->string('sort', 'latest')->value();
        match ($sort) {
            'price_asc' => $query->orderBy('daily_price', 'asc'),
            'price_desc' => $query->orderBy('daily_price', 'desc'),
            'name_asc' => $query->orderBy('name', 'asc'),
            default => $query->latest(),
        };

        $perPage = $request->integer('per_page', 12);
        $paginated = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Daftar katalog kamera berhasil diambil.',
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
     * API-CAT-02: Camera Detail by Slug
     */
    public function show(Request $request, string $slug, AvailabilityService $availabilityService): JsonResponse
    {
        /** @var Camera|null $camera */
        $camera = Camera::query()
            ->where('slug', $slug)
            ->where('is_active', true)
            ->with(['category', 'images', 'specifications'])
            ->first();

        if (! $camera) {
            return response()->json([
                'success' => false,
                'message' => 'Kamera tidak ditemukan atau tidak aktif.',
            ], 404);
        }

        $startDate = $request->filled('start_date') ? (string) $request->string('start_date') : null;
        $endDate = $request->filled('end_date') ? (string) $request->string('end_date') : null;

        $availability = $availabilityService->checkAvailability($camera, $startDate, $endDate);

        return response()->json([
            'success' => true,
            'message' => 'Detail kamera berhasil diambil.',
            'data' => [
                'camera' => $camera,
                'availability' => $availability,
            ],
        ]);
    }

    /**
     * API-AVL-01: Explicit Availability Check Endpoint
     */
    public function availability(CheckAvailabilityRequest $request, string $slug, AvailabilityService $availabilityService): JsonResponse
    {
        /** @var Camera|null $camera */
        $camera = Camera::query()
            ->where('slug', $slug)
            ->where('is_active', true)
            ->first();

        if (! $camera) {
            return response()->json([
                'success' => false,
                'message' => 'Kamera tidak ditemukan.',
            ], 404);
        }

        $startDate = (string) $request->string('start_date');
        $endDate = (string) $request->string('end_date');
        $quantity = $request->integer('quantity', 1);

        $availability = $availabilityService->checkAvailability($camera, $startDate, $endDate, $quantity);

        return response()->json([
            'success' => true,
            'message' => 'Pemeriksaan ketersediaan berhasil.',
            'data' => $availability,
        ]);
    }
}
