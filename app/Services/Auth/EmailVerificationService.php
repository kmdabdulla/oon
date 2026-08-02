<?php

declare(strict_types=1);

namespace App\Services\Auth;

use App\Mail\EmailVerificationEmail;
use App\Models\User;
use App\Repositories\UserRepository;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\URL;

class EmailVerificationService
{
    public const EXPIRY_MINUTES = 60;

    public function __construct(
        private readonly UserRepository $users,
    ) {}

    public function send(User $user): void
    {
        if ($user->email_verified_at !== null) {
            return;
        }

        $url = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(self::EXPIRY_MINUTES),
            ['id' => $user->getKey(), 'hash' => sha1($user->email)],
        );

        Mail::to($user->email)->send(new EmailVerificationEmail($url));
    }

    public function verify(User $user, string $hash): bool
    {
        return hash_equals(sha1($user->email), $hash);
    }
}
