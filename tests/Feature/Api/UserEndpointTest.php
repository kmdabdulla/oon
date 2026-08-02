<?php

declare(strict_types=1);

use App\Models\Account;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\getJson;

uses(RefreshDatabase::class);

test('unauthenticated request to the user endpoint is rejected', function () {
    getJson('/api/user')->assertUnauthorized();
});

test('authenticated user receives their profile with account', function () {
    $user = User::factory()->create();
    $account = Account::factory()->for($user)->create();

    actingAs($user)
        ->getJson('/api/user')
        ->assertOk()
        ->assertJsonPath('data.id', $user->id)
        ->assertJsonPath('data.email', $user->email)
        ->assertJsonPath('data.account.account_id', $account->account_id)
        ->assertJsonPath('data.account.name', $account->name);
});
