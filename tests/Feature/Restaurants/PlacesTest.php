<?php

declare(strict_types=1);

use App\Models\User;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

it('requires authentication for place search', function () {
    $this->postJson('/api/places/autocomplete', ['query' => 'pizza'])
        ->assertUnauthorized();
});

it('returns place autocomplete suggestions', function () {
    Http::preventStrayRequests();
    Http::fake([
        'places.googleapis.com/v1/places:autocomplete' => Http::response([
            'suggestions' => [
                [
                    'placePrediction' => [
                        'placeId' => 'place-1',
                        'text' => ['text' => 'Pizza Place, Toronto'],
                        'structuredFormat' => [
                            'mainText' => ['text' => 'Pizza Place'],
                            'secondaryText' => ['text' => 'Toronto'],
                        ],
                    ],
                ],
            ],
        ]),
    ]);

    $user = User::factory()->create();

    $this->actingAs($user)
        ->postJson('/api/places/autocomplete', ['query' => 'pizza'])
        ->assertOk()
        ->assertJsonPath('data.0.place_id', 'place-1')
        ->assertJsonPath('data.0.main_text', 'Pizza Place')
        ->assertJsonPath('data.0.secondary_text', 'Toronto');

    Http::assertSent(fn (Request $request): bool => $request->hasHeader('X-Goog-Api-Key'));
});

it('returns normalized restaurant details and caches them', function () {
    Http::preventStrayRequests();
    Http::fake([
        'places.googleapis.com/v1/places/place-1' => Http::response([
            'id' => 'place-1',
            'displayName' => ['text' => 'Pizza Place'],
            'formattedAddress' => '1 Main Street, Toronto, ON, Canada',
            'addressComponents' => [
                ['types' => ['locality'], 'longText' => 'Toronto', 'shortText' => 'Toronto'],
                ['types' => ['country'], 'longText' => 'Canada', 'shortText' => 'CA'],
            ],
            'primaryTypeDisplayName' => ['text' => 'Pizza restaurant'],
            'websiteUri' => 'https://pizza.example.com',
        ]),
    ]);

    $user = User::factory()->create();

    foreach (range(1, 2) as $attempt) {
        $this->actingAs($user)
            ->postJson('/api/places/details', ['place_id' => 'place-1'])
            ->assertOk()
            ->assertJsonPath('data.place_id', 'place-1')
            ->assertJsonPath('data.name', 'Pizza Place')
            ->assertJsonPath('data.city', 'Toronto')
            ->assertJsonPath('data.country', 'CA')
            ->assertJsonPath('data.cuisine', 'Pizza restaurant')
            ->assertJsonPath('data.website_url', 'https://pizza.example.com');
    }

    Http::assertSentCount(1);
});

it('fails clearly when Google Places is not configured', function () {
    Http::preventStrayRequests();
    config(['services.google_maps.key' => null]);

    $user = User::factory()->create();

    $this->actingAs($user)
        ->postJson('/api/places/autocomplete', ['query' => 'pizza'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('query');
});

it('validates place search input', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->postJson('/api/places/autocomplete', ['query' => 'p'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('query');

    $this->actingAs($user)
        ->postJson('/api/places/details', ['place_id' => ''])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('place_id');
});
