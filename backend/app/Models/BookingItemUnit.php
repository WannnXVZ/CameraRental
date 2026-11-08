<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $booking_item_id
 * @property string $camera_unit_id
 * @property string $unit_code_snapshot
 * @property Carbon $start_date
 * @property Carbon $end_date
 * @property Carbon|null $released_at
 * @property Carbon|null $handed_over_at
 * @property string|null $handover_condition_notes
 * @property Carbon|null $returned_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read BookingItem $bookingItem
 * @property-read CameraUnit $cameraUnit
 */
class BookingItemUnit extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'booking_item_id',
        'camera_unit_id',
        'unit_code_snapshot',
        'start_date',
        'end_date',
        'released_at',
        'handed_over_at',
        'handover_condition_notes',
        'returned_at',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'released_at' => 'datetime',
            'handed_over_at' => 'datetime',
            'returned_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<BookingItem, $this>
     */
    public function bookingItem(): BelongsTo
    {
        return $this->belongsTo(BookingItem::class);
    }

    /**
     * @return BelongsTo<CameraUnit, $this>
     */
    public function cameraUnit(): BelongsTo
    {
        return $this->belongsTo(CameraUnit::class);
    }
}
