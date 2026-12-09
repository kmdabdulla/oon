<?php

declare(strict_types=1);

namespace App\Services\Access;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;

class UnlockThrottle
{
    private const MAX_ATTEMPTS = 5;

    private const DECAY_SECONDS = 3600;

    public function tooMany(Request $request): bool
    {
        if (app()->isLocal()) {
            return false;
        }

        return RateLimiter::tooManyAttempts($this->key($request), self::MAX_ATTEMPTS);
    }

    public function hit(Request $request): void
    {
        if (app()->isLocal()) {
            return;
        }

        RateLimiter::hit($this->key($request), self::DECAY_SECONDS);
    }

    public function clear(Request $request): void
    {
        RateLimiter::clear($this->key($request));
    }

    public function retryAfter(Request $request): int
    {
        return max(1, RateLimiter::availableIn($this->key($request)));
    }

    private function key(Request $request): string
    {
        return 'unlock:'.sha1((string) $request->ip());
    }
}
