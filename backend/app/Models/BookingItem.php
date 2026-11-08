<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $booking_id
 * @property string $camera_id
 * @property string $camera_name_snapshot
 * @property float $daily_price_snapshot
 * @property int $quantity
 * @property Carbon $start_date
 * @property Carbon $end_date
 * @property int $total_days
 * @property float $subtotal
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Review|null $review
 * @property-read Booking $booking
 * @property-read Camera $camera
 * @property-read Collection<int, BookingItemUnit> $itemUnits
 */
class BookingItem extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'booking_id',
        'camera_id',
        'camera_name_snapshot',
        'daily_price_snapshot',
        'quantity',
        'start_date',
        'end_date',
        'total_days',
        'subtotal',
    ];

    protected function casts(): array
    {
        return [
            'daily_price_snapshot' => 'float',
            'quantity' => 'integer',
            'start_date' => 'date',
            'end_date' => 'date',
            'total_days' => 'integer',
            'subtotal' => 'float',
        ];
    }

    /**
     * @return BelongsTo<Booking, $this>
     */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    /**
     * @return BelongsTo<Camera, $this>
     */
    public function camera(): BelongsTo
    {
        return $this->belongsTo(Camera::class);
    }

    /**
     * @return HasMany<BookingItemUnit, $this>
     */
    public function itemUnits(): HasMany
    {
        return $this->hasMany(BookingItemUnit::class);
    }

    /**
     * @return HasOne<Review, $this>
     */
    public function review(): HasOne
    {
        return $this->hasOne(Review::class);
    }
}
