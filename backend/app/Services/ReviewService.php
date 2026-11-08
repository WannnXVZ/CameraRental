<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\BookingItem;
use App\Models\Review;
use App\Models\User;
use Symfony\Component\HttpKernel\Exception\HttpException;

class ReviewService
{
    /**
     * Submit a customer review for an item in a completed booking.
     */
    public function createReview(User $customer, string $bookingId, string $bookingItemId, int $rating, ?string $comment): Review
    {
        /** @var Booking|null $booking */
        $booking = Booking::query()
            ->where('id', $bookingId)
            ->where('user_id', $customer->id)
            ->first();

        if (! $booking) {
            throw new HttpException(404, 'Pesanan tidak ditemukan.');
        }

        if ($booking->status !== 'completed') {
            throw new HttpException(422, 'Ulasan hanya dapat diberikan setelah masa sewa tuntas (status completed).');
        }

        /** @var BookingItem|null $item */
        $item = BookingItem::query()
            ->where('id', $bookingItemId)
            ->where('booking_id', $booking->id)
            ->first();

        if (! $item) {
            throw new HttpException(404, 'Item pesanan tidak ditemukan.');
        }

        if (Review::query()->where('booking_item_id', $item->id)->exists()) {
            throw new HttpException(409, 'Ulasan untuk unit/item sewa ini sudah pernah Anda kirimkan.');
        }

        if ($rating < 1 || $rating > 5) {
            throw new HttpException(422, 'Rating harus bernilai antara 1 hingga 5 bintang.');
        }

        /** @var Review $review */
        $review = Review::query()->create([
            'booking_item_id' => $item->id,
            'user_id' => $customer->id,
            'camera_id' => $item->camera_id,
            'rating' => $rating,
            'comment' => $comment,
            'is_visible' => true,
        ]);

        return $review->load(['camera', 'bookingItem']);
    }

    /**
     * Moderate review visibility (admin only).
     */
    public function toggleVisibility(Review $review, bool $isVisible, User $admin): Review
    {
        $review->update([
            'is_visible' => $isVisible,
            'hidden_by' => $isVisible ? null : $admin->id,
        ]);

        return $review->fresh(['user', 'camera', 'hiddenByUser']);
    }
}
