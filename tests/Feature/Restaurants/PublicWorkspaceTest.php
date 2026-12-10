<?php

declare(strict_types=1);

use App\Models\Dish;
use App\Models\Restaurant;
use App\Models\User;

it('returns a shared journal with restaurants and dishes but no private fields', function () {
    $user = User::factory()->shared('shared-journal')->create();
    $restaurant = Restaurant::factory()->for($user)->create([
        'name' => 'Noodle House',
        'city' => 'Toronto',
        'cuisine' => 'Japanese',
        'notes' => 'Private restaurant note.',
    ]);
    Dish::factory()->for($restaurant)->create([
        'name' => 'Spicy ramen',
        'notes' => 'Private dish note.',
        'tags' => ['spicy', 'noodles'],
        'rating' => 5,
    ]);

    $response = $this->getJson('/api/public/workspaces/shared-journal')
        ->assertOk()
        ->assertJsonPath('data.name', $user->name)
        ->assertJsonPath('data.restaurants.0.name', 'Noodle House')
        ->assertJsonPath('data.restaurants.0.city', 'Toronto')
        ->assertJsonPath('data.restaurants.0.status_label', 'Tried')
        ->assertJsonPath('data.restaurants.0.dishes.0.name', 'Spicy ramen')
        ->assertJsonPath('data.restaurants.0.dishes.0.rating', 5)
        ->assertJsonPath('data.restaurants.0.dishes.0.tags', ['spicy', 'noodles']);

    $data = $response->json('data');

    expect($data)->not->toHaveKey('email')
        ->and($data)->not->toHaveKey('username')
        ->and($data['restaurants'][0])->not->toHaveKey('notes')
        ->and($data['restaurants'][0]['dishes'][0])->not->toHaveKey('notes');
});

it('returns not found for a disabled share link', function () {
    User::factory()->shared('disabled-journal')->create([
        'share_enabled' => false,
    ]);

    $this->getJson('/api/public/workspaces/disabled-journal')->assertNotFound();
});
