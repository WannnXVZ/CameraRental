<?php

namespace App\Http\Controllers\Api\V1\Address;

use App\Http\Controllers\Controller;
use App\Http\Requests\Address\StoreAddressRequest;
use App\Http\Requests\Address\UpdateAddressRequest;
use App\Models\Address;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AddressController extends Controller
{
    /**
     * Display a listing of the user's addresses.
     */
    public function index(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $addresses = $user->addresses()
            ->orderByDesc('is_primary')
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'message' => 'Alamat berhasil diambil.',
            'data' => $addresses,
        ]);
    }

    /**
     * Store a newly created address in storage.
     */
    public function store(StoreAddressRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $validated = $request->validated();

        $address = DB::transaction(function () use ($user, $validated) {
            $hasExisting = $user->addresses()->exists();
            $isPrimary = ! $hasExisting || ! empty($validated['is_primary']);

            if ($isPrimary && $hasExisting) {
                $user->addresses()->update(['is_primary' => false]);
            }

            $validated['user_id'] = $user->id;
            $validated['is_primary'] = $isPrimary;

            /** @var Address $created */
            $created = Address::query()->create($validated);

            return $created;
        });

        return response()->json([
            'message' => 'Alamat berhasil ditambahkan.',
            'data' => $address,
        ], 201);
    }

    /**
     * Display the specified address.
     */
    public function show(Request $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $address = $user->addresses()->find($id);

        if (! $address) {
            return response()->json([
                'message' => 'Alamat tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'message' => 'Detail alamat berhasil diambil.',
            'data' => $address,
        ]);
    }

    /**
     * Update the specified address in storage.
     */
    public function update(UpdateAddressRequest $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $address = $user->addresses()->find($id);

        if (! $address) {
            return response()->json([
                'message' => 'Alamat tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validated();

        DB::transaction(function () use ($user, $address, $validated) {
            if (isset($validated['is_primary']) && (bool) $validated['is_primary']) {
                $user->addresses()->where('id', '!=', $address->id)->update(['is_primary' => false]);
            }

            $address->update($validated);
        });

        return response()->json([
            'message' => 'Alamat berhasil diperbarui.',
            'data' => $address->fresh(),
        ]);
    }

    /**
     * Remove the specified address from storage.
     */
    public function destroy(Request $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $address = $user->addresses()->find($id);

        if (! $address) {
            return response()->json([
                'message' => 'Alamat tidak ditemukan.',
            ], 404);
        }

        DB::transaction(function () use ($user, $address) {
            $wasPrimary = (bool) $address->is_primary;
            $address->delete();

            // OQ-34: If primary deleted and user has remaining addresses, promote the newest one
            if ($wasPrimary) {
                $nextPrimary = $user->addresses()->latest()->first();
                if ($nextPrimary) {
                    $nextPrimary->update(['is_primary' => true]);
                }
            }
        });

        return response()->json([
            'message' => 'Alamat berhasil dihapus.',
        ]);
    }

    /**
     * Set the specified address as the primary address.
     */
    public function setPrimary(Request $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $address = $user->addresses()->find($id);

        if (! $address) {
            return response()->json([
                'message' => 'Alamat tidak ditemukan.',
            ], 404);
        }

        DB::transaction(function () use ($user, $address) {
            $user->addresses()->where('id', '!=', $address->id)->update(['is_primary' => false]);
            $address->update(['is_primary' => true]);
        });

        return response()->json([
            'message' => 'Alamat utama berhasil diperbarui.',
            'data' => $address->fresh(),
        ]);
    }
}
