<?php

declare(strict_types=1);

use App\Mail\EmailVerificationEmail;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\URL;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\postJson;

uses(RefreshDatabase::class);

beforeEach(function () {
    Mail::fake();
});

test('guests cannot request a verification email', function () {
    postJson('/api/email/verification-notification')->assertUnauthorized();

    Mail::assertNotQueued(EmailVerificationEmail::class);
});

test('unverified users receive a verification email', function () {
    $user = User::factory()->unverified()->create();

    actingAs($user)
        ->postJson('/api/email/verification-notification')
        ->assertAccepted()
        ->assertJsonPath('data.sent', true);

    Mail::assertQueued(EmailVerificationEmail::class, 1);
    Mail::assertQueued(EmailVerificationEmail::class, fn (EmailVerificationEmail $mail) => $mail->hasTo($user->email));
});

test('verified users do not receive another verification email', function () {
    $user = User::factory()->create([
        'email_verified_at' => now(),
    ]);

    actingAs($user)
        ->postJson('/api/email/verification-notification')
        ->assertNoContent();

    Mail::assertNotQueued(EmailVerificationEmail::class);
});

test('verification email requests are rate limited', function () {
    $user = User::factory()->unverified()->create();

    actingAs($user);

    for ($attempt = 0; $attempt < 3; $attempt++) {
        postJson('/api/email/verification-notification')->assertAccepted();
    }

    postJson('/api/email/verification-notification')
        ->assertTooManyRequests()
        ->assertHeader('Retry-After');
});

test('a valid signed verification link marks the email as verified and redirects to the profile', function () {
    $user = User::factory()->unverified()->create();

    $url = URL::temporarySignedRoute('verification.verify', now()->addMinutes(60), [
        'id' => $user->getKey(),
        'hash' => sha1($user->email),
    ]);

    get($url)
        ->assertRedirect(config('app.frontend_url').'/profile?verified=1');

    expect($user->refresh()->email_verified_at)->not->toBeNull();
});

test('a verification link with a mismatched hash is rejected', function () {
    $user = User::factory()->unverified()->create();

    $url = URL::temporarySignedRoute('verification.verify', now()->addMinutes(60), [
        'id' => $user->getKey(),
        'hash' => sha1('someone-else@example.com'),
    ]);

    get($url)
        ->assertRedirect(config('app.frontend_url').'/profile?verification=failed');

    expect($user->refresh()->email_verified_at)->toBeNull();
});

test('an invalid or expired verification link signature is rejected', function () {
    $user = User::factory()->unverified()->create();

    $url = URL::temporarySignedRoute('verification.verify', now()->subMinutes(60), [
        'id' => $user->getKey(),
        'hash' => sha1($user->email),
    ]);

    get($url)
        ->assertRedirect(config('app.frontend_url').'/profile?verification=failed');

    expect($user->refresh()->email_verified_at)->toBeNull();
});

test('a verification link for an unknown user is rejected', function () {
    $url = URL::temporarySignedRoute('verification.verify', now()->addMinutes(60), [
        'id' => 'does-not-exist',
        'hash' => sha1('nobody@example.com'),
    ]);

    get($url)
        ->assertRedirect(config('app.frontend_url').'/profile?verification=failed');
});

test('clicking a valid link for an already verified email redirects to the profile', function () {
    $user = User::factory()->create([
        'email_verified_at' => now(),
    ]);

    $url = URL::temporarySignedRoute('verification.verify', now()->addMinutes(60), [
        'id' => $user->getKey(),
        'hash' => sha1($user->email),
    ]);

    get($url)->assertRedirect(config('app.frontend_url').'/profile?verified=1');
});
