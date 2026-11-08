<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $booking_id
 * @property string $direction
 * @property string $method
 * @property string $status
 * @property Carbon|null $scheduled_at
 * @property array<string, mixed>|null $address_snapshot
 * @property float $fee
 * @property string|null $courier_name
 * @property string|null $courier_phone
 * @property Carbon|null $completed_at
 * @property string|null $failure_reason
 * @property string|null $proof_path
 * @property string|null $notes
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Booking $booking
 */
class Fulfillment extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'booking_id',
        'direction',
        'method',
        'status',
        'scheduled_at',
        'address_snapshot',
        'fee',
        'courier_name',
        'courier_phone',
        'completed_at',
        'failure_reason',
        'proof_path',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_at' => 'datetime',
            'completed_at' => 'datetime',
            'address_snapshot' => 'array',
            'fee' => 'float',
        ];
    }

    /**
     * @return BelongsTo<Booking, $this>
     */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
