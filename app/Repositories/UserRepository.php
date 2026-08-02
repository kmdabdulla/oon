<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserRepository
{
    public function findById(string $id): ?User
    {
        return User::find($id);
    }

    public function findByEmail(string $email): ?User
    {
        return User::where('email', $email)->first();
    }

    public function createWithVerifiedEmail(string $name, string $email): User
    {
        return User::create([
            'name' => $name,
            'email' => $email,
            'email_verified_at' => now(),
        ]);
    }

    public function createWithPassword(string $name, string $email, string $password): User
    {
        return User::create([
            'name' => $name,
            'email' => $email,
            'password' => Hash::make($password),
        ]);
    }

    public function updatePassword(User $user, string $password): void
    {
        $user->update([
            'password' => Hash::make($password),
        ]);
    }

    public function markEmailVerified(User $user): void
    {
        if (is_null($user->email_verified_at)) {
            $user->update(['email_verified_at' => now()]);
        }
    }

    public function updateName(User $user, string $name): void
    {
        if ($user->name !== $name) {
            $user->update(['name' => $name]);
        }
    }

    public function updateEmail(User $user, string $email): void
    {
        if ($user->email !== $email) {
            $user->update([
                'email' => $email,
                'email_verified_at' => null,
            ]);
        }
    }

    public function forceDeleteById(string $id): void
    {
        User::withTrashed()
            ->whereKey($id)
            ->forceDelete();
    }
}
