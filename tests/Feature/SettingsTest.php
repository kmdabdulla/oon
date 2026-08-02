<?php

declare(strict_types=1);

use App\Models\Account;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\putJson;

uses(RefreshDatabase::class);

test('guests cannot update settings', function () {
    putJson('/api/settings', ['name' => 'New Name'])->assertUnauthorized();
});

test('settings update changes the account name', function () {
    $user = User::factory()->create();
    $account = Account::factory()->create([
        'user_id' => $user->id,
        'name' => 'Old Name',
    ]);

    actingAs($user)
        ->putJson('/api/settings', ['name' => 'New Name'])
        ->assertOk()
        ->assertJsonPath('data.account.name', 'New Name');

    expect($account->refresh()->name)->toBe('New Name');
});

test('settings update stores the logo and returns its url', function () {
    Storage::fake('public');

    $user = User::factory()->create();
    $account = Account::factory()->create(['user_id' => $user->id]);

    actingAs($user)
        ->put('/api/settings', ['logo' => UploadedFile::fake()->image('logo.png')])
        ->assertOk();

    $account->refresh();

    expect($account->logo)->not->toBeNull();

    Storage::disk('public')->assertExists($account->logo);

    $user->refresh();

    expect($user->account->logo)->toBeString();
});

test('settings update replaces the logo and deletes the previous file', function () {
    Storage::fake('public');

    $user = User::factory()->create();
    $account = Account::factory()->create([
        'user_id' => $user->id,
        'logo' => 'logos/logo_old.png',
    ]);
    Storage::disk('public')->put('logos/logo_old.png', 'old');

    actingAs($user)
        ->put('/api/settings', ['logo' => UploadedFile::fake()->image('logo.png')])
        ->assertOk();

    Storage::disk('public')->assertMissing('logos/logo_old.png');

    expect($account->refresh()->logo)->not->toBe('logos/logo_old.png');
});

test('settings update validates the payload', function () {
    $user = User::factory()->create();
    Account::factory()->create(['user_id' => $user->id]);

    actingAs($user)
        ->put('/api/settings', [
            'name' => '',
            'logo' => UploadedFile::fake()->create('logo.txt', 100),
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['name', 'logo']);
});

test('settings update rejects a logo larger than 2mb', function () {
    $user = User::factory()->create();
    Account::factory()->create(['user_id' => $user->id]);

    actingAs($user)
        ->put('/api/settings', ['logo' => UploadedFile::fake()->create('logo.png', 3000)])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['logo']);
});
