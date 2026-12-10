<?php

use App\Http\Controllers\Api\Admin\AdminBookingController;
use App\Http\Controllers\Api\Admin\AdminDashboardController;
use App\Http\Controllers\Api\Admin\AdminDepartureController;
use App\Http\Controllers\Api\Admin\AdminDestinationController;
use App\Http\Controllers\Api\Admin\AdminPackageController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\DestinationController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\TourPackageController;
use App\Http\Middleware\EnsureAdmin;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/destinations', [DestinationController::class, 'index']);
Route::get('/destinations/{slug}', [DestinationController::class, 'show']);

Route::get('/tour-packages', [TourPackageController::class, 'index']);
Route::get('/tour-packages/featured', [TourPackageController::class, 'featured']);
Route::get('/tour-packages/{slug}', [TourPackageController::class, 'show']);

// Payment Webhook (FR-10)
Route::post('/payments/webhook/{provider}', [PaymentController::class, 'webhook']);
Route::post('/payments/simulate/{providerReference}', [PaymentController::class, 'simulateSuccess']);

/*
|--------------------------------------------------------------------------
| Customer & Authenticated User Routes (auth:sanctum)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/me', [AuthController::class, 'updateProfile']);

    // Bookings (FR-07, FR-08, BR-03)
    Route::get('/me/bookings', [BookingController::class, 'index']);
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::get('/bookings/{bookingCode}', [BookingController::class, 'show']);
    Route::post('/bookings/{bookingCode}/payments', [PaymentController::class, 'initiate']);
    Route::post('/bookings/{bookingCode}/cancel', [BookingController::class, 'cancel']);

    /*
    |--------------------------------------------------------------------------
    | Admin Routes (auth:sanctum + EnsureAdmin)
    |--------------------------------------------------------------------------
    */
    Route::middleware(EnsureAdmin::class)->prefix('admin')->group(function () {
        Route::get('/overview', [AdminDashboardController::class, 'overview']);
        Route::get('/reports/sales', [AdminDashboardController::class, 'salesReport']);

        Route::apiResource('destinations', AdminDestinationController::class);
        Route::apiResource('tour-packages', AdminPackageController::class);
        Route::apiResource('departures', AdminDepartureController::class);

        Route::get('/bookings', [AdminBookingController::class, 'index']);
        Route::get('/bookings/{id}', [AdminBookingController::class, 'show']);
        Route::patch('/bookings/{id}/status', [AdminBookingController::class, 'updateStatus']);
    });
});
