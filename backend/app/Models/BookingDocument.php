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
 * @property string $guarantee_document_type_id
 * @property string $type_name_snapshot
 * @property bool $is_required_snapshot
 * @property string $storage_path
 * @property string $original_filename
 * @property string $mime_type
 * @property int $size_bytes
 * @property string $file_hash
 * @property string $status
 * @property string|null $rejection_reason
 * @property string|null $verified_by
 * @property Carbon|null $verified_at
 * @property bool $is_current
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Booking $booking
 */
class BookingDocument extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'booking_id',
        'guarantee_document_type_id',
        'type_name_snapshot',
        'is_required_snapshot',
        'storage_path',
        'original_filename',
        'mime_type',
        'size_bytes',
        'file_hash',
        'status',
        'rejection_reason',
        'verified_by',
        'verified_at',
        'is_current',
    ];

    protected function casts(): array
    {
        return [
            'is_required_snapshot' => 'boolean',
            'size_bytes' => 'integer',
            'is_current' => 'boolean',
            'verified_at' => 'datetime',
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
     * @return BelongsTo<GuaranteeDocumentType, $this>
     */
    public function guaranteeDocumentType(): BelongsTo
    {
        return $this->belongsTo(GuaranteeDocumentType::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
