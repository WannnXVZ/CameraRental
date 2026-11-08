<?php

namespace App\Http\Controllers\Api\V1\Cart;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cart\AddToCartRequest;
use App\Http\Requests\Cart\UpdateCartItemRequest;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\User;
use App\Services\AvailabilityService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class CartController extends Controller
{
    /**
     * API-CRT-01: View Current Cart with Price & Availability Status
     */
    public function index(Request $request, AvailabilityService $availabilityService): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var Cart $cart */
        $cart = Cart::query()->firstOrCreate(['user_id' => $user->id]);

        $items = $cart->items()->with(['camera.primaryImage'])->get();

        $subtotal = 0.0;
        $totalDeposit = 0.0;
        $formattedItems = [];

        foreach ($items as $item) {
            $camera = $item->camera;
            $startDate = Carbon::parse($item->start_date)->startOfDay();
            $endDate = Carbon::parse($item->end_date)->startOfDay();
            $totalDays = (int) ($startDate->diffInDays($endDate) + 1);

            $itemSubtotal = (float) ($camera->daily_price * $totalDays * $item->quantity);
            $subtotal += $itemSubtotal;

            $itemDeposit = $camera->replacement_value ? ($camera->replacement_value * 0.10 * $item->quantity) : ($itemSubtotal * 0.25);
            $totalDeposit += $itemDeposit;

            $isAvailable = $availabilityService->isCameraAvailable(
                $camera->id,
                $item->start_date->toDateString(),
                $item->end_date->toDateString(),
                $item->quantity
            );

            $formattedItems[] = [
                'id' => $item->id,
                'camera' => $camera,
                'quantity' => $item->quantity,
                'start_date' => $item->start_date->toDateString(),
                'end_date' => $item->end_date->toDateString(),
                'total_days' => $totalDays,
                'subtotal' => $itemSubtotal,
                'deposit_amount' => $itemDeposit,
                'is_available' => $isAvailable,
            ];
        }

        return response()->json([
            'success' => true,
            'message' => 'Keranjang belanja berhasil diambil.',
            'data' => [
                'cart_id' => $cart->id,
                'items' => $formattedItems,
                'subtotal' => $subtotal,
                'total_deposit' => $totalDeposit,
                'estimated_total' => $subtotal + $totalDeposit,
            ],
        ]);
    }

    /**
     * API-CRT-02: Add Camera to Cart
     */
    public function store(AddToCartRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var Cart $cart */
        $cart = Cart::query()->firstOrCreate(['user_id' => $user->id]);

        $validated = $request->validated();
        $cameraId = (string) $validated['camera_id'];
        $startDate = Carbon::parse($validated['start_date'])->toDateString();
        $endDate = Carbon::parse($validated['end_date'])->toDateString();
        $quantity = (int) ($validated['quantity'] ?? 1);

        /** @var CartItem|null $existing */
        $existing = $cart->items()
            ->where('camera_id', $cameraId)
            ->whereDate('start_date', $startDate)
            ->whereDate('end_date', $endDate)
            ->first();

        if ($existing) {
            $existing->update(['quantity' => $existing->quantity + $quantity]);
            $item = $existing;
        } else {
            /** @var CartItem $item */
            $item = $cart->items()->create([
                'camera_id' => $cameraId,
                'start_date' => $startDate,
                'end_date' => $endDate,
                'quantity' => $quantity,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Item berhasil ditambahkan ke keranjang.',
            'data' => $item->load('camera'),
        ], 201);
    }

    /**
     * API-CRT-03: Update Cart Item Quantity or Dates
     */
    public function update(UpdateCartItemRequest $request, string $itemId): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var Cart|null $cart */
        $cart = Cart::query()->where('user_id', $user->id)->first();
        if (! $cart) {
            return response()->json(['success' => false, 'message' => 'Keranjang kosong.'], 404);
        }

        /** @var CartItem|null $item */
        $item = $cart->items()->find($itemId);
        if (! $item) {
            return response()->json(['success' => false, 'message' => 'Item tidak ditemukan di keranjang.'], 404);
        }

        $item->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Item keranjang berhasil diperbarui.',
            'data' => $item->fresh('camera'),
        ]);
    }

    /**
     * API-CRT-04: Remove Item from Cart
     */
    public function destroy(Request $request, string $itemId): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var Cart|null $cart */
        $cart = Cart::query()->where('user_id', $user->id)->first();
        if (! $cart) {
            return response()->json(['success' => false, 'message' => 'Keranjang kosong.'], 404);
        }

        $deleted = $cart->items()->where('id', $itemId)->delete();
        if (! $deleted) {
            return response()->json(['success' => false, 'message' => 'Item tidak ditemukan di keranjang.'], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Item berhasil dihapus dari keranjang.',
        ]);
    }

    /**
     * API-CRT-05: Clear Entire Cart
     */
    public function clear(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var Cart|null $cart */
        $cart = Cart::query()->where('user_id', $user->id)->first();
        if ($cart) {
            $cart->items()->delete();
        }

        return response()->json([
            'success' => true,
            'message' => 'Keranjang belanja berhasil dikosongkan.',
        ]);
    }
}
