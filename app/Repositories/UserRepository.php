<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\User;
use Carbon\CarbonInterface;

class UserRepository
{
    public function createAnonymous(string $name = 'My food journal'): User
    {
        return User::create(['name' => $name]);
    }

    public function findByEmail(string $email): ?User
    {
        return User::where('email', $email)->first();
    }

    public function findByUsernameLookup(string $lookup): ?User
    {
        return User::where('username_lookup', $lookup)->first();
    }

    public function findByRecoveryTokenHash(string $hash): ?User
    {
        return User::where('recovery_token_hash', $hash)->first();
    }

    public function usernameExists(string $lookup, ?string $ignoreUserId = null): bool
    {
        return User::where('username_lookup', $lookup)
            ->when($ignoreUserId !== null, fn ($query) => $query->whereKeyNot($ignoreUserId))
            ->exists();
    }

    public function updateName(User $user, string $name): void
    {
        if ($user->name !== $name) {
            $user->update(['name' => $name]);
        }
    }

    public function updateUsername(User $user, string $username, string $lookup): void
    {
        $user->update([
            'username_encrypted' => $username,
            'username_lookup' => $lookup,
        ]);
    }

    public function updateEmail(User $user, string $email): void
    {
        if ($user->email !== $email) {
            $user->update(['email' => $email]);
        }
    }

    public function shareSlugExists(string $slug): bool
    {
        return User::where('share_slug', $slug)->exists();
    }

    public function updateShare(User $user, string $slug, bool $enabled): void
    {
        $user->update([
            'share_slug' => $slug,
            'share_enabled' => $enabled,
        ]);
    }

    public function setShareEnabled(User $user, bool $enabled): void
    {
        if ($user->share_enabled !== $enabled) {
            $user->update(['share_enabled' => $enabled]);
        }
    }

    public function storeRecoveryToken(User $user, string $hash, CarbonInterface $expiresAt): void
    {
        $user->update([
            'recovery_token_hash' => $hash,
            'recovery_token_expires_at' => $expiresAt,
        ]);
    }

    public function clearRecoveryToken(User $user): void
    {
        if ($user->recovery_token_hash === null && $user->recovery_token_expires_at === null) {
            return;
        }

        $user->update([
            'recovery_token_hash' => null,
            'recovery_token_expires_at' => null,
        ]);
    }
}
