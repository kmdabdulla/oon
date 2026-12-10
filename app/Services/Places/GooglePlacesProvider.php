<?php

declare(strict_types=1);

namespace App\Services\Places;

use App\Contracts\PlacesProvider;
use Illuminate\Http\Client\HttpClientException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

class GooglePlacesProvider implements PlacesProvider
{
    private const BASE_URL = 'https://places.googleapis.com/v1';

    /**
     * @return array<int, array{place_id: string, description: string, main_text: string, secondary_text: string|null}>
     */
    public function autocomplete(string $query): array
    {
        try {
            $response = Http::timeout(10)
                ->acceptJson()
                ->withHeaders([
                    'X-Goog-Api-Key' => $this->key('query'),
                    'X-Goog-FieldMask' => implode(',', [
                        'suggestions.placePrediction.placeId',
                        'suggestions.placePrediction.text.text',
                        'suggestions.placePrediction.structuredFormat.mainText.text',
                        'suggestions.placePrediction.structuredFormat.secondaryText.text',
                    ]),
                ])
                ->post(self::BASE_URL.'/places:autocomplete', ['input' => $query]);
        } catch (HttpClientException) {
            throw $this->failure('query', 'Could not search for restaurants right now.');
        }

        if (! $response->successful()) {
            throw $this->failure('query', 'Could not search for restaurants right now.');
        }

        return collect($response->json('suggestions', []))
            ->map(function (array $suggestion): array {
                $prediction = $suggestion['placePrediction'] ?? [];

                return [
                    'place_id' => (string) ($prediction['placeId'] ?? ''),
                    'description' => (string) ($prediction['text']['text'] ?? ''),
                    'main_text' => (string) ($prediction['structuredFormat']['mainText']['text'] ?? $prediction['text']['text'] ?? ''),
                    'secondary_text' => $prediction['structuredFormat']['secondaryText']['text'] ?? null,
                ];
            })
            ->filter(fn (array $suggestion): bool => $suggestion['place_id'] !== '')
            ->values()
            ->all();
    }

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
    public function details(string $placeId): array
    {
        return Cache::remember(
            'places:details:'.$placeId,
            now()->addDays(30),
            fn (): array => $this->fetchDetails($placeId),
        );
    }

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
    private function fetchDetails(string $placeId): array
    {
        try {
            $response = Http::timeout(10)
                ->acceptJson()
                ->withHeaders([
                    'X-Goog-Api-Key' => $this->key('place_id'),
                    'X-Goog-FieldMask' => implode(',', [
                        'id',
                        'displayName',
                        'formattedAddress',
                        'addressComponents',
                        'types',
                        'primaryTypeDisplayName',
                        'websiteUri',
                    ]),
                ])
                ->get(self::BASE_URL.'/places/'.$placeId);
        } catch (HttpClientException) {
            throw $this->failure('place_id', 'Could not load this restaurant right now.');
        }

        if (! $response->successful()) {
            throw $this->failure('place_id', 'Could not load this restaurant right now.');
        }

        $place = $response->json();
        $components = $this->components($place['addressComponents'] ?? []);

        return [
            'place_id' => (string) ($place['id'] ?? $placeId),
            'name' => (string) ($place['displayName']['text'] ?? ''),
            'formatted_address' => $place['formattedAddress'] ?? null,
            'city' => $this->component($components, 'locality')
                ?? $this->component($components, 'postal_town')
                ?? $this->component($components, 'administrative_area_level_2'),
            'country' => $components['country']['shortText'] ?? null,
            'cuisine' => $place['primaryTypeDisplayName']['text'] ?? null,
            'website_url' => $place['websiteUri'] ?? null,
        ];
    }

    /**
     * @param  array<int, array{types: array<int, string>, longText: string, shortText: string}>  $components
     * @return array<string, array{longText: string, shortText: string}>
     */
    private function components(array $components): array
    {
        $map = [];

        foreach ($components as $component) {
            foreach ($component['types'] ?? [] as $type) {
                $map[$type] = [
                    'longText' => (string) ($component['longText'] ?? ''),
                    'shortText' => (string) ($component['shortText'] ?? ''),
                ];
            }
        }

        return $map;
    }

    /**
     * @param  array<string, array{longText: string, shortText: string}>  $components
     */
    private function component(array $components, string $type): ?string
    {
        return $components[$type]['longText'] ?? null;
    }

    private function key(string $field): string
    {
        $key = config('services.google_maps.key');

        if (! is_string($key) || $key === '') {
            throw $this->failure($field, 'Google Places is not configured.');
        }

        return $key;
    }

    private function failure(string $field, string $message): ValidationException
    {
        return ValidationException::withMessages([$field => $message]);
    }
}
