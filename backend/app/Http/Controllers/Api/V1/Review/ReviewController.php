<?php

namespace App\Http\Controllers\Api\V1\Review;

use App\Http\Controllers\Controller;
use App\Http\Requests\Review\CreateReviewRequest;
use App\Models\Camera;
use App\Models\Review;
use App\Models\User;
use App\Services\ReviewService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    /**
     * API-REV-01: Public List Approved Reviews for a Camera
     */
    public function indexByCamera(Request $request, string $cameraIdentifier): JsonResponse
    {
        /** @var Camera|null $camera */
        $camera = Camera::query()
            ->where('id', $cameraIdentifier)
            ->orWhere('slug', $cameraIdentifier)
            ->first();

        if (! $camera) {
            return response()->json(['success' => false, 'message' => 'Kamera tidak ditemukan.'], 404);
        }

        $reviews = Review::query()
            ->where('camera_id', $camera->id)
            ->where('is_visible', true)
            ->with(['user:id,name'])
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 10));

        $averageRating = Review::query()
            ->where('camera_id', $camera->id)
            ->where('is_visible', true)
            ->avg('rating');

        return response()->json([
            'success' => true,
            'message' => 'Daftar ulasan kamera berhasil diambil.',
            'data' => $reviews->items(),
            'meta' => [
                'average_rating' => $averageRating ? round((float) $averageRating, 1) : 0,
                'total_reviews' => $reviews->total(),
                'current_page' => $reviews->currentPage(),
                'last_page' => $reviews->lastPage(),
            ],
        ]);
    }

    /**
     * API-REV-02: Customer Submit Review for Completed Booking Item
     */
    public function store(CreateReviewRequest $request, string $bookingId, string $itemId, ReviewService $service): JsonResponse
    {
        /** @var User $customer */
        $customer = $request->user();

        $rating = $request->integer('rating');
        $comment = $request->string('comment')->value();

        $review = $service->createReview($customer, $bookingId, $itemId, $rating, $comment);

        return response()->json([
            'success' => true,
            'message' => 'Ulasan Anda berhasil dikirimkan. Terima kasih atas masukan Anda!',
            'data' => $review,
        ], 201);
    }

    /**
     * API-REV-03: Customer View Own Reviews
     */
    public function myReviews(Request $request): JsonResponse
    {
        /** @var User $customer */
        $customer = $request->user();

        $reviews = Review::query()
            ->where('user_id', $customer->id)
            ->with(['camera', 'bookingItem'])
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 15));

        return response()->json([
            'success' => true,
            'message' => 'Riwayat ulasan Anda berhasil diambil.',
            'data' => $reviews->items(),
            'meta' => [
                'current_page' => $reviews->currentPage(),
                'last_page' => $reviews->lastPage(),
                'total' => $reviews->total(),
            ],
        ]);
    }
}
