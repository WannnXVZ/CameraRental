<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminSettingController extends Controller
{
    /**
     * API-SET-01: Get All System Settings
     */
    public function index(): JsonResponse
    {
        $settings = Setting::query()->with('updatedByUser:id,name')->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar pengaturan sistem berhasil dimuat.',
            'data' => $settings,
        ]);
    }

    /**
     * API-SET-02: Update System Settings
     */
    public function update(Request $request): JsonResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        $request->validate([
            'settings' => ['required', 'array'],
        ]);

        $input = $request->input('settings');

        // Support both key-value dictionary and array of setting objects
        if (is_array($input)) {
            foreach ($input as $key => $val) {
                if (is_array($val) && isset($val['key'], $val['value'])) {
                    $settingKey = (string) $val['key'];
                    $settingVal = $val['value'];
                    $desc = $val['description'] ?? null;
                } else {
                    $settingKey = (string) $key;
                    $settingVal = $val;
                    $desc = null;
                }

                Setting::set($settingKey, $settingVal, $admin->id, $desc);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Pengaturan sistem berhasil diperbarui.',
            'data' => Setting::query()->with('updatedByUser:id,name')->get(),
        ]);
    }
}
