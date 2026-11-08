<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $invoice_number
 * @property string $booking_id
 * @property string $type
 * @property string $status
 * @property Carbon $issued_at
 * @property Carbon|null $due_at
 * @property Carbon|null $paid_at
 * @property Carbon|null $voided_at
 * @property float $subtotal
 * @property float $delivery_fee
 * @property float $penalty_total
 * @property float $total
 * @property array<string, mixed> $snapshot
 * @property string|null $pdf_path
 * @property string|null $void_reason
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Booking $booking
 */
class Invoice extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'invoice_number',
        'booking_id',
        'type',
        'status',
        'issued_at',
        'due_at',
        'paid_at',
        'voided_at',
        'subtotal',
        'delivery_fee',
        'penalty_total',
        'total',
        'snapshot',
        'pdf_path',
        'void_reason',
    ];

    protected function casts(): array
    {
        return [
            'issued_at' => 'datetime',
            'due_at' => 'datetime',
            'paid_at' => 'datetime',
            'voided_at' => 'datetime',
            'subtotal' => 'float',
            'delivery_fee' => 'float',
            'penalty_total' => 'float',
            'total' => 'float',
            'snapshot' => 'array',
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
