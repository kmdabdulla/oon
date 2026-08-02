<?php

declare(strict_types=1);

use App\Models\Account;
use App\Models\User;
use App\Models\UserSocialAccount;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\deleteJson;
use function Pest\Laravel\getJson;
use function Pest\Laravel\putJson;

uses(RefreshDatabase::class);

test('guests cannot update, change password or delete a profile', function () {
    putJson('/api/profile', [
        'name' => 'Jane Doe',
        'email' => 'jane@example.com',
    ])->assertUnauthorized();

    putJson('/api/profile/password', [
        'current_password' => 'current-password',
        'password' => 'new-password',
        'password_confirmation' => 'new-password',
    ])->assertUnauthorized();

    deleteJson('/api/profile')->assertUnauthorized();
});

test('profile update changes the name and email and clears verification on an email change', function () {
    $user = User::factory()->create([
        'name' => 'Old Name',
        'email' => 'old@example.com',
        'email_verified_at' => now(),
    ]);

    actingAs($user)
        ->putJson('/api/profile', [
            'name' => 'New Name',
            'email' => 'new@example.com',
        ])
        ->assertOk()
        ->assertJsonPath('data.name', 'New Name')
        ->assertJsonPath('data.email', 'new@example.com')
        ->assertJsonPath('data.email_verified_at', null);

    $user->refresh();

    expect($user->name)->toBe('New Name')
        ->and($user->email)->toBe('new@example.com')
        ->and($user->email_verified_at)->toBeNull();
});

test('profile update keeps verification when the email is unchanged', function () {
    $user = User::factory()->create([
        'email_verified_at' => now(),
    ]);

    actingAs($user)
        ->putJson('/api/profile', [
            'name' => 'Updated Name',
            'email' => $user->email,
        ])
        ->assertOk()
        ->assertJsonPath('data.email_verified_at', $user->email_verified_at->toISOString());
});

test('profile update can change only the name', function () {
    $user = User::factory()->create([
        'name' => 'Old Name',
        'email_verified_at' => now(),
    ]);

    actingAs($user)
        ->putJson('/api/profile', ['name' => 'New Name'])
        ->assertOk()
        ->assertJsonPath('data.name', 'New Name')
        ->assertJsonPath('data.email', $user->email)
        ->assertJsonPath('data.email_verified_at', $user->email_verified_at->toISOString());

    expect($user->refresh()->name)->toBe('New Name')
        ->and($user->email)->toBe($user->email)
        ->and($user->email_verified_at)->not->toBeNull();
});

test('profile update can change only the email', function () {
    $user = User::factory()->create([
        'name' => 'Jane Doe',
        'email' => 'old@example.com',
        'email_verified_at' => now(),
    ]);

    actingAs($user)
        ->putJson('/api/profile', ['email' => 'new@example.com'])
        ->assertOk()
        ->assertJsonPath('data.name', 'Jane Doe')
        ->assertJsonPath('data.email', 'new@example.com')
        ->assertJsonPath('data.email_verified_at', null);

    expect($user->refresh()->name)->toBe('Jane Doe')
        ->and($user->email)->toBe('new@example.com')
        ->and($user->email_verified_at)->toBeNull();
});

