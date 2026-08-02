<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\User;
use App\Models\UserSocialAccount;

class UserSocialAccountRepository
{
    public function findWithTrashedByProvider(string $provider, string $providerId): ?UserSocialAccount
    {
        return UserSocialAccount::withTrashed()
            ->where('provider', $provider)
            ->where('provider_id', $providerId)
            ->first();
    }

    public function createForUser(User $user, string $provider, string $providerId, ?string $avatar, ?string $email): UserSocialAccount
    {
        return UserSocialAccount::create([
            'user_id' => $user->id,
            'provider' => $provider,
            'provider_id' => $providerId,
            'avatar' => $avatar,
            'email' => $email,
        ]);
    }

    public function findForUser(User $user, string $socialAccountId): ?UserSocialAccount
    {
        return $user->socialAccounts()->find($socialAccountId);
    }

    public function restore(UserSocialAccount $socialAccount): void
    {
        if ($socialAccount->trashed()) {
            $socialAccount->restore();
        }
    }

    public function updateAvatar(UserSocialAccount $socialAccount, ?string $avatar): void
    {
        if ($socialAccount->avatar !== $avatar) {
            $socialAccount->update(['avatar' => $avatar]);
        }
    }

    public function updateEmail(UserSocialAccount $socialAccount, ?string $email): void
    {
        if ($socialAccount->email !== $email) {
            $socialAccount->update(['email' => $email]);
        }
    }

    public function unlink(UserSocialAccount $socialAccount): void
    {
        $socialAccount->delete();
    }

    public function softDeleteForUser(User $user): void
    {
        UserSocialAccount::where('user_id', $user->id)
            ->whereNull('deleted_at')
            ->delete();
    }

    public function forceDeleteForUser(string $userId): void
    {
        UserSocialAccount::withTrashed()
            ->where('user_id', $userId)
            ->forceDelete();
    }
}
