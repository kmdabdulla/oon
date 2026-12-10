<?php

declare(strict_types=1);

namespace App\Services\Restaurants;

use App\Models\Dish;
use App\Models\Restaurant;
use App\Repositories\DishRepository;
use Illuminate\Support\Str;

class DishService
{
    public function __construct(private readonly DishRepository $dishes) {}

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(Restaurant $restaurant, array $attributes): Dish
    {
        $attributes['tags'] = $this->normalizeTags($attributes['tags'] ?? null);

        return $this->dishes->createForRestaurant($restaurant, $attributes);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Dish $dish, array $attributes): Dish
    {
        if (array_key_exists('tags', $attributes)) {
            $attributes['tags'] = $this->normalizeTags($attributes['tags']);
        }

        return $this->dishes->update($dish, $attributes);
    }

    public function delete(Dish $dish): void
    {
        $this->dishes->delete($dish);
    }

    /**
     * @param  array<int, mixed>|null  $tags
     * @return array<int, string>|null
     */
    private function normalizeTags(?array $tags): ?array
    {
        $normalized = collect($tags ?? [])
            ->map(fn ($tag) => Str::lower(trim((string) $tag)))
            ->filter()
            ->unique()
            ->values()
            ->all();

        return $normalized === [] ? null : $normalized;
    }
}
