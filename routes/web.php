<?php

declare(strict_types=1);

use App\Http\Controllers\Auth\ForgotPasswordController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\VerificationController;
use Illuminate\Support\Facades\Route;

Route::get('email/verify/{id}/{hash}', [VerificationController::class, 'verify'])
    ->name('verification.verify');

Route::prefix('auth')->group(function () {
    Route::get('google/redirect', [LoginController::class, 'redirect'])->name('auth.google.redirect');
    Route::get('google/link', [LoginController::class, 'link'])->middleware('auth')->name('auth.google.link');
    Route::get('google/callback', [LoginController::class, 'callback'])->name('auth.google.callback');
});

Route::post('/login', [LoginController::class, 'login'])
    ->middleware(['guest', 'throttle:5,1'])
    ->name('login');

Route::post('/register', [RegisterController::class, 'store'])
    ->middleware(['guest', 'throttle:6,1'])
    ->name('register');

Route::post('/forgot-password', [ForgotPasswordController::class, 'sendResetLink'])
    ->middleware(['guest', 'throttle:send-reset-link'])
    ->name('password.email');

Route::post('/reset-password', [ForgotPasswordController::class, 'reset'])
    ->middleware(['guest', 'throttle:reset-password'])
    ->name('password.reset');

Route::post('/logout', [LoginController::class, 'logout'])->middleware('auth')->name('logout');
