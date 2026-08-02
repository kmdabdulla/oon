<?php

declare(strict_types=1);

use App\Mail\ResetPasswordEmail;
use App\Models\PasswordResetToken;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\postJson;

uses(RefreshDatabase::class);

function sendResetLink(string $email): void
{
    postJson('/forgot-password', ['email' => $email])->assertAccepted();
}

function queuedResetTokens(): array
{
    $mailables = Mail::queued(ResetPasswordEmail::class);

    expect($mailables)->not->toBeEmpty();

    return $mailables->map(
        fn (ResetPasswordEmail $mail) => Str::after($mail->resetUrl, 'token='),
    )->values()->all();
}

test('forgot password always responds 202 with an expiry', function () {
    $user = User::factory()->create(['email' => 'john@example.com']);

    Mail::fake();

    sendResetLink($user->email);
    sendResetLink('nobody@example.com');

    postJson('/forgot-password', ['email' => $user->email])
        ->assertAccepted()
        ->assertJsonPath('data.expires_in', 3600);
});

test('forgot password queues a reset link email only for existing accounts', function () {
    $user = User::factory()->create(['email' => 'john@example.com']);

    Mail::fake();

    sendResetLink($user->email);
    sendResetLink('nobody@example.com');

    Mail::assertQueued(ResetPasswordEmail::class, 1);
});

test('forgot password stores the token hashed, not in plaintext', function () {
    $user = User::factory()->create(['email' => 'john@example.com']);

    Mail::fake();

    sendResetLink($user->email);

    $plainToken = queuedResetTokens()[0];

    $stored = PasswordResetToken::where('email', $user->email)->first();

    expect($stored)->not->toBeNull()
        ->and($stored->token)->not->toBe($plainToken)
        ->and($stored->token)->toBe(hash('sha256', $plainToken))
        ->and($stored->expires_at)->toBeGreaterThan(now());
});

test('forgot password replaces the previous token when resent', function () {
    $user = User::factory()->create(['email' => 'john@example.com']);

    Mail::fake();

    sendResetLink($user->email);
    $oldToken = queuedResetTokens()[0];

    sendResetLink($user->email);
    $newToken = queuedResetTokens()[1];

    expect(PasswordResetToken::where('email', $user->email)->count())->toBe(1);

    postJson('/reset-password', [
        'email' => $user->email,
        'token' => $oldToken,
        'password' => 'newsecret',
        'password_confirmation' => 'newsecret',
    ])->assertUnprocessable();

    postJson('/reset-password', [
        'email' => $user->email,
        'token' => $newToken,
        'password' => 'newsecret',
        'password_confirmation' => 'newsecret',
    ])->assertOk();
});

test('reset password updates the password, consumes the token and logs in', function () {
    $user = User::factory()->create([
        'email' => 'john@example.com',
        'password' => 'oldsecret',
    ]);

    Mail::fake();

    sendResetLink($user->email);

    postJson('/reset-password', [
        'email' => $user->email,
        'token' => queuedResetTokens()[0],
        'password' => 'newsecret',
        'password_confirmation' => 'newsecret',
    ])
        ->assertOk()
        ->assertJsonPath('data.email', $user->email);

    expect(Auth::check())->toBeTrue();

    $user->refresh();

    expect(Hash::check('newsecret', $user->password))->toBeTrue()
        ->and(Hash::check('oldsecret', $user->password))->toBeFalse();

    expect(PasswordResetToken::where('email', $user->email)->count())->toBe(0);
});

test('reset password rejects a wrong token', function () {
    $user = User::factory()->create(['email' => 'john@example.com']);

    Mail::fake();

    sendResetLink($user->email);

    postJson('/reset-password', [
        'email' => $user->email,
        'token' => Str::random(64),
        'password' => 'newsecret',
        'password_confirmation' => 'newsecret',
    ])
        ->assertUnprocessable()
        ->assertJsonPath('errors.token.0', 'This reset link is invalid or has expired.');
});

test('reset password rejects an expired token', function () {
    $user = User::factory()->create(['email' => 'john@example.com']);

    PasswordResetToken::create([
        'email' => $user->email,
        'token' => hash('sha256', 'expired-token'),
        'expires_at' => now()->subMinute(),
    ]);

    postJson('/reset-password', [
        'email' => $user->email,
        'token' => 'expired-token',
        'password' => 'newsecret',
        'password_confirmation' => 'newsecret',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['token']);

    $user->refresh();

    expect(Hash::check('newsecret', $user->password))->toBeFalse();
});

test('reset password token is single use', function () {
    $user = User::factory()->create(['email' => 'john@example.com']);

    Mail::fake();

    sendResetLink($user->email);
    $token = queuedResetTokens()[0];

    $payload = [
        'email' => $user->email,
        'token' => $token,
        'password' => 'newsecret',
        'password_confirmation' => 'newsecret',
    ];

    postJson('/reset-password', $payload)->assertOk();

    Auth::logout();
    $this->flushSession();

    postJson('/reset-password', $payload)->assertUnprocessable();
});

test('reset password requires a password of at least eight characters', function () {
    $user = User::factory()->create(['email' => 'john@example.com']);

    Mail::fake();

    sendResetLink($user->email);

    postJson('/reset-password', [
        'email' => $user->email,
        'token' => queuedResetTokens()[0],
        'password' => 'short',
        'password_confirmation' => 'short',
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['password']);
});

test('forgot password and reset password are not allowed for authenticated users', function () {
    $user = User::factory()->create();

    actingAs($user);

    postJson('/forgot-password', ['email' => $user->email])->assertRedirect('/');
    postJson('/reset-password', [
        'email' => $user->email,
        'token' => 'whatever',
        'password' => 'newsecret',
        'password_confirmation' => 'newsecret',
    ])->assertRedirect('/');
});

test('forgot password is rate limited to three requests per ten minutes', function () {
    foreach (range(1, 3) as $attempt) {
        postJson('/forgot-password', ['email' => 'nobody@example.com'])->assertAccepted();
    }

    postJson('/forgot-password', ['email' => 'nobody@example.com'])->assertTooManyRequests();
});

test('reset password is rate limited to five requests per hour', function () {
    $payload = [
        'email' => 'nobody@example.com',
        'token' => Str::random(64),
        'password' => 'newsecret',
        'password_confirmation' => 'newsecret',
    ];

    foreach (range(1, 5) as $attempt) {
        postJson('/reset-password', $payload)->assertUnprocessable();
    }

    postJson('/reset-password', $payload)->assertTooManyRequests();
});

test('forgot password responses include cors headers for the frontend origin', function () {
    $this->withHeaders(['Origin' => 'http://localhost:5174']);

    postJson('/forgot-password', ['email' => 'nobody@example.com'])
        ->assertAccepted()
        ->assertHeader('access-control-allow-origin', 'http://localhost:5174');
});
