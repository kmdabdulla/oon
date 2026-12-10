<?php

declare(strict_types=1);

namespace App\Services\Restaurants;

use App\Models\Restaurant;
use App\Models\User;
use App\Repositories\RestaurantRepository;
use Illuminate\Database\Eloquent\Collection;

class RestaurantService
{
    public function __construct(
        private readonly RestaurantRepository $restaurants,
    ) {}

    /**
     * @param  array{q?: string|null, status?: string|null, cuisine?: string|null}  $filters
     */
    public function list(User $user, array $filters = []): Collection
    {
        return $this->restaurants->listForUser($user, $filters);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(User $user, array $attributes): Restaurant
    {
        return $this->restaurants->createForUser($user, $attributes);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Restaurant $restaurant, array $attributes): Restaurant
    {
        return $this->restaurants->update($restaurant, $attributes);
    }

    public function delete(Restaurant $restaurant): void
    {
        $this->restaurants->delete($restaurant);
    }

    public function withDishes(Restaurant $restaurant): Restaurant
    {
        return $this->restaurants->loadDishes($restaurant);
    }

    public function journal(User $user): User
    {
        return $this->restaurants->loadJournal($user);
    }
}
