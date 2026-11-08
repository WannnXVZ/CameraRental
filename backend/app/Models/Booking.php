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
 * @property string $booking_code
 * @property string $user_id
 * @property string $status
 * @property string $fulfillment_method
 * @property string $customer_name
 * @property string $customer_email
 * @property string $customer_phone
 * @property array<string, mixed>|null $delivery_address_snapshot
 * @property float $rental_subtotal
 * @property float $delivery_fee
 * @property float $deposit_amount
 * @property float $total_amount
 * @property Carbon $start_date
 * @property Carbon $end_date
 * @property Carbon $expires_at
 * @property Carbon|null $confirmed_at
 * @property Carbon|null $cancelled_at
 * @property Carbon|null $completed_at
 * @property string|null $cancel_reason
 * @property string|null $cancelled_by
 * @property string|null $notes
 * @property string|null $idempotency_key
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User $user
 * @property-read Collection<int, BookingItem> $items
 * @property-read Payment|null $payment
 * @property-read RentalReturn|null $rentalReturn
 * @property-read Fulfillment|null $outboundFulfillment
 * @property-read Invoice|null $invoice
 * @property-read Collection<int, Fulfillment> $fulfillments
 * @property-read Collection<int, Penalty> $penalties
 * @property-read Collection<int, Invoice> $invoices
 */
class Booking extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'booking_code',
        'user_id',
        'status',
        'fulfillment_method',
        'customer_name',
        'customer_email',
        'customer_phone',
        'delivery_address_snapshot',
        'rental_subtotal',
        'delivery_fee',
        'deposit_amount',
        'total_amount',
        'start_date',
        'end_date',
        'expires_at',
        'confirmed_at',
        'cancelled_at',
        'completed_at',
        'cancel_reason',
        'cancelled_by',
        'notes',
        'idempotency_key',
    ];

    protected function casts(): array
    {
        return [
            'delivery_address_snapshot' => 'array',
            'rental_subtotal' => 'float',
            'delivery_fee' => 'float',
            'deposit_amount' => 'float',
            'total_amount' => 'float',
            'start_date' => 'date',
            'end_date' => 'date',
            'expires_at' => 'datetime',
            'confirmed_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return HasMany<BookingItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(BookingItem::class);
    }

    /**
     * @return HasOne<Payment, $this>
     */
    public function payment(): HasOne
    {
        return $this->hasOne(Payment::class);
    }

    /**
     * @return HasMany<BookingDocument, $this>
     */
    public function documents(): HasMany
    {
        return $this->hasMany(BookingDocument::class);
    }

    /**
     * @return HasMany<BookingStatusHistory, $this>
     */
    public function statusHistories(): HasMany
    {
        return $this->hasMany(BookingStatusHistory::class);
    }

    /**
     * @return HasMany<Fulfillment, $this>
     */
    public function fulfillments(): HasMany
    {
        return $this->hasMany(Fulfillment::class);
    }

    /**
     * @return HasOne<Fulfillment, $this>
     */
    public function outboundFulfillment(): HasOne
    {
        /** @var HasOne<Fulfillment, $this> $relation */
        $relation = $this->hasOne(Fulfillment::class)->where('direction', 'outbound');

        return $relation;
    }

    /**
     * @return HasOne<RentalReturn, $this>
     */
    public function rentalReturn(): HasOne
    {
        return $this->hasOne(RentalReturn::class);
    }

    /**
     * @return HasMany<Penalty, $this>
     */
    public function penalties(): HasMany
    {
        return $this->hasMany(Penalty::class);
    }

    /**
     * @return HasMany<Invoice, $this>
     */
    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    /**
     * @return HasOne<Invoice, $this>
     */
    public function invoice(): HasOne
    {
        return $this->hasOne(Invoice::class)->latestOfMany();
    }
}
