<?php

declare(strict_types=1);

namespace App\Providers;

use App\Contracts\PlacesProvider;
use App\Services\Places\GooglePlacesProvider;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(PlacesProvider::class, GooglePlacesProvider::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        RateLimiter::for('unlock', fn (Request $request) => app()->isLocal()
            ? Limit::none()
            : Limit::perMinute(30)->by($request->ip()));

        RateLimiter::for('recovery', fn (Request $request) => Limit::perHour(3)
            ->by(Str::lower((string) $request->input('email')).'|'.$request->ip()));

        RateLimiter::for('places', fn (Request $request) => Limit::perMinute(60)
            ->by($request->user()?->id ?? $request->ip()));
    }
}
