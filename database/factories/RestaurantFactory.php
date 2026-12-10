<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\RestaurantStatus;
use App\Models\Restaurant;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Restaurant>
 */
class RestaurantFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'google_place_id' => null,
            'name' => fake()->company(),
            'formatted_address' => fake()->streetAddress().', '.fake()->city(),
            'city' => fake()->city(),
            'country' => fake()->countryCode(),
            'cuisine' => fake()->randomElement(['Italian', 'Japanese', 'Mexican', 'Indian', 'Cafe']),
            'website_url' => fake()->url(),
            'status' => RestaurantStatus::Visited,
            'notes' => null,
        ];
    }

    public function wishlist(): static
    {
        return $this->state(fn () => ['status' => RestaurantStatus::Wishlist]);
    }

    public function fromGoogle(string $placeId): static
    {
        return $this->state(fn () => ['google_place_id' => $placeId]);
    }
}
