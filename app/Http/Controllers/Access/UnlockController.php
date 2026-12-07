<?php

declare(strict_types=1);

namespace App\Http\Controllers\Access;

use App\Http\Controllers\Controller;
use App\Http\Requests\Access\UnlockRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Repositories\UserRepository;
use App\Services\Access\UnlockThrottle;
use App\Services\Access\UsernameService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class UnlockController extends Controller
{
    public function __construct(
        private readonly UserRepository $users,
        private readonly UsernameService $usernames,
        private readonly UnlockThrottle $throttle,
    ) {}

    public function store(UnlockRequest $request): JsonResponse
    {
        /** @var User|null $authenticated */
        $authenticated = $request->user();

        if ($authenticated !== null) {
            return $this->ready($authenticated);
        }

        if ($this->throttle->tooMany($request)) {
            return $this->recoveryRequired($request);
        }

        $user = $this->users->findByUsernameLookup(
            $this->usernames->lookup($request->validated('username')),
        );

        if ($user === null) {
            $this->throttle->hit($request);

            if ($this->throttle->tooMany($request)) {
                return $this->recoveryRequired($request);
            }

            throw ValidationException::withMessages([
                'username' => 'That username is not correct.',
            ]);
        }

        $this->throttle->clear($request);
        Auth::login($user);
        $request->session()->regenerate();

        return $this->ready($user);
    }

    private function ready(User $user): JsonResponse
    {
        return response()->json([
            'data' => [
                'status' => 'ready',
                'user' => new UserResource($user),
            ],
        ]);
    }

    private function recoveryRequired(Request $request): JsonResponse
    {
        return response()->json([
            'message' => 'Too many attempts. Recover access with your email.',
            'recovery_required' => true,
            'retry_after' => $this->throttle->retryAfter($request),
        ], 429)->header('Retry-After', (string) $this->throttle->retryAfter($request));
    }
}
