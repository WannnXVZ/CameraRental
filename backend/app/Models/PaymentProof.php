<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $payment_id
 * @property string $storage_path
 * @property string $original_filename
 * @property string $mime_type
 * @property int $size_bytes
 * @property string $file_hash
 * @property float $transfer_amount
 * @property Carbon $transfer_date
 * @property string|null $sender_name
 * @property string|null $sender_bank
 * @property string|null $note
 * @property string $review_status
 * @property string|null $reviewed_by
 * @property Carbon|null $reviewed_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class PaymentProof extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'payment_id',
        'storage_path',
        'original_filename',
        'mime_type',
        'size_bytes',
        'file_hash',
        'transfer_amount',
        'transfer_date',
        'sender_name',
        'sender_bank',
        'note',
        'review_status',
        'reviewed_by',
        'reviewed_at',
    ];

    protected function casts(): array
    {
        return [
            'size_bytes' => 'integer',
            'transfer_amount' => 'float',
            'transfer_date' => 'date',
            'reviewed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Payment, $this>
     */
    public function payment(): BelongsTo
    {
        return $this->belongsTo(Payment::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
