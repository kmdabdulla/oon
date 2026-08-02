<?php

declare(strict_types=1);

use App\Enums\AccountStatus;
use App\Mail\WelcomeEmail;
use App\Models\Account;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\postJson;

uses(RefreshDatabase::class);

test('register creates a user, merchant account and logs them in', function () {
    Mail::fake();

    postJson('/register', [
        'email' => 'john.doe@example.com',
        'password' => 'supersecret',
        'password_confirmation' => 'supersecret',
    ])
        ->assertCreated()
        ->assertJsonPath('data.email', 'john.doe@example.com')
        ->assertJsonPath('data.name', 'John Doe')
        ->assertJsonPath('data.account.name', 'John Doe');

    expect(Auth::check())->toBeTrue();

    $user = User::where('email', 'john.doe@example.com')->first();

    expect($user)->not->toBeNull()
        ->and($user->name)->toBe('John Doe')
        ->and($user->email_verified_at)->toBeNull()
        ->and($user->password)->not->toBeNull()
        ->and(Hash::check('supersecret', $user->password))->toBeTrue();

    $account = Account::where('user_id', $user->id)->first();

    expect($account)->not->toBeNull()
        ->and($account->name)->toBe('John Doe')
        ->and($account->status)->toBe(AccountStatus::Active);

    Mail::assertQueued(WelcomeEmail::class);
});

test('register derives the name from the email prefix', function () {
    postJson('/register', [
        'email' => 'user.name+tag@example.com',
        'password' => 'supersecret',
        'password_confirmation' => 'supersecret',
    ])->assertCreated();

    expect(User::first()->name)->toBe('User Name');
});

test('register requires a valid email address', function () {
    postJson('/register', [
        'email' => 'not-an-email',
        'password' => 'supersecret',
        'password_confirmation' => 'supersecret',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email']);
});

test('register requires a password of at least eight characters', function () {
    postJson('/register', [
        'email' => 'john@example.com',
        'password' => 'short',
        'password_confirmation' => 'short',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['password']);
});

test('register requires the password confirmation to match', function () {
    postJson('/register', [
        'email' => 'john@example.com',
        'password' => 'supersecret',
        'password_confirmation' => 'different',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['password']);
});

test('register rejects an email that already has an account', function () {
    User::factory()->create(['email' => 'john@example.com']);

    postJson('/register', [
        'email' => 'john@example.com',
        'password' => 'supersecret',
        'password_confirmation' => 'supersecret',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email'])
        ->assertJsonPath('errors.email.0', 'An account with this email already exists. Try signing in, or use Google Sign-In with this email.');

    expect(User::count())->toBe(1);
});

test('register is not allowed for authenticated users', function () {
    $user = User::factory()->create();

    actingAs($user);

    postJson('/register', [
        'email' => 'john@example.com',
        'password' => 'supersecret',
        'password_confirmation' => 'supersecret',
    ])->assertRedirect('/');
});

test('register is rate limited to six attempts per minute', function () {
    $payload = [
        'email' => 'not-an-email',
        'password' => 'supersecret',
        'password_confirmation' => 'supersecret',
    ];

    foreach (range(1, 6) as $attempt) {
        postJson('/register', $payload)->assertUnprocessable();
    }

    postJson('/register', $payload)->assertTooManyRequests();
});

test('register responses include cors headers for the frontend origin', function () {
    $this->withHeaders(['Origin' => 'http://localhost:5174']);

    postJson('/register', [
        'email' => 'not-an-email',
        'password' => 'supersecret',
        'password_confirmation' => 'supersecret',
    ])
        ->assertUnprocessable()
        ->assertHeader('access-control-allow-origin', 'http://localhost:5174');
});
