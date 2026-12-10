<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\Dish;
use App\Models\Restaurant;

class DishRepository
{
    /**
     * @param  array<string, mixed>  $attributes
     */
    public function createForRestaurant(Restaurant $restaurant, array $attributes): Dish
    {
        return $restaurant->dishes()->create($attributes);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Dish $dish, array $attributes): Dish
    {
        $dish->update($attributes);

        return $dish->refresh();
    }

    public function delete(Dish $dish): void
    {
        $dish->delete();
    }
}
