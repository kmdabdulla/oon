<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\Restaurant;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class RestaurantRepository
{
    /**
     * @param  array{q?: string|null, status?: string|null, cuisine?: string|null}  $filters
     * @return Collection<int, Restaurant>
     */
    public function listForUser(User $user, array $filters = []): Collection
    {
        return Restaurant::query()
            ->whereBelongsTo($user)
            ->withCount('dishes')
            ->when($filters['q'] ?? null, function ($query, string $search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('city', 'like', "%{$search}%")
                        ->orWhere('cuisine', 'like', "%{$search}%");
                });
            })
            ->when($filters['status'] ?? null, fn ($query, string $status) => $query->where('status', $status))
            ->when($filters['cuisine'] ?? null, fn ($query, string $cuisine) => $query->where('cuisine', $cuisine))
            ->orderBy('name')
            ->orderBy('id')
            ->get();
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function createForUser(User $user, array $attributes): Restaurant
    {
        return $user->restaurants()->create($attributes);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Restaurant $restaurant, array $attributes): Restaurant
    {
        $restaurant->update($attributes);

        return $restaurant->refresh();
    }

    public function delete(Restaurant $restaurant): void
    {
        DB::transaction(function () use ($restaurant): void {
            $restaurant->dishes()->delete();

            // Free the per-user Google place id so the same place can be added again.
            $restaurant->forceFill(['google_place_id' => null])->save();
            $restaurant->delete();
        });
    }

    public function loadDishes(Restaurant $restaurant): Restaurant
    {
        return $restaurant->load([
            'dishes' => fn ($query) => $query->orderBy('name')->orderBy('id'),
        ]);
    }

    public function loadJournal(User $user): User
    {
        return $user->load([
            'restaurants' => fn ($query) => $query->orderBy('name')->orderBy('id'),
            'restaurants.dishes' => fn ($query) => $query->orderBy('name')->orderBy('id'),
        ]);
    }
}
