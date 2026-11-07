<?php

use App\Http\Controllers\Api\V1\Address\AddressController;
use App\Http\Controllers\Api\V1\Admin\CameraController as AdminCameraController;
use App\Http\Controllers\Api\V1\Admin\CameraUnitController as AdminCameraUnitController;
use App\Http\Controllers\Api\V1\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\V1\Admin\UnitMaintenanceController as AdminUnitMaintenanceController;
use App\Http\Controllers\Api\V1\Auth\AdminAuthController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Catalog\CameraController;
use App\Http\Controllers\Api\V1\Catalog\CategoryController;
use App\Http\Controllers\Api\V1\Profile\DeviceTokenController;
use App\Http\Controllers\Api\V1\Profile\ProfileController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes (v1)
|--------------------------------------------------------------------------
| All routes in this file are automatically prefixed with 'api/v1' as
| configured in bootstrap/app.php.
*/

// ==========================================
// 1. PUBLIC AUTHENTICATION & CATALOG ROUTES
// ==========================================

Route::prefix('auth')->group(function (): void {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/mobile/login', [AuthController::class, 'mobileLogin']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
});

Route::prefix('admin/auth')->group(function (): void {
    Route::post('/login', [AdminAuthController::class, 'login']);
});

// Public Product Catalog
Route::prefix('categories')->group(function (): void {
    Route::get('/', [CategoryController::class, 'index']);
    Route::get('/{slug}', [CategoryController::class, 'show']);
});

Route::prefix('cameras')->group(function (): void {
    Route::get('/', [CameraController::class, 'index']);
    Route::get('/{slug}', [CameraController::class, 'show']);
    Route::get('/{slug}/availability', [CameraController::class, 'availability']);
});

// ==========================================
// 2. PROTECTED CUSTOMER ROUTES
// ==========================================

Route::middleware(['auth:sanctum', 'role:customer'])->group(function (): void {
    // Auth & Account
    Route::prefix('auth')->group(function (): void {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/change-password', [AuthController::class, 'changePassword']);
    });

    // Profile Management
    Route::prefix('profile')->group(function (): void {
        Route::get('/', [ProfileController::class, 'show']);
        Route::patch('/', [ProfileController::class, 'update']);
        Route::post('/device-tokens', [DeviceTokenController::class, 'store']);
        Route::delete('/device-tokens/{token}', [DeviceTokenController::class, 'destroy']);
    });

    // Customer Address Book
    Route::apiResource('addresses', AddressController::class);
    Route::post('/addresses/{address}/set-primary', [AddressController::class, 'setPrimary']);
});

// ==========================================
// 3. PROTECTED ADMIN ROUTES
// ==========================================

Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function (): void {
    // Admin Auth
    Route::prefix('auth')->group(function (): void {
        Route::post('/logout', [AdminAuthController::class, 'logout']);
        Route::get('/me', [AdminAuthController::class, 'me']);
    });

    // Category Management
    Route::apiResource('categories', AdminCategoryController::class);

    // Camera Catalog Management
    Route::apiResource('cameras', AdminCameraController::class);

    // Physical Camera Units
    Route::get('/cameras/{camera}/units', [AdminCameraUnitController::class, 'index']);
    Route::post('/cameras/{camera}/units', [AdminCameraUnitController::class, 'store']);
    Route::get('/units/{unit}', [AdminCameraUnitController::class, 'show']);
    Route::match(['put', 'patch'], '/units/{unit}', [AdminCameraUnitController::class, 'update']);
    Route::delete('/units/{unit}', [AdminCameraUnitController::class, 'destroy']);

    // Unit Maintenance Operations
    Route::get('/units/{unit}/maintenances', [AdminUnitMaintenanceController::class, 'index']);
    Route::post('/units/{unit}/maintenances', [AdminUnitMaintenanceController::class, 'store']);
    Route::match(['put', 'patch'], '/maintenances/{maintenance}', [AdminUnitMaintenanceController::class, 'update']);
    Route::delete('/maintenances/{maintenance}', [AdminUnitMaintenanceController::class, 'destroy']);
});
