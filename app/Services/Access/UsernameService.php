<?php

declare(strict_types=1);

namespace App\Services\Access;

use App\Models\User;
use App\Repositories\UserRepository;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class UsernameService
{
    private const ADJECTIVES = [
        'amber', 'brave', 'crispy', 'golden', 'happy',
        'mellow', 'peppy', 'sunny', 'tasty', 'zesty',
    ];

    private const ANIMALS = [
        'badger', 'comet', 'gecko', 'otter', 'panda',
        'raven', 'tiger', 'turtle', 'walrus', 'zebra',
    ];

    private const OBJECTS = [
        'basket', 'lantern', 'mango', 'noodle', 'pepper',
        'picnic', 'spoon', 'teapot', 'waffle', 'whisk',
    ];

    public function __construct(private readonly UserRepository $users) {}

    public function normalize(string $username): string
    {
        return Str::lower(trim($username));
    }

    public function lookup(string $username): string
    {
        return hash_hmac('sha256', $this->normalize($username), (string) config('app.key'));
    }

    public function isAvailable(string $username, ?string $ignoreUserId = null): bool
    {
        return ! $this->users->usernameExists($this->lookup($username), $ignoreUserId);
    }

    public function suggest(): string
    {
        for ($attempt = 0; $attempt < 20; $attempt++) {
            $username = sprintf(
                '%s-%s-%s-%d',
                self::ADJECTIVES[array_rand(self::ADJECTIVES)],
                self::ANIMALS[array_rand(self::ANIMALS)],
                self::OBJECTS[array_rand(self::OBJECTS)],
                random_int(10, 99),
            );

            if ($this->isAvailable($username)) {
                return $username;
            }
        }

        return 'mango-'.Str::lower(Str::random(10));
    }

    public function claim(User $user, string $username): void
    {
        $username = $this->normalize($username);
        $lookup = $this->lookup($username);

        if ($this->users->usernameExists($lookup, $user->id)) {
            throw ValidationException::withMessages([
                'username' => 'That username is already taken. Try another one.',
            ]);
        }

        $this->users->updateUsername($user, $username, $lookup);
        $this->users->clearRecoveryToken($user);
    }

    public static function mask(string $username): string
    {
        $length = strlen($username);

        if ($length <= 4) {
            return str_repeat('•', $length);
        }

        return substr($username, 0, 3).'•••••'.substr($username, -2);
    }
}
