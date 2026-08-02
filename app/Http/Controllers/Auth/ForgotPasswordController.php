<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Http\Requests\Auth\SendPasswordResetLinkRequest;
use App\Http\Resources\UserResource;
use App\Repositories\UserRepository;
use App\Services\Auth\PasswordResetService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class ForgotPasswordController extends Controller
{
    public function __construct(
        private readonly PasswordResetService $passwordReset,
        private readonly UserRepository $users,
    ) {}

    public function sendResetLink(SendPasswordResetLinkRequest $request): JsonResponse
    {
        $this->passwordReset->send($request->validated('email'));

        return response()->json([
            'data' => [
                'expires_in' => PasswordResetService::EXPIRY_MINUTES * 60,
            ],
        ], 202);
    }

    public function reset(ResetPasswordRequest $request): JsonResponse
    {
        if (! $this->passwordReset->reset($request->validated('email'), $request->validated('token'))) {
            throw ValidationException::withMessages([
                'token' => 'This reset link is invalid or has expired.',
            ]);
        }

        $user = $this->users->findByEmail($request->validated('email'));

        if (! $user) {
            throw ValidationException::withMessages([
                'token' => 'This reset link is invalid or has expired.',
            ]);
        }

        $this->users->updatePassword($user, $request->validated('password'));

        Auth::login($user);

        $request->session()->regenerate();

        return (new UserResource($user->load('account')))->response();
    }
}
