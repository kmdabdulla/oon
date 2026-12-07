<?php

declare(strict_types=1);

use App\Mail\RecoveryEmail;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

it('unlocks with a matching private username', function () {
    User::factory()->secured('mango-tiger-42', 'owner@example.com')->create();

    $this->postJson('/api/unlock', ['username' => 'Mango-Tiger-42'])
        ->assertOk()
        ->assertJsonPath('data.status', 'ready')
        ->assertJsonPath('data.user.has_username', true);

    $this->assertAuthenticated();
});

it('rejects a wrong username', function () {
    User::factory()->secured('mango-tiger-42', 'owner@example.com')->create();

    $this->postJson('/api/unlock', ['username' => 'wrong-name'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('username');
});

it('requires email recovery after five failed attempts', function () {
    $user = User::factory()->secured('mango-tiger-42', 'owner@example.com')->create();

    foreach (range(1, 4) as $attempt) {
        $this->postJson('/api/unlock', ['username' => 'wrong-'.$attempt])
            ->assertUnprocessable();
    }

    $this->postJson('/api/unlock', ['username' => 'wrong-5'])
        ->assertStatus(429)
        ->assertJsonPath('recovery_required', true);

    $this->postJson('/api/unlock', ['username' => 'mango-tiger-42'])
        ->assertStatus(429)
        ->assertJsonPath('recovery_required', true);

    $this->assertGuest();
    expect($user->fresh()->hasUsername())->toBeTrue();
});

it('clears the failed-attempt limit after email recovery', function () {
    User::factory()->secured('mango-tiger-42', 'owner@example.com')->create();
    Mail::fake();

    foreach (range(1, 5) as $attempt) {
        $this->postJson('/api/unlock', ['username' => 'wrong-'.$attempt]);
    }

    $this->postJson('/api/unlock', ['username' => 'wrong-6'])
        ->assertStatus(429);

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
        ->assertJsonPath('data.status', 'recovered');

    $this->postJson('/api/lock')->assertNoContent();

    $this->postJson('/api/unlock', ['username' => 'mango-tiger-42'])
        ->assertOk()
        ->assertJsonPath('data.status', 'ready');
});
