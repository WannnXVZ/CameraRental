<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $return_id
 * @property string $booking_item_unit_id
 * @property Carbon $returned_at
 * @property int $late_days
 * @property string $condition_result
 * @property array<string, mixed>|null $checklist
 * @property list<string>|null $photo_paths
 * @property string|null $notes
 * @property string $inspected_by
 * @property Carbon $inspected_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read RentalReturn $rentalReturn
 * @property-read BookingItemUnit $bookingItemUnit
 * @property-read User $inspector
 */
class ReturnItem extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'return_id',
        'booking_item_unit_id',
        'returned_at',
        'late_days',
        'condition_result',
        'checklist',
        'photo_paths',
        'notes',
        'inspected_by',
        'inspected_at',
    ];

    protected function casts(): array
    {
        return [
            'returned_at' => 'datetime',
            'inspected_at' => 'datetime',
            'late_days' => 'integer',
            'checklist' => 'array',
            'photo_paths' => 'array',
        ];
    }

    /**
     * @return BelongsTo<RentalReturn, $this>
     */
    public function rentalReturn(): BelongsTo
    {
        return $this->belongsTo(RentalReturn::class, 'return_id');
    }

    /**
     * @return BelongsTo<BookingItemUnit, $this>
     */
    public function bookingItemUnit(): BelongsTo
    {
        return $this->belongsTo(BookingItemUnit::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function inspector(): BelongsTo
    {
        return $this->belongsTo(User::class, 'inspected_by');
    }

    /**
     * @return HasMany<Penalty, $this>
     */
    public function penalties(): HasMany
    {
        return $this->hasMany(Penalty::class);
    }
}
