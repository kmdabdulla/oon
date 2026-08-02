<?php

declare(strict_types=1);

use App\Enums\AccountStatus;
use App\Mail\WelcomeEmail;
use App\Models\Account;
use App\Models\User;
use App\Models\UserSocialAccount;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialUser;

use function Pest\Laravel\get;

uses(RefreshDatabase::class);

test('redirect route sends the user to google', function () {
    Socialite::fake('google');

    get(route('auth.google.redirect'))
        ->assertRedirect();
});

test('callback creates a user, social account and merchant account for a new google user', function () {
    Mail::fake();

    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'name' => 'Jane Doe',
        'email' => 'jane@example.com',
        'avatar' => 'https://example.com/avatar.jpg',
    ]));

    get(route('auth.google.callback'))->assertRedirect(config('app.frontend_url'));

    expect(Auth::check())->toBeTrue();

    $user = User::where('email', 'jane@example.com')->first();

    expect($user)->not->toBeNull()
        ->and($user->name)->toBe('Jane Doe')
        ->and($user->email_verified_at)->not->toBeNull()
        ->and($user->password)->toBeNull();

    $this->assertDatabaseHas('user_social_accounts', [
        'user_id' => $user->id,
        'provider' => 'google',
        'provider_id' => 'google-123',
        'avatar' => 'https://example.com/avatar.jpg',
        'email' => 'jane@example.com',
    ]);

    $account = Account::where('user_id', $user->id)->first();

    expect($account)->not->toBeNull()
        ->and($account->name)->toBe('Jane Doe')
        ->and($account->status)->toBe(AccountStatus::Active)
        ->and($account->account_id)->toStartWith('acct_');

    Mail::assertQueued(WelcomeEmail::class);
});

test('callback logs in a returning google user without creating duplicates', function () {
    Mail::fake();

    $user = User::factory()->create();
    UserSocialAccount::factory()->for($user)->create([
        'provider' => 'google',
        'provider_id' => 'google-123',
    ]);

    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'name' => $user->name,
        'email' => $user->email,
    ]));

    get(route('auth.google.callback'));

    expect(Auth::id())->toBe($user->id)
        ->and(User::count())->toBe(1)
        ->and(UserSocialAccount::count())->toBe(1)
        ->and(Account::count())->toBe(0);

    Mail::assertNotQueued(WelcomeEmail::class);
});

test('callback recreates an account for a deleted user without duplicating the social account', function () {
    Mail::fake();

    $user = User::factory()->create([
        'name' => 'Jane Doe',
        'email' => 'jane@example.com',
    ]);
    $account = Account::factory()->create(['user_id' => $user->id]);
    $socialAccount = UserSocialAccount::factory()->for($user)->create([
        'provider' => 'google',
        'provider_id' => 'google-123',
        'email' => 'jane@example.com',
    ]);

    $user->delete();
    $account->delete();
    $socialAccount->delete();

    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'name' => 'Jane Doe',
        'email' => 'jane@example.com',
        'avatar' => 'https://example.com/avatar.jpg',
    ]));

    get(route('auth.google.callback'));

    $newUser = User::where('email', 'jane@example.com')->first();

    expect($newUser)->not->toBeNull()
        ->and($newUser->id)->not->toBe($user->id)
        ->and(Auth::id())->toBe($newUser->id)
        ->and(User::withTrashed()->count())->toBe(1)
        ->and(Account::withTrashed()->count())->toBe(1)
        ->and(Account::where('user_id', $newUser->id)->exists())->toBeTrue();

    $this->assertDatabaseHas('user_social_accounts', [
        'user_id' => $newUser->id,
        'provider' => 'google',
        'provider_id' => 'google-123',
        'avatar' => 'https://example.com/avatar.jpg',
        'email' => 'jane@example.com',
    ]);

    expect(UserSocialAccount::withTrashed()->count())->toBe(1);

    Mail::assertQueued(WelcomeEmail::class);
});

