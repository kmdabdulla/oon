<?php

declare(strict_types=1);

namespace App\Contracts;

interface PlacesProvider
{
    /**
     * @return array<int, array{place_id: string, description: string, main_text: string, secondary_text: string|null}>
     */
    public function autocomplete(string $query): array;

    /**
     * @return array{
     *     place_id: string,
     *     name: string,
     *     formatted_address: string|null,
     *     city: string|null,
     *     country: string|null,
     *     cuisine: string|null,
     *     website_url: string|null
     * }
     */
    public function details(string $placeId): array;
}
