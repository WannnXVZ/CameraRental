<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class HealthController extends Controller
{
    /**
     * API-SET-03: System Health Check Endpoint
     */
    public function check(): JsonResponse
    {
        // 1. Database Check
        try {
            DB::connection()->getPdo();
            $databaseOk = true;
        } catch (\Throwable) {
            $databaseOk = false;
        }

        // 2. Storage Check
        try {
            $testKey = 'health_check_' . time() . '.txt';
            Storage::disk('local')->put($testKey, 'ok');
            Storage::disk('local')->delete($testKey);
            $storageOk = true;
        } catch (\Throwable) {
            $storageOk = false;
        }

        // 3. Cache Check
        try {
            Cache::put('health_ping', 'pong', 5);
            $cacheOk = Cache::get('health_ping') === 'pong';
        } catch (\Throwable) {
            $cacheOk = false;
        }

        $services = [
            'database' => $databaseOk,
            'storage' => $storageOk,
            'cache' => $cacheOk,
        ];

        $allHealthy = ! in_array(false, $services, true);

        return response()->json([
            'status' => $allHealthy ? 'healthy' : 'degraded',
            'timestamp' => now()->toIso8601String(),
            'environment' => config('app.env'),
            'version' => '1.0.0',
            'services' => $services,
        ], $allHealthy ? 200 : 503);
    }
}

