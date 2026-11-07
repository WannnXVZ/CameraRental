<?php

namespace App\Http\Controllers\Api\V1\Profile;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\StoreDeviceTokenRequest;
use App\Models\DeviceToken;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class DeviceTokenController extends Controller
{
    /**
     * API-PRF-03: Register Android / Expo Device Push Token
     */
    public function store(StoreDeviceTokenRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var DeviceToken $deviceToken */
        $deviceToken = DeviceToken::query()->updateOrCreate(
            [
                'user_id' => $user->id,
                'token' => $request->string('token')->trim(),
            ],
            [
                'platform' => $request->string('platform', 'android')->lower(),
                'device_name' => $request->string('device_name'),
                'last_used_at' => now(),
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Token perangkat berhasil didaftarkan.',
            'data' => [
                'device_token' => $deviceToken,
            ],
        ], Response::HTTP_CREATED);
    }

    /**
     * API-PRF-04: Remove Device Push Token
     */
    public function destroy(Request $request, string $token): Response
    {
        /** @var User $user */
        $user = $request->user();

        $deleted = DeviceToken::query()
            ->where('user_id', $user->id)
            ->where('token', $token)
            ->delete();

        if (! $deleted) {
            return response()->noContent(Response::HTTP_NOT_FOUND);
        }

        return response()->noContent();
    }
}

