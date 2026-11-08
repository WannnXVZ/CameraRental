<?php

use App\Http\Controllers\Api\V1\Address\AddressController;
use App\Http\Controllers\Api\V1\Admin\AdminBookingController;
use App\Http\Controllers\Api\V1\Admin\AdminDashboardController;
use App\Http\Controllers\Api\V1\Admin\AdminHandoverController;
use App\Http\Controllers\Api\V1\Admin\AdminInvoiceController;
use App\Http\Controllers\Api\V1\Admin\AdminReportController;
use App\Http\Controllers\Api\V1\Admin\AdminReturnController;
use App\Http\Controllers\Api\V1\Admin\AdminReviewController;
use App\Http\Controllers\Api\V1\Admin\AdminSettingController;
use App\Http\Controllers\Api\V1\Admin\CameraController as AdminCameraController;
use App\Http\Controllers\Api\V1\Admin\CameraUnitController as AdminCameraUnitController;
use App\Http\Controllers\Api\V1\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\V1\Admin\UnitMaintenanceController as AdminUnitMaintenanceController;
use App\Http\Controllers\Api\V1\Auth\AdminAuthController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Booking\BookingController;
use App\Http\Controllers\Api\V1\Booking\BookingDocumentController;
use App\Http\Controllers\Api\V1\Booking\PaymentController;
use App\Http\Controllers\Api\V1\Cart\CartController;
use App\Http\Controllers\Api\V1\Catalog\CameraController;
use App\Http\Controllers\Api\V1\Catalog\CategoryController;
use App\Http\Controllers\Api\V1\HealthController;
use App\Http\Controllers\Api\V1\Invoice\InvoiceController;
use App\Http\Controllers\Api\V1\Notification\NotificationController;
use App\Http\Controllers\Api\V1\Profile\DeviceTokenController;
use App\Http\Controllers\Api\V1\Profile\ProfileController;
use App\Http\Controllers\Api\V1\Review\ReviewController;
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
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:auth');
    Route::post('/mobile/login', [AuthController::class, 'mobileLogin'])->middleware('throttle:auth');
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:auth');
    Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:auth');
});

Route::prefix('admin/auth')->group(function (): void {
    Route::post('/login', [AdminAuthController::class, 'login'])->middleware('throttle:auth');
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
    Route::get('/{slug}/reviews', [ReviewController::class, 'indexByCamera']);
});

