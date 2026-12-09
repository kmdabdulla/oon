<?php

declare(strict_types=1);

use App\Http\Controllers\Access\RecoveryController;
use App\Http\Controllers\Access\SecurityController;
use App\Http\Controllers\Access\SessionController;
use App\Http\Controllers\Access\UnlockController;
use App\Http\Controllers\PublicWorkspace\WorkspaceController;
use Illuminate\Support\Facades\Route;

Route::middleware('web')->group(function () {
    Route::get('/session', [SessionController::class, 'show'])->middleware('throttle:60,1');
    Route::post('/workspaces', [SessionController::class, 'store'])->middleware('throttle:10,1');
    Route::post('/unlock', [UnlockController::class, 'store'])->middleware('throttle:unlock');

    Route::post('/recovery', [RecoveryController::class, 'store'])->middleware('throttle:recovery');
    Route::post('/recovery/verify', [RecoveryController::class, 'verify'])->middleware('throttle:10,1');

    Route::get('/public/workspaces/{workspace:share_slug}', [WorkspaceController::class, 'show'])
        ->middleware('throttle:60,1');

    Route::middleware('auth')->group(function () {
        Route::post('/lock', [SessionController::class, 'destroy']);

        Route::get('/security', [SecurityController::class, 'show']);
        Route::put('/security', [SecurityController::class, 'update']);
        Route::get('/security/username', [SecurityController::class, 'revealUsername']);
        Route::get('/security/username-suggestion', [SecurityController::class, 'suggestUsername']);
        Route::post('/security/share', [SecurityController::class, 'share']);
    });
});
