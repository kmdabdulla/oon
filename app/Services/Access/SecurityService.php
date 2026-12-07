<?php

declare(strict_types=1);

namespace App\Services\Access;

use App\Models\User;
use App\Repositories\UserRepository;
use Illuminate\Support\Str;

class SecurityService
{
    public function __construct(
        private readonly UserRepository $users,
        private readonly UsernameService $usernames,
    ) {}

    public function suggestUsername(): string
    {
        return $this->usernames->suggest();
    }

    public function update(User $user, string $username, string $email): User
    {
        $this->usernames->claim($user, $username);
        $this->users->updateEmail($user, Str::lower(trim($email)));

        return $user->refresh();
    }

    public function maskedUsername(User $user): ?string
    {
        if (! $user->hasUsername()) {
            return null;
        }

        return UsernameService::mask((string) $user->username_encrypted);
    }

    public function revealUsername(User $user): ?string
    {
        return $user->hasUsername() ? $user->username_encrypted : null;
    }
}