test('profile update validates the payload', function () {
    $user = User::factory()->create();

    actingAs($user)
        ->putJson('/api/profile', [
            'name' => '',
            'email' => 'not-an-email',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['name', 'email']);
});

test('profile update rejects an email that belongs to another user', function () {
    User::factory()->create(['email' => 'taken@example.com']);
    $user = User::factory()->create();

    actingAs($user)
        ->putJson('/api/profile', [
            'name' => 'Jane Doe',
            'email' => 'taken@example.com',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email']);
});

test('change password rejects a wrong current password', function () {
    $user = User::factory()->create(['password' => 'current-password']);

    actingAs($user)
        ->putJson('/api/profile/password', [
            'current_password' => 'wrong-password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['current_password']);
});

test('change password updates the password and it works for login', function () {
    $user = User::factory()->create(['password' => 'current-password']);

    actingAs($user)
        ->putJson('/api/profile/password', [
            'current_password' => 'current-password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])
        ->assertNoContent();

    expect(Hash::check('new-password', $user->refresh()->password))->toBeTrue();

    expect(Auth::guard('web')->attempt([
        'email' => $user->email,
        'password' => 'new-password',
    ]))->toBeTrue();
});

test('change password validates the new password against the nist policy', function () {
    $user = User::factory()->create(['password' => 'current-password']);

    actingAs($user)
        ->putJson('/api/profile/password', [
            'current_password' => 'current-password',
            'password' => 'short',
            'password_confirmation' => 'short',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['password']);
});

test('change password requires a current password for users without one', function () {
    $user = User::factory()->create(['password' => null]);

    actingAs($user)
        ->putJson('/api/profile/password', [
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['current_password']);
});

test('delete account does not require the current password', function () {
    $user = User::factory()->create(['password' => 'current-password']);

    actingAs($user)
        ->deleteJson('/api/profile')
        ->assertNoContent();

    expect($user->refresh()->trashed())->toBeTrue();
});

test('delete account soft deletes the user, account, and social accounts', function () {
    $user = User::factory()->create(['password' => 'current-password']);
    $account = Account::factory()->create(['user_id' => $user->id]);
    $socialAccount = UserSocialAccount::factory()->create([
        'user_id' => $user->id,
        'provider' => 'google',
        'provider_id' => 'google-123',
    ]);

    actingAs($user)
        ->deleteJson('/api/profile')
        ->assertNoContent();

    expect($user->refresh()->trashed())->toBeTrue()
        ->and($account->refresh()->trashed())->toBeTrue()
        ->and($socialAccount->refresh()->trashed())->toBeTrue();

    Auth::forgetGuards();

    getJson('/api/user')->assertUnauthorized();
});

test('delete account works without a password for google users', function () {
    $user = User::factory()->create(['password' => null]);

    actingAs($user)
        ->deleteJson('/api/profile')
        ->assertNoContent();

    expect($user->refresh()->trashed())->toBeTrue();
});

test('user resource exposes has_password', function () {
    $passwordUser = User::factory()->create(['password' => 'supersecret']);
    $googleUser = User::factory()->create(['password' => null]);

    actingAs($passwordUser, 'sanctum')
        ->getJson('/api/user')
        ->assertOk()
        ->assertJsonPath('data.has_password', true);

    actingAs($googleUser, 'sanctum')
        ->getJson('/api/user')
        ->assertOk()
        ->assertJsonPath('data.has_password', false);
});

test('user resource exposes linked social accounts', function () {
    $user = User::factory()->create();
    UserSocialAccount::factory()->for($user)->create([
        'provider' => 'google',
        'provider_id' => 'google-123',
        'email' => 'jane@example.com',
    ]);

    actingAs($user)
        ->getJson('/api/user')
        ->assertOk()
        ->assertJsonPath('data.social_accounts.0.provider', 'google')
        ->assertJsonPath('data.social_accounts.0.email', 'jane@example.com');
});

test('unlink removes a social account for a user with a password', function () {
    $user = User::factory()->create(['password' => 'supersecret']);
    $socialAccount = UserSocialAccount::factory()->for($user)->create([
        'provider' => 'google',
        'provider_id' => 'google-123',
    ]);

    actingAs($user)
        ->deleteJson("/api/profile/social-accounts/{$socialAccount->id}")
        ->assertOk()
        ->assertJsonPath('data.social_accounts', []);

    expect($socialAccount->refresh()->trashed())->toBeTrue();
});

test('unlink removes a social account when another login method remains', function () {
    $user = User::factory()->create(['password' => null]);
    $google = UserSocialAccount::factory()->for($user)->create([
        'provider' => 'google',
        'provider_id' => 'google-123',
    ]);
    $github = UserSocialAccount::factory()->for($user)->create([
        'provider' => 'github',
        'provider_id' => 'github-456',
    ]);

    actingAs($user)
        ->deleteJson("/api/profile/social-accounts/{$google->id}")
        ->assertOk();

    expect($google->refresh()->trashed())->toBeTrue()
        ->and($github->refresh()->trashed())->toBeFalse();
});

test('unlink is blocked for the last login method of a user without a password', function () {
    $user = User::factory()->create(['password' => null]);
    $socialAccount = UserSocialAccount::factory()->for($user)->create([
        'provider' => 'google',
        'provider_id' => 'google-123',
    ]);

    actingAs($user)
        ->deleteJson("/api/profile/social-accounts/{$socialAccount->id}")
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['social_accounts']);

    expect($socialAccount->refresh()->trashed())->toBeFalse();
});

test('unlink returns 404 for a social account that belongs to another user', function () {
    $user = User::factory()->create(['password' => 'supersecret']);
    $otherUser = User::factory()->create();
    $socialAccount = UserSocialAccount::factory()->for($otherUser)->create();

    actingAs($user)
        ->deleteJson("/api/profile/social-accounts/{$socialAccount->id}")
        ->assertNotFound();
});

test('unlink returns 404 for an unknown social account', function () {
    $user = User::factory()->create(['password' => 'supersecret']);

    actingAs($user)
        ->deleteJson('/api/profile/social-accounts/00000000-0000-0000-0000-000000000000')
        ->assertNotFound();
});
