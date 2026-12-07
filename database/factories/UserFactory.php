<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->words(2, true),
            'email' => null,
            'username_encrypted' => null,
            'username_lookup' => null,
            'share_slug' => null,
            'share_enabled' => false,
        ];
    }

    public function secured(?string $username = null, ?string $email = null): static
    {
        $username ??= 'test-'.Str::lower(Str::random(8));

        return $this->state(fn () => [
            'email' => $email ?? fake()->unique()->safeEmail(),
            'username_encrypted' => $username,
            'username_lookup' => hash_hmac(
                'sha256',
                Str::lower($username),
                (string) config('app.key'),
            ),
        ]);
    }

    public function shared(?string $slug = null): static
    {
        return $this->state(fn () => [
            'share_slug' => $slug ?? Str::lower(Str::random(12)),
            'share_enabled' => true,
        ]);
    }
}
