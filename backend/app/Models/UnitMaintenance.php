<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $camera_unit_id
 * @property Carbon $start_date
 * @property Carbon $end_date
 * @property string $reason
 * @property string $status
 * @property string|null $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read CameraUnit|null $cameraUnit
 */
class UnitMaintenance extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'camera_unit_id',
        'start_date',
        'end_date',
        'reason',
        'status',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
        ];
    }

    /**
     * @return BelongsTo<CameraUnit, $this>
     */
    public function cameraUnit(): BelongsTo
    {
        return $this->belongsTo(CameraUnit::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
