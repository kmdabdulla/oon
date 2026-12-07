<?php

declare(strict_types=1);

use App\Models\User;
use App\Services\Access\UsernameService;

function usernameLookup(string $username): string
{
    return hash_hmac('sha256', strtolower($username), (string) config('app.key'));
}

it('requires authentication for security settings', function () {
    $this->getJson('/api/security')->assertUnauthorized();
    $this->putJson('/api/security', [
        'username' => 'mango-tiger-42',
        'email' => 'owner@example.com',
    ])->assertUnauthorized();
});

it('saves a private username and recovery email', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->putJson('/api/security', [
            'username' => 'Mango-Tiger-42',
            'email' => 'Owner@Example.com',
        ])
        ->assertOk()
        ->assertJsonPath('data.has_username', true)
        ->assertJsonPath('data.email', 'owner@example.com');

    $user->refresh();

    expect($user->username_encrypted)->toBe('mango-tiger-42')
        ->and($user->username_lookup)->toBe(usernameLookup('mango-tiger-42'))
        ->and($user->hasUsername())->toBeTrue();
});

it('shows a masked username and reveals it on demand', function () {
    $user = User::factory()->secured('mango-tiger-42', 'owner@example.com')->create();

    $hint = $this->actingAs($user)
        ->getJson('/api/security')
        ->assertOk()
        ->assertJsonPath('data.has_username', true)
        ->json('data.username_hint');

    expect($hint)->toContain('•')->not->toBe('mango-tiger-42');

    $this->actingAs($user)
        ->getJson('/api/security/username')
        ->assertOk()
        ->assertJsonPath('data.username', 'mango-tiger-42');
});

it('suggests an available username', function () {
    $user = User::factory()->create();

    $username = $this->actingAs($user)
        ->getJson('/api/security/username-suggestion')
        ->assertOk()
        ->json('data.username');

    expect($username)->toMatch('/^[a-z]+-[a-z]+-[a-z]+-\d{2}$/')
        ->and(app(UsernameService::class)->isAvailable($username, $user->id))->toBeTrue();
});

it('rejects a username that is already taken', function () {
    User::factory()->secured('taken-name', 'taken@example.com')->create();
    $user = User::factory()->create();

    $this->actingAs($user)
        ->putJson('/api/security', [
            'username' => 'taken-name',
            'email' => 'owner@example.com',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('username');
});

it('rejects an email that is already in use', function () {
    User::factory()->secured(null, 'taken@example.com')->create();
    $user = User::factory()->create();

    $this->actingAs($user)
        ->putJson('/api/security', [
            'username' => 'fresh-name',
            'email' => 'taken@example.com',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('email');
});

it('rejects an invalid username format', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->putJson('/api/security', [
            'username' => 'not valid!',
            'email' => 'owner@example.com',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('username');
});
