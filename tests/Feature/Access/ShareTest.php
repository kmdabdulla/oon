<?php

declare(strict_types=1);

use App\Models\User;

it('requires authentication to manage sharing', function () {
    $this->postJson('/api/security/share', ['action' => 'enable'])
        ->assertUnauthorized();
});

it('creates and serves a read-only public share page', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->postJson('/api/security/share', ['action' => 'enable'])
        ->assertOk()
        ->assertJsonPath('data.share_enabled', true);

    $url = $response->json('data.share_url');
    $slug = shareSlugFromUrl((string) $url);

    expect($slug)->not->toBe('');

    $public = $this->getJson('/api/public/workspaces/'.$slug)
        ->assertOk()
        ->assertJsonPath('data.name', $user->name)
        ->assertJsonPath('data.restaurants', []);

    expect($public->json('data'))
        ->not->toHaveKey('username')
        ->not->toHaveKey('email');
});

it('disables a public share page', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->postJson('/api/security/share', ['action' => 'enable'])
        ->assertOk();

    $slug = shareSlugFromUrl((string) $response->json('data.share_url'));

    $this->actingAs($user)
        ->postJson('/api/security/share', ['action' => 'disable'])
        ->assertOk()
        ->assertJsonPath('data.share_enabled', false);

    $this->getJson('/api/public/workspaces/'.$slug)->assertNotFound();
});

it('rotates a public share page and invalidates the old slug', function () {
    $user = User::factory()->create();

    $first = $this->actingAs($user)
        ->postJson('/api/security/share', ['action' => 'enable'])
        ->assertOk();

    $oldSlug = shareSlugFromUrl((string) $first->json('data.share_url'));

    $second = $this->actingAs($user)
        ->postJson('/api/security/share', ['action' => 'rotate'])
        ->assertOk();

    $newSlug = shareSlugFromUrl((string) $second->json('data.share_url'));

    expect($newSlug)->not->toBe($oldSlug);
    $this->getJson('/api/public/workspaces/'.$oldSlug)->assertNotFound();
    $this->getJson('/api/public/workspaces/'.$newSlug)->assertOk();
});

it('returns not found for an unknown share slug', function () {
    $this->getJson('/api/public/workspaces/not-a-real-slug')->assertNotFound();
});
