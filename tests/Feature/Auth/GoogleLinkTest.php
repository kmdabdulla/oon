<?php

declare(strict_types=1);

use App\Mail\WelcomeEmail;
use App\Models\User;
use App\Models\UserSocialAccount;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialUser;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;

uses(RefreshDatabase::class);

test('guests are redirected to the login page when linking a google account', function () {
    get(route('auth.google.link'))
        ->assertRedirect(config('app.frontend_url').'/login');
});

test('linking a google account creates a connection and verifies the email', function () {
    Mail::fake();

    $user = User::factory()->create(['email_verified_at' => null]);

    actingAs($user);

    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'name' => 'Jane Doe',
        'email' => $user->email,
        'avatar' => 'https://example.com/avatar.jpg',
    ]));

    get(route('auth.google.link'))->assertRedirect();

    get(route('auth.google.callback'))
        ->assertRedirect(config('app.frontend_url').'/profile?linked=1');

    expect(Auth::id())->toBe($user->id)
        ->and($user->refresh()->email_verified_at)->not->toBeNull();

    $this->assertDatabaseHas('user_social_accounts', [
        'user_id' => $user->id,
        'provider' => 'google',
        'provider_id' => 'google-123',
        'email' => $user->email,
        'avatar' => 'https://example.com/avatar.jpg',
    ]);

    Mail::assertNotQueued(WelcomeEmail::class);
});

test('linking is rejected when the google email differs from the account email', function () {
    $user = User::factory()->create(['email_verified_at' => null]);

    actingAs($user);

    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'email' => 'other@example.com',
    ]));

    get(route('auth.google.link'))->assertRedirect();

    get(route('auth.google.callback'))
        ->assertRedirect(config('app.frontend_url').'/profile?error=email_mismatch');

    expect($user->refresh()->email_verified_at)->toBeNull();

    $this->assertDatabaseMissing('user_social_accounts', ['user_id' => $user->id]);
});

test('linking the same google account twice does not create a duplicate', function () {
    $user = User::factory()->create(['email_verified_at' => null]);
    $socialAccount = UserSocialAccount::factory()->for($user)->create([
        'provider' => 'google',
        'provider_id' => 'google-123',
        'email' => $user->email,
    ]);

    actingAs($user);

    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'email' => $user->email,
        'avatar' => 'https://example.com/new-avatar.jpg',
    ]));

    get(route('auth.google.link'))->assertRedirect();

    get(route('auth.google.callback'))
        ->assertRedirect(config('app.frontend_url').'/profile?linked=1');

    expect(UserSocialAccount::count())->toBe(1)
        ->and($socialAccount->refresh()->avatar)->toBe('https://example.com/new-avatar.jpg')
        ->and($user->refresh()->email_verified_at)->not->toBeNull();
});

test('linking a google account owned by another user is rejected', function () {
    $owner = User::factory()->create();
    $user = User::factory()->create();

    UserSocialAccount::factory()->for($owner)->create([
        'provider' => 'google',
        'provider_id' => 'google-123',
        'email' => $owner->email,
    ]);

    actingAs($user);

    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'email' => $user->email,
    ]));

    get(route('auth.google.link'))->assertRedirect();

    get(route('auth.google.callback'))
        ->assertRedirect(config('app.frontend_url').'/profile?error=already_linked');

    expect(UserSocialAccount::count())->toBe(1);
});

test('linking restores a previously unlinked google account and verifies the email', function () {
    $user = User::factory()->create(['email_verified_at' => null]);
    $socialAccount = UserSocialAccount::factory()->for($user)->create([
        'provider' => 'google',
        'provider_id' => 'google-123',
        'email' => $user->email,
    ]);
    $socialAccount->delete();

    actingAs($user);

    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'email' => $user->email,
        'avatar' => 'https://example.com/avatar.jpg',
    ]));

    get(route('auth.google.link'))->assertRedirect();

    get(route('auth.google.callback'))
        ->assertRedirect(config('app.frontend_url').'/profile?linked=1');

    expect(UserSocialAccount::withTrashed()->count())->toBe(1)
        ->and(UserSocialAccount::find($socialAccount->id))->not->toBeNull()
        ->and($user->refresh()->email_verified_at)->not->toBeNull();
});

test('linking with an expired session redirects with a session expired error', function () {
    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'email' => 'jane@example.com',
    ]));

    $this->withSession([
        'auth.social.link_account' => true,
        'auth.social.intended' => config('app.frontend_url').'/profile',
    ]);

    get(route('auth.google.callback'))
        ->assertRedirect(config('app.frontend_url').'/profile?error=session_expired');

    expect(Auth::check())->toBeFalse();
});
