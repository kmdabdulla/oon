<?php

declare(strict_types=1);

namespace App\Enums;

enum RestaurantStatus: string
{
    case Visited = 'visited';
    case Wishlist = 'wishlist';

    public function label(): string
    {
        return match ($this) {
            self::Visited => 'Tried',
            self::Wishlist => 'Want to try',
        };
    }
}
