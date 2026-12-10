<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Dish;
use App\Models\Restaurant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Dish>
 */
class DishFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'restaurant_id' => Restaurant::factory(),
            'name' => fake()->words(2, true),
            'notes' => null,
            'tags' => fake()->words(2),
            'rating' => fake()->numberBetween(1, 5),
        ];
    }

    public function unrated(): static
    {
        return $this->state(fn () => ['rating' => null]);
    }
}
