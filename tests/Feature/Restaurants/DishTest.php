<?php

declare(strict_types=1);

use App\Models\Dish;
use App\Models\Restaurant;
use App\Models\User;

it('adds a dish with notes, tags, and a star rating', function () {
    $user = User::factory()->create();
    $restaurant = Restaurant::factory()->for($user)->create();

    $this->actingAs($user)
        ->postJson('/api/restaurants/'.$restaurant->id.'/dishes', [
            'name' => 'Spicy ramen',
            'notes' => 'Extra chili oil next time.',
            'tags' => ['Spicy', ' spicy ', '', 'Noodles'],
            'rating' => 5,
        ])
        ->assertCreated()
        ->assertJsonPath('data.name', 'Spicy ramen')
        ->assertJsonPath('data.rating', 5)
        ->assertJsonPath('data.tags', ['spicy', 'noodles']);

    $dish = Dish::query()->where('restaurant_id', $restaurant->id)->firstOrFail();

    expect($dish->notes)->toBe('Extra chili oil next time.')
        ->and($dish->tags)->toBe(['spicy', 'noodles'])
        ->and($dish->rating)->toBe(5);
});

it('allows an unrated dish', function () {
    $user = User::factory()->create();
    $restaurant = Restaurant::factory()->for($user)->create();

    $this->actingAs($user)
        ->postJson('/api/restaurants/'.$restaurant->id.'/dishes', [
            'name' => 'Plain rice',
            'rating' => null,
        ])
        ->assertCreated()
        ->assertJsonPath('data.rating', null);
});

it('updates and deletes a dish', function () {
    $user = User::factory()->create();
    $dish = Dish::factory()->for(Restaurant::factory()->for($user))->create([
        'name' => 'Old dish',
        'rating' => 2,
    ]);

    $this->actingAs($user)
        ->putJson('/api/dishes/'.$dish->id, [
            'name' => 'New dish',
            'notes' => 'Better now.',
            'tags' => ['Updated'],
            'rating' => 4,
        ])
        ->assertOk()
        ->assertJsonPath('data.name', 'New dish')
        ->assertJsonPath('data.rating', 4)
        ->assertJsonPath('data.tags', ['updated']);

    $this->actingAs($user)
        ->deleteJson('/api/dishes/'.$dish->id)
        ->assertNoContent();

    $this->assertSoftDeleted('dishes', ['id' => $dish->id]);
});

it('validates dish ratings and tags', function () {
    $user = User::factory()->create();
    $restaurant = Restaurant::factory()->for($user)->create();

    $this->actingAs($user)
        ->postJson('/api/restaurants/'.$restaurant->id.'/dishes', [
            'name' => 'Bad rating',
            'rating' => 6,
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('rating');

    $this->actingAs($user)
        ->postJson('/api/restaurants/'.$restaurant->id.'/dishes', [
            'name' => 'Too many tags',
            'tags' => collect(range(1, 21))->map(fn (int $i) => 'tag-'.$i)->all(),
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('tags');
});

it('does not allow another owner to add, update, or delete dishes', function () {
    $owner = User::factory()->create();
    $other = User::factory()->create();
    $restaurant = Restaurant::factory()->for($owner)->create();
    $dish = Dish::factory()->for($restaurant)->create();

    $this->actingAs($other)
        ->postJson('/api/restaurants/'.$restaurant->id.'/dishes', ['name' => 'Nope'])
        ->assertNotFound();

    $this->actingAs($other)
        ->putJson('/api/dishes/'.$dish->id, ['name' => 'Nope'])
        ->assertNotFound();

    $this->actingAs($other)
        ->deleteJson('/api/dishes/'.$dish->id)
        ->assertNotFound();
});
