<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Review\UpdateReviewVisibilityRequest;
use App\Models\Review;
use App\Models\User;
use App\Services\ReviewService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminReviewController extends Controller
{
    /**
     * API-ARN-12: Admin List All Reviews with Filters
     */
    public function index(Request $request): JsonResponse
    {
        $query = Review::query()->with(['user', 'camera', 'hiddenByUser']);

        if ($request->has('is_visible')) {
            $query->where('is_visible', $request->boolean('is_visible'));
        }

        if ($request->filled('camera_id')) {
            $query->where('camera_id', $request->string('camera_id'));
        }

        if ($request->filled('rating')) {
            $query->where('rating', $request->integer('rating'));
        }

        if ($request->filled('search')) {
            $search = '%'.$request->string('search').'%';
            $query->where(function ($q) use ($search) {
                $q->where('comment', 'like', $search)
                    ->orWhereHas('user', fn ($u) => $u->where('name', 'like', $search))
                    ->orWhereHas('camera', fn ($c) => $c->where('name', 'like', $search));
            });
        }

        $reviews = $query->orderByDesc('created_at')->paginate($request->integer('per_page', 15));

        return response()->json([
            'success' => true,
            'message' => 'Daftar ulasan pelanggan berhasil dimuat.',
            'data' => $reviews->items(),
            'meta' => [
                'current_page' => $reviews->currentPage(),
                'last_page' => $reviews->lastPage(),
                'total' => $reviews->total(),
            ],
        ]);
    }

    /**
     * API-ARN-13: Admin Toggle Review Visibility (Moderation)
     */
    public function toggleVisibility(UpdateReviewVisibilityRequest $request, string $id, ReviewService $service): JsonResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        /** @var Review|null $review */
        $review = Review::query()->find($id);

        if (! $review) {
            return response()->json(['success' => false, 'message' => 'Ulasan tidak ditemukan.'], 404);
        }

        $isVisible = $request->boolean('is_visible');
        $updated = $service->toggleVisibility($review, $isVisible, $admin);

        return response()->json([
            'success' => true,
            'message' => $isVisible ? 'Ulasan telah ditampilkan kembali ke publik.' : 'Ulasan telah disembunyikan dari tampilan publik.',
            'data' => $updated,
        ]);
    }
}