// Public Master Data for Bookings
Route::get('/guarantee-document-types', [BookingDocumentController::class, 'types']);
Route::get('/payment-methods', [PaymentController::class, 'methods']);
Route::get('/health', [HealthController::class, 'check']);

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

    // Shopping Cart
    Route::prefix('cart')->group(function (): void {
        Route::get('/', [CartController::class, 'index']);
        Route::post('/items', [CartController::class, 'store']);
        Route::match(['put', 'patch'], '/items/{itemId}', [CartController::class, 'update']);
        Route::delete('/items/{itemId}', [CartController::class, 'destroy']);
        Route::delete('/', [CartController::class, 'clear']);
    });

    // Bookings & Orders
    Route::prefix('bookings')->group(function (): void {
        Route::post('/preview', [BookingController::class, 'preview']);
        Route::post('/', [BookingController::class, 'store']);
        Route::get('/', [BookingController::class, 'index']);
        Route::get('/{id}', [BookingController::class, 'show']);
        Route::post('/{id}/cancel', [BookingController::class, 'cancel']);

        // Booking Guarantee Documents
        Route::get('/{id}/documents', [BookingDocumentController::class, 'index']);
        Route::post('/{id}/documents', [BookingDocumentController::class, 'store']);

        // Booking Payment Proof
        Route::post('/{id}/payment-proof', [PaymentController::class, 'uploadProof']);

        // Item Reviews
        Route::post('/{id}/items/{itemId}/reviews', [ReviewController::class, 'store']);
    });

    // Customer Invoices (Fase 9)
    Route::prefix('invoices')->group(function (): void {
        Route::get('/', [InvoiceController::class, 'index']);
        Route::get('/{id}', [InvoiceController::class, 'show']);
        Route::get('/{id}/download', [InvoiceController::class, 'download']);
    });

    // Customer Reviews (Fase 9)
    Route::get('/reviews/my', [ReviewController::class, 'myReviews']);

    // In-App Notifications (Fase 10)
    Route::prefix('notifications')->group(function (): void {
        Route::get('/', [NotificationController::class, 'index']);
        Route::get('/unread-count', [NotificationController::class, 'unreadCount']);
        Route::patch('/{id}/read', [NotificationController::class, 'markAsRead']);
        Route::post('/mark-all-read', [NotificationController::class, 'markAllAsRead']);
    });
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

    // Bookings & Transactions Management
    Route::get('/bookings', [AdminBookingController::class, 'index']);
    Route::get('/bookings/{id}', [AdminBookingController::class, 'show']);
    Route::post('/booking-documents/{document}/verify', [AdminBookingController::class, 'verifyDocument']);
    Route::post('/payments/{payment}/verify', [AdminBookingController::class, 'verifyPayment']);

    // Handover & Outbound Fulfillment (Fase 7)
    Route::post('/bookings/{id}/fulfillment/schedule', [AdminHandoverController::class, 'schedule']);
    Route::post('/bookings/{id}/handover/swap-unit', [AdminHandoverController::class, 'swap']);
    Route::post('/bookings/{id}/handover/complete', [AdminHandoverController::class, 'complete']);

    // Returns, Condition Inspection & Penalties (Fase 8)
    Route::post('/bookings/{id}/returns/receive', [AdminReturnController::class, 'receive']);
    Route::post('/bookings/{id}/returns/inspect', [AdminReturnController::class, 'inspectItem']);
    Route::post('/bookings/{id}/returns/complete', [AdminReturnController::class, 'complete']);
    Route::get('/bookings/{id}/penalties', [AdminReturnController::class, 'listPenalties']);
    Route::patch('/penalties/{penalty}', [AdminReturnController::class, 'updatePenalty']);

    // Invoices Management (Fase 9)
    Route::prefix('invoices')->group(function (): void {
        Route::get('/', [AdminInvoiceController::class, 'index']);
        Route::get('/{id}', [AdminInvoiceController::class, 'show']);
        Route::post('/{id}/void', [AdminInvoiceController::class, 'void']);
        Route::get('/{id}/download', [AdminInvoiceController::class, 'download']);
    });
    Route::post('/bookings/{id}/invoices/generate', [AdminInvoiceController::class, 'generate']);

    // Reviews Moderation (Fase 9)
    Route::prefix('reviews')->group(function (): void {
        Route::get('/', [AdminReviewController::class, 'index']);
        Route::patch('/{id}/visibility', [AdminReviewController::class, 'toggleVisibility']);
    });

    // Analytics & Dashboard (Fase 11)
    Route::prefix('dashboard')->group(function (): void {
        Route::get('/summary', [AdminDashboardController::class, 'summary']);
        Route::get('/revenue-chart', [AdminDashboardController::class, 'revenueChart']);
        Route::get('/top-cameras', [AdminDashboardController::class, 'topCameras']);
    });

    // Reports & Exports (Fase 11)
    Route::prefix('reports')->group(function (): void {
        Route::get('/transactions', [AdminReportController::class, 'transactions']);
        Route::get('/transactions/export', [AdminReportController::class, 'exportTransactions']);
        Route::get('/revenue', [AdminReportController::class, 'revenue']);
        Route::get('/revenue/export', [AdminReportController::class, 'exportRevenue']);
        Route::get('/utilization', [AdminReportController::class, 'utilization']);
        Route::get('/utilization/export', [AdminReportController::class, 'exportUtilization']);
        Route::get('/penalties', [AdminReportController::class, 'penalties']);
        Route::get('/penalties/export', [AdminReportController::class, 'exportPenalties']);
    });

    // System Settings (Fase 11)
    Route::prefix('settings')->group(function (): void {
        Route::get('/', [AdminSettingController::class, 'index']);
        Route::patch('/', [AdminSettingController::class, 'update']);
    });
});
