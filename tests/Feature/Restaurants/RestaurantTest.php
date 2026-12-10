<?php

declare(strict_types=1);

use App\Enums\RestaurantStatus;
use App\Models\Dish;
use App\Models\Restaurant;
use App\Models\User;

it('requires authentication for restaurant routes', function () {
    $this->getJson('/api/restaurants')->assertUnauthorized();
    $this->postJson('/api/restaurants', [])->assertUnauthorized();
});

it('creates a restaurant manually', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->postJson('/api/restaurants', [
            'name' => 'Sushi Place',
            'formatted_address' => '1 Main Street, Toronto, ON',
            'city' => 'Toronto',
            'country' => 'CA',
            'cuisine' => 'Japanese',
            'website_url' => 'https://sushi.example.com',
            'status' => RestaurantStatus::Visited->value,
            'notes' => 'Great omakase.',
        ])
        ->assertCreated()
        ->assertJsonPath('data.name', 'Sushi Place')
        ->assertJsonPath('data.status', 'visited')
        ->assertJsonPath('data.notes', 'Great omakase.');

    $this->assertDatabaseHas('restaurants', [
        'user_id' => $user->id,
        'name' => 'Sushi Place',
        'status' => 'visited',
    ]);
});

it('rejects duplicate Google places for the same user', function () {
    $user = User::factory()->create();
    Restaurant::factory()->for($user)->fromGoogle('place-123')->create();

    $this->actingAs($user)
        ->postJson('/api/restaurants', [
            'google_place_id' => 'place-123',
            'name' => 'Duplicate',
            'status' => 'visited',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('google_place_id');
});

it('lists only the authenticated owner restaurants', function () {
    $owner = User::factory()->create();
    $other = User::factory()->create();

    Restaurant::factory()->for($owner)->create(['name' => 'Mine']);
    Restaurant::factory()->for($other)->create(['name' => 'Theirs']);

    $this->actingAs($owner)
        ->getJson('/api/restaurants')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.name', 'Mine');
});

it('filters restaurants by status', function () {
    $user = User::factory()->create();

    Restaurant::factory()->for($user)->create(['name' => 'Visited place']);
    Restaurant::factory()->for($user)->wishlist()->create(['name' => 'Wishlist place']);

    $this->actingAs($user)
        ->getJson('/api/restaurants?status=wishlist')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.name', 'Wishlist place');
});

it('returns a restaurant with its dishes to its owner', function () {
    $user = User::factory()->create();
    $restaurant = Restaurant::factory()->for($user)->create();
    Dish::factory()->for($restaurant)->create(['name' => 'Ramen']);

    $this->actingAs($user)
        ->getJson('/api/restaurants/'.$restaurant->id)
        ->assertOk()
        ->assertJsonPath('data.name', $restaurant->name)
        ->assertJsonPath('data.dishes.0.name', 'Ramen');
});

it('does not expose another owner restaurant', function () {
    $owner = User::factory()->create();
    $other = User::factory()->create();
    $restaurant = Restaurant::factory()->for($other)->create();

    $this->actingAs($owner)
        ->getJson('/api/restaurants/'.$restaurant->id)
        ->assertNotFound();

    $this->actingAs($owner)
        ->putJson('/api/restaurants/'.$restaurant->id, [
            'name' => 'Hijack',
            'status' => 'visited',
        ])
        ->assertNotFound();

    $this->actingAs($owner)
        ->deleteJson('/api/restaurants/'.$restaurant->id)
        ->assertNotFound();
});

it('updates and deletes a restaurant', function () {
    $user = User::factory()->create();
    $restaurant = Restaurant::factory()->for($user)->create(['name' => 'Old name']);

    $this->actingAs($user)
        ->putJson('/api/restaurants/'.$restaurant->id, [
            'name' => 'New name',
            'status' => 'wishlist',
            'notes' => 'Try the tasting menu.',
        ])
        ->assertOk()
        ->assertJsonPath('data.name', 'New name')
        ->assertJsonPath('data.status', 'wishlist');

    $this->actingAs($user)
        ->deleteJson('/api/restaurants/'.$restaurant->id)
        ->assertNoContent();

    $this->assertSoftDeleted('restaurants', ['id' => $restaurant->id]);
});

it('deletes a restaurant with its dishes and frees the Google place id', function () {
    $user = User::factory()->create();
    $restaurant = Restaurant::factory()->for($user)->fromGoogle('place-123')->create();
    $dish = Dish::factory()->for($restaurant)->create();

    $this->actingAs($user)
        ->deleteJson('/api/restaurants/'.$restaurant->id)
        ->assertNoContent();

    $this->assertSoftDeleted('restaurants', ['id' => $restaurant->id]);
    $this->assertSoftDeleted('dishes', ['id' => $dish->id]);

    $this->actingAs($user)
        ->postJson('/api/restaurants', [
            'google_place_id' => 'place-123',
            'name' => 'Same place again',
            'status' => 'visited',
        ])
        ->assertCreated();
});

it('validates restaurant fields', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->postJson('/api/restaurants', [
            'name' => '',
            'status' => 'not-a-status',
            'website_url' => 'not-a-url',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['name', 'status', 'website_url']);
});