test('callback auto-links a google account to an existing email user and marks the email verified', function () {
    Mail::fake();

    $user = User::factory()->create([
        'name' => 'Jane Signup',
        'email' => 'jane@example.com',
        'email_verified_at' => null,
    ]);

    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'name' => 'Jane Doe',
        'email' => 'jane@example.com',
        'avatar' => 'https://example.com/avatar.jpg',
    ]));

    get(route('auth.google.callback'));

    expect(Auth::id())->toBe($user->id)
        ->and(User::count())->toBe(1);

    $user->refresh();

    expect($user->name)->toBe('Jane Signup')
        ->and($user->email_verified_at)->not->toBeNull();

    $this->assertDatabaseHas('user_social_accounts', [
        'user_id' => $user->id,
        'provider' => 'google',
        'provider_id' => 'google-123',
        'avatar' => 'https://example.com/avatar.jpg',
        'email' => 'jane@example.com',
    ]);

    Mail::assertNotQueued(WelcomeEmail::class);
});

test('callback does not verify an email that differs from the google email', function () {
    Mail::fake();

    $user = User::factory()->create([
        'name' => 'Jane Doe',
        'email' => 'changed@example.com',
        'email_verified_at' => null,
    ]);
    UserSocialAccount::factory()->for($user)->create([
        'provider' => 'google',
        'provider_id' => 'google-123',
        'email' => 'jane@example.com',
    ]);

    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'name' => 'Jane Doe',
        'email' => 'jane@example.com',
    ]));

    get(route('auth.google.callback'));

    expect(Auth::id())->toBe($user->id)
        ->and($user->refresh()->email_verified_at)->toBeNull();
});

test('callback refreshes avatar but not a user-edited name on every login for a returning google user', function () {
    Mail::fake();

    $user = User::factory()->create(['name' => 'Old Name']);
    $socialAccount = UserSocialAccount::factory()->for($user)->create([
        'provider' => 'google',
        'provider_id' => 'google-123',
        'avatar' => 'https://example.com/old-avatar.jpg',
    ]);

    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'name' => 'New Name',
        'email' => $user->email,
        'avatar' => 'https://example.com/new-avatar.jpg',
    ]));

    get(route('auth.google.callback'));

    expect(Auth::id())->toBe($user->id)
        ->and($user->refresh()->name)->toBe('Old Name');

    expect($socialAccount->refresh()->avatar)->toBe('https://example.com/new-avatar.jpg')
        ->and(UserSocialAccount::count())->toBe(1);

    Mail::assertNotQueued(WelcomeEmail::class);
});

test('callback restores a soft deleted social account and refreshes its email', function () {
    $user = User::factory()->create();
    $socialAccount = UserSocialAccount::factory()->for($user)->create([
        'provider' => 'google',
        'provider_id' => 'google-123',
        'email' => 'old@example.com',
    ]);
    $socialAccount->delete();

    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'name' => $user->name,
        'email' => 'new@example.com',
    ]));

    get(route('auth.google.callback'));

    expect(Auth::id())->toBe($user->id)
        ->and(UserSocialAccount::withTrashed()->count())->toBe(1)
        ->and(UserSocialAccount::find($socialAccount->id))->not->toBeNull()
        ->and($socialAccount->refresh()->email)->toBe('new@example.com');
});

test('callback redirects back with an error when the user denies the grant', function () {
    $this->withSession(['auth.social.intended' => 'http://localhost/login']);

    Socialite::fake('google', fn () => throw new InvalidArgumentException('Access denied'));

    get(route('auth.google.callback'))
        ->assertRedirect('http://localhost/login?error=denied');

    expect(Auth::check())->toBeFalse();
});

test('callback redirects back to the stored intended url', function () {
    $this->withSession(['auth.social.intended' => 'http://localhost/dashboard']);

    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'name' => 'Jane Doe',
        'email' => 'jane@example.com',
    ]));

    get(route('auth.google.callback'))
        ->assertRedirect('http://localhost/dashboard');
});

test('callback redirects to the frontend root when the sign-in started from an auth page', function () {
    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'name' => 'Jane Doe',
        'email' => 'jane@example.com',
    ]));

    get(route('auth.google.redirect'), ['referer' => config('app.frontend_url').'/login'])
        ->assertRedirect();

    get(route('auth.google.callback'))
        ->assertRedirect(config('app.frontend_url'));
});

test('callback redirects back to a non-auth page referer', function () {
    Socialite::fake('google', SocialUser::fake([
        'id' => 'google-123',
        'name' => 'Jane Doe',
        'email' => 'jane@example.com',
    ]));

    get(route('auth.google.redirect'), ['referer' => config('app.frontend_url').'/dashboard'])
        ->assertRedirect();

    get(route('auth.google.callback'))
        ->assertRedirect(config('app.frontend_url').'/dashboard');
});
