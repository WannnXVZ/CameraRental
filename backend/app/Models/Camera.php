<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $category_id
 * @property string $name
 * @property string $slug
 * @property string $brand
 * @property string|null $description
 * @property string|null $kit_contents
 * @property float $daily_price
 * @property float|null $replacement_value
 * @property bool $is_active
 * @property Carbon|null $deleted_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Collection<int, Review> $reviews
 * @property-read Collection<int, BookingItem> $bookingItems
 * @property-read Collection<int, CameraUnit> $units
 * @property-read int|null $booking_items_count
 * @property-read int|null $total_rental_days
 */
class Camera extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $fillable = [
        'category_id',
        'name',
        'slug',
        'brand',
        'description',
        'kit_contents',
        'daily_price',
        'replacement_value',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'daily_price' => 'float',
            'replacement_value' => 'float',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Category, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * @return HasMany<CameraImage, $this>
     */
    public function images(): HasMany
    {
        return $this->hasMany(CameraImage::class);
    }

    /**
     * @return HasOne<CameraImage, $this>
     */
    public function primaryImage(): HasOne
    {
        return $this->hasOne(CameraImage::class)->ofMany([
            'is_primary' => 'max',
            'sort_order' => 'min',
        ]);
    }

    /**
     * @return HasMany<CameraSpecification, $this>
     */
    public function specifications(): HasMany
    {
        return $this->hasMany(CameraSpecification::class);
    }

    /**
     * @return HasMany<CameraUnit, $this>
     */
    public function units(): HasMany
    {
        return $this->hasMany(CameraUnit::class);
    }

    /**
     * @return HasMany<Review, $this>
     */
    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    /**
     * @return HasMany<BookingItem, $this>
     */
    public function bookingItems(): HasMany
    {
        return $this->hasMany(BookingItem::class);
    }
}
