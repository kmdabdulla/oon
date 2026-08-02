<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\PasswordResetToken;
use Illuminate\Support\Carbon;

class PasswordResetTokenRepository
{
    public function replaceForEmail(string $email, string $tokenHash, Carbon $expiresAt): PasswordResetToken
    {
        $this->deleteForEmail($email);

        return PasswordResetToken::create([
            'email' => $email,
            'token' => $tokenHash,
            'expires_at' => $expiresAt,
        ]);
    }

    public function findValidByEmail(string $email): ?PasswordResetToken
    {
        return PasswordResetToken::where('email', $email)
            ->where('expires_at', '>', now())
            ->first();
    }

    public function deleteForEmail(string $email): void
    {
        PasswordResetToken::where('email', $email)->delete();
    }
}
