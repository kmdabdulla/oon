<?php

declare(strict_types=1);

namespace App\Services\Auth;

use App\Mail\ResetPasswordEmail;
use App\Repositories\PasswordResetTokenRepository;
use App\Repositories\UserRepository;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class PasswordResetService
{
    public const EXPIRY_MINUTES = 60;

    public function __construct(
        private readonly UserRepository $users,
        private readonly PasswordResetTokenRepository $tokens,
    ) {}

    public function send(string $email): void
    {
        $token = Str::random(64);

        $this->tokens->replaceForEmail(
            $email,
            hash('sha256', $token),
            now()->addMinutes(self::EXPIRY_MINUTES),
        );

        if ($this->users->findByEmail($email) === null) {
            return;
        }

        $url = config('app.frontend_url').'/reset-password?token='.$token;

        Mail::to($email)->send(new ResetPasswordEmail($url));
    }

    public function reset(string $email, string $token): bool
    {
        $resetToken = $this->tokens->findValidByEmail($email);

        if ($resetToken === null || ! hash_equals($resetToken->token, hash('sha256', $token))) {
            return false;
        }

        $this->tokens->deleteForEmail($email);

        return true;
    }
}
