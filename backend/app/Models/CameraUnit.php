<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $camera_id
 * @property string $unit_code
 * @property string|null $serial_number
 * @property string $operational_status
 * @property string|null $condition_notes
 * @property Carbon|null $purchase_date
 * @property Carbon|null $deleted_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class CameraUnit extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $fillable = [
        'camera_id',
        'unit_code',
        'serial_number',
        'operational_status',
        'condition_notes',
        'purchase_date',
    ];

    protected function casts(): array
    {
        return [
            'purchase_date' => 'date',
        ];
    }

    /**
     * @return BelongsTo<Camera, $this>
     */
    public function camera(): BelongsTo
    {
        return $this->belongsTo(Camera::class);
    }

    /**
     * @return HasMany<UnitMaintenance, $this>
     */
    public function maintenances(): HasMany
    {
        return $this->hasMany(UnitMaintenance::class);
    }

    /**
     * @return HasMany<BookingItemUnit, $this>
     */
    public function bookingItemUnits(): HasMany
    {
        return $this->hasMany(BookingItemUnit::class);
    }
}
