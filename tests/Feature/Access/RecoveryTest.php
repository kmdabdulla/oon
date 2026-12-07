<?php

declare(strict_types=1);

use App\Mail\RecoveryEmail;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

it('sends a recovery link and verifies it once', function () {
    $user = User::factory()->secured('mango-tiger-42', 'owner@example.com')->create();
    Mail::fake();

    $this->postJson('/api/recovery', ['email' => 'owner@example.com'])
        ->assertAccepted();

    $url = null;

    Mail::assertQueued(RecoveryEmail::class, function (RecoveryEmail $mail) use (&$url): bool {
        $url = $mail->recoveryUrl;

        return true;
    });

    $token = recoveryTokenFromUrl((string) $url);

    expect($token)->not->toBe('');

    $this->postJson('/api/recovery/verify', ['token' => $token])
        ->assertOk()
        ->assertJsonPath('data.status', 'recovered')
        ->assertJsonPath('data.username', 'mango-tiger-42');

    $this->assertAuthenticated();
    expect($user->fresh()->recovery_token_hash)->toBeNull();

    $this->postJson('/api/recovery/verify', ['token' => $token])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('token');
});

it('returns a generic response for an unknown email', function () {
    Mail::fake();

    $this->postJson('/api/recovery', ['email' => 'nobody@example.com'])
        ->assertAccepted();

    Mail::assertNothingQueued();
});

it('rejects an expired recovery token and clears it', function () {
    $token = str_repeat('a', 64);
    $user = User::factory()->secured('mango-tiger-42', 'owner@example.com')->create([
        'recovery_token_hash' => hash('sha256', $token),
        'recovery_token_expires_at' => now()->subMinute(),
    ]);

    $this->postJson('/api/recovery/verify', ['token' => $token])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('token');

    expect($user->fresh()->recovery_token_hash)->toBeNull();
});

it('throttles recovery requests after three attempts per hour', function () {
    User::factory()->secured('mango-tiger-42', 'owner@example.com')->create();
    Mail::fake();

    foreach (range(1, 3) as $attempt) {
        $this->postJson('/api/recovery', ['email' => 'owner@example.com'])
            ->assertAccepted();
    }

    $this->postJson('/api/recovery', ['email' => 'owner@example.com'])
        ->assertStatus(429);
});
