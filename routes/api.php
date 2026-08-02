<?php

declare(strict_types=1);

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\VerificationController;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return new UserResource($request->user()->load(['account', 'socialAccounts']));
    });

    Route::put('/profile', [ProfileController::class, 'update']);
    Route::put('/settings', [SettingsController::class, 'update']);
    Route::put('/profile/password', [ProfileController::class, 'changePassword']);
    Route::delete('/profile', [ProfileController::class, 'destroy']);
    Route::delete('/profile/social-accounts/{socialAccount}', [ProfileController::class, 'unlinkSocialAccount']);
    Route::post('/email/verification-notification', [VerificationController::class, 'resend'])
        ->middleware('throttle:email-verification');
});
