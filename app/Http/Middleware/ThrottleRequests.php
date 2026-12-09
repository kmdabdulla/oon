<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Routing\Middleware\ThrottleRequests as BaseThrottleRequests;
use Symfony\Component\HttpFoundation\Response;

class ThrottleRequests extends BaseThrottleRequests
{
    /**
     * Relax all route rate limits while developing locally. Tests and production
     * continue to use Laravel's normal throttle behavior.
     *
     * @param  int|string  $maxAttempts
     * @param  float|int  $decayMinutes
     */
    public function handle($request, Closure $next, $maxAttempts = 60, $decayMinutes = 1, $prefix = ''): Response
    {
        if (app()->isLocal()) {
            return $next($request);
        }

        return parent::handle(...func_get_args());
    }
}
