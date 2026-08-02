<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Enums\AccountStatus;
use App\Models\Account;
use App\Models\User;

class AccountRepository
{
    public function createForUser(User $user, string $name, AccountStatus $status = AccountStatus::Active): Account
    {
        return Account::create([
            'user_id' => $user->id,
            'name' => $name,
            'status' => $status,
        ]);
    }

    public function updateName(Account $account, string $name): void
    {
        if ($account->name !== $name) {
            $account->update(['name' => $name]);
        }
    }

    public function updateLogo(Account $account, string $path): void
    {
        if ($account->logo !== $path) {
            $account->update(['logo' => $path]);
        }
    }

    public function softDeleteForUser(User $user): void
    {
        Account::where('user_id', $user->id)
            ->whereNull('deleted_at')
            ->delete();
    }

    public function forceDeleteForUser(string $userId): void
    {
        Account::withTrashed()
            ->where('user_id', $userId)
            ->forceDelete();
    }
}
