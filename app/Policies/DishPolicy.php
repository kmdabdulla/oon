<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Dish;
use App\Models\User;

class DishPolicy
{
    public function update(User $user, Dish $dish): bool
    {
        return $dish->restaurant?->user_id === $user->id;
    }

    public function delete(User $user, Dish $dish): bool
    {
        return $dish->restaurant?->user_id === $user->id;
    }
}
