<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\UserSocialAccount;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<UserSocialAccount>
 */
class UserSocialAccountFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'provider' => fake()->randomElement(['google', 'github']),
            'provider_id' => fake()->unique()->numerify('##########'),
            'email' => fake()->safeEmail(),
            'avatar' => fake()->imageUrl(),
        ];
    }
}
