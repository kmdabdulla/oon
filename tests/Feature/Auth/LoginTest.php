<?php

declare(strict_types=1);

use App\Models\User;
use App\Models\UserSocialAccount;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\postJson;

uses(RefreshDatabase::class);

test('login authenticates a user with valid credentials', function () {
    User::factory()->create([
        'email' => 'john@example.com',
        'password' => 'supersecret',
    ]);

    postJson('/login', [
        'email' => 'john@example.com',
        'password' => 'supersecret',
    ])
        ->assertOk()
        ->assertJsonPath('data.email', 'john@example.com')
        ->assertJsonPath('data.name', User::first()->name);

    expect(Auth::check())->toBeTrue();
});

test('login response includes the avatar of a linked social account', function () {
    $user = User::factory()->create([
        'email' => 'john@example.com',
        'password' => 'supersecret',
    ]);
    UserSocialAccount::factory()->for($user)->create([
        'provider' => 'google',
        'avatar' => 'https://example.com/avatar.jpg',
    ]);

    postJson('/login', [
        'email' => 'john@example.com',
        'password' => 'supersecret',
    ])
        ->assertOk()
        ->assertJsonPath('data.avatar', 'https://example.com/avatar.jpg');
});

test('login rejects an unknown email with a generic message', function () {
    postJson('/login', [
        'email' => 'nobody@example.com',
        'password' => 'supersecret',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email'])
        ->assertJsonPath('errors.email.0', 'These credentials do not match our records.');
});

test('login rejects a wrong password with a generic message', function () {
    User::factory()->create(['email' => 'john@example.com']);

    postJson('/login', [
        'email' => 'john@example.com',
        'password' => 'wrong-password',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email'])
        ->assertJsonPath('errors.email.0', 'These credentials do not match our records.');

    expect(Auth::check())->toBeFalse();
});

test('login rejects a Google-only account with a generic message', function () {
    User::factory()->create([
        'email' => 'google@example.com',
        'password' => null,
    ]);

    postJson('/login', [
        'email' => 'google@example.com',
        'password' => 'whatever123',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email'])
        ->assertJsonPath('errors.email.0', 'These credentials do not match our records.');

    expect(Auth::check())->toBeFalse();
});

test('login requires an email and password', function () {
    postJson('/login', [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email', 'password']);
});

test('login is not allowed for authenticated users', function () {
    $user = User::factory()->create();

    actingAs($user);

    postJson('/login', [
        'email' => $user->email,
        'password' => 'password',
    ])->assertRedirect('/');
});

test('login is rate limited to five attempts per minute', function () {
    $payload = [
        'email' => 'nobody@example.com',
        'password' => 'supersecret',
    ];

    foreach (range(1, 5) as $attempt) {
        postJson('/login', $payload)->assertUnprocessable();
    }

    postJson('/login', $payload)->assertTooManyRequests();
});

test('login responses include cors headers for the frontend origin', function () {
    User::factory()->create([
        'email' => 'john@example.com',
        'password' => 'supersecret',
    ]);

    $this->withHeaders(['Origin' => 'http://localhost:5174']);

    postJson('/login', [
        'email' => 'john@example.com',
        'password' => 'supersecret',
    ])
        ->assertOk()
        ->assertHeader('access-control-allow-origin', 'http://localhost:5174');
});
