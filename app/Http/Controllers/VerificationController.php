<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\User;
use App\Repositories\UserRepository;
use App\Services\Auth\EmailVerificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class VerificationController extends Controller
{
    public function __construct(
        private readonly EmailVerificationService $emailVerification,
        private readonly UserRepository $users,
    ) {}

    public function resend(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->email_verified_at !== null) {
            return response()->json(null, 204);
        }

        $this->emailVerification->send($user);

        return response()->json([
            'data' => ['sent' => true],
        ], 202);
    }

    public function verify(Request $request, string $id, string $hash): RedirectResponse
    {
        if (! $request->hasValidSignature()) {
            return $this->failedRedirect();
        }

        $user = $this->users->findById($id);

        if ($user === null || ! $this->emailVerification->verify($user, $hash)) {
            return $this->failedRedirect();
        }

        $this->users->markEmailVerified($user);

        return redirect()->to(config('app.frontend_url').'/profile?verified=1');
    }

    private function failedRedirect(): RedirectResponse
    {
        return redirect()->to(config('app.frontend_url').'/profile?verification=failed');
    }
}
