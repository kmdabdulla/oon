<?php

declare(strict_types=1);

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\post;

uses(RefreshDatabase::class);

test('logout signs out an authenticated user and ends the session', function () {
    $user = User::factory()->create();

    actingAs($user)
        ->post('/logout')
        ->assertNoContent();

    get('/api/user')->assertUnauthorized();
});

test('logout is rejected for guests', function () {
    post('/logout', [], ['Accept' => 'application/json'])->assertUnauthorized();
});
