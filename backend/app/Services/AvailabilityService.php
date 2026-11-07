<?php

namespace App\Services;

use App\Models\Camera;
use App\Models\CameraUnit;
use Illuminate\Database\Eloquent\Builder;

class AvailabilityService
{
    /**
     * Get a query builder for available physical units of a camera within a date range.
     *
     * @return Builder<CameraUnit>
     */
    public function getAvailableUnitsQuery(string $cameraId, string $startDate, string $endDate): Builder
    {
        return CameraUnit::query()
            ->where('camera_id', $cameraId)
            ->where('operational_status', 'active')
            ->whereDoesntHave('maintenances', function (Builder $query) use ($startDate, $endDate): void {
                $query->whereIn('status', ['scheduled', 'in_progress'])
                    ->where('start_date', '<=', $endDate)
                    ->where('end_date', '>=', $startDate);
            })
            ->whereDoesntHave('bookingItemUnits', function (Builder $query) use ($startDate, $endDate): void {
                $query->whereNull('released_at')
                    ->where('start_date', '<=', $endDate)
                    ->where('end_date', '>=', $startDate);
            });
    }

    /**
     * Get the count of available physical units for a camera.
     */
    public function getAvailableUnitsCount(string $cameraId, string $startDate, string $endDate): int
    {
        return $this->getAvailableUnitsQuery($cameraId, $startDate, $endDate)->count();
    }

    /**
     * Determine if a camera has enough available units for a given duration and quantity.
     */
    public function isCameraAvailable(string $cameraId, string $startDate, string $endDate, int $quantity = 1): bool
    {
        return $this->getAvailableUnitsCount($cameraId, $startDate, $endDate) >= $quantity;
    }

    /**
     * Format availability information for a camera.
     *
     * @return array{
     *     total_units: int,
     *     available_units: int,
     *     is_available: bool,
     *     start_date: string|null,
     *     end_date: string|null
     * }
     */
    public function checkAvailability(Camera $camera, ?string $startDate = null, ?string $endDate = null, int $quantity = 1): array
    {
        $totalUnits = $camera->units()->where('operational_status', 'active')->count();

        if (! $startDate || ! $endDate) {
            return [
                'total_units' => $totalUnits,
                'available_units' => $totalUnits,
                'is_available' => $totalUnits >= $quantity,
                'start_date' => null,
                'end_date' => null,
            ];
        }

        $availableCount = $this->getAvailableUnitsCount($camera->id, $startDate, $endDate);

        return [
            'total_units' => $totalUnits,
            'available_units' => $availableCount,
            'is_available' => $availableCount >= $quantity,
            'start_date' => $startDate,
            'end_date' => $endDate,
        ];
    }
}

