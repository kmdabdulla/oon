<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\User;
use App\Repositories\AccountRepository;
use App\Repositories\UserRepository;
use App\Repositories\UserSocialAccountRepository;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Validation\ValidationException;

class ProfileService
{
    public function __construct(
        private readonly UserRepository $users,
        private readonly AccountRepository $accounts,
        private readonly UserSocialAccountRepository $socialAccounts,
    ) {}

    public function updateProfile(User $user, ?string $name, ?string $email): User
    {
        if ($name !== null) {
            $this->users->updateName($user, $name);
        }

        if ($email !== null) {
            $this->users->updateEmail($user, $email);
        }

        return $user->refresh();
    }

    public function changePassword(User $user, string $password): void
    {
        $this->users->updatePassword($user, $password);
    }

    public function deleteAccount(User $user): void
    {
        $this->accounts->softDeleteForUser($user);
        $this->socialAccounts->softDeleteForUser($user);
        $user->delete();
    }

    public function unlinkSocialAccount(User $user, string $socialAccountId): void
    {
        $socialAccount = $this->socialAccounts->findForUser($user, $socialAccountId)
            ?? throw new ModelNotFoundException('Social account not found.');

        $hasPassword = $user->password !== null;
        $hasOtherLoginMethod = $user->socialAccounts()->count() > 1;

        if (! $hasPassword && ! $hasOtherLoginMethod) {
            throw ValidationException::withMessages([
                'social_accounts' => 'Add a password or another sign-in method before removing your last one.',
            ]);
        }

        $this->socialAccounts->unlink($socialAccount);
    }
}
