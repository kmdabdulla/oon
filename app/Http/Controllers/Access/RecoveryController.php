<?php

declare(strict_types=1);

namespace App\Http\Controllers\Access;

use App\Http\Controllers\Controller;
use App\Http\Requests\Access\RequestRecoveryRequest;
use App\Http\Requests\Access\VerifyRecoveryRequest;
use App\Http\Resources\UserResource;
use App\Services\Access\RecoveryService;
use App\Services\Access\UnlockThrottle;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class RecoveryController extends Controller
{
    public function __construct(
        private readonly RecoveryService $recovery,
        private readonly UnlockThrottle $throttle,
    ) {}

    public function store(RequestRecoveryRequest $request): JsonResponse
    {
        $this->recovery->send($request->validated('email'));

        return response()->json([
            'data' => [
                'expires_in' => RecoveryService::EXPIRY_MINUTES * 60,
            ],
        ], 202);
    }

    public function verify(VerifyRecoveryRequest $request): JsonResponse
    {
        $user = $this->recovery->verify($request->validated('token'));

        if ($user === null) {
            throw ValidationException::withMessages([
                'token' => 'This recovery link is invalid or has expired.',
            ]);
        }

        $this->throttle->clear($request);
        Auth::login($user);
        $request->session()->regenerate();

        return response()->json([
            'data' => [
                'status' => 'recovered',
                'user' => new UserResource($user),
                'username' => $user->username_encrypted,
            ],
        ]);
    }
}
