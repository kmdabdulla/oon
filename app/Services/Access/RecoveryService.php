<?php

declare(strict_types=1);

namespace App\Services\Access;

use App\Mail\RecoveryEmail;
use App\Models\User;
use App\Repositories\UserRepository;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class RecoveryService
{
    public const EXPIRY_MINUTES = 30;

    public function __construct(private readonly UserRepository $users) {}

    public function send(string $email): void
    {
        $user = $this->users->findByEmail(Str::lower(trim($email)));

        if ($user === null) {
            return;
        }

        $token = Str::random(64);

        $this->users->storeRecoveryToken(
            $user,
            hash('sha256', $token),
            now()->addMinutes(self::EXPIRY_MINUTES),
        );

        Mail::to($user)->send(new RecoveryEmail(
            rtrim((string) config('app.frontend_url'), '/').'/recover/verify?token='.$token,
        ));
    }

    public function verify(string $token): ?User
    {
        $user = $this->users->findByRecoveryTokenHash(hash('sha256', $token));

        if ($user === null) {
            return null;
        }

        if ($user->recovery_token_expires_at === null || $user->recovery_token_expires_at->isPast()) {
            $this->users->clearRecoveryToken($user);

            return null;
        }

        $this->users->clearRecoveryToken($user);

        return $user;
    }
}
