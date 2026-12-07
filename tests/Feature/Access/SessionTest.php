<?php

declare(strict_types=1);

it('starts in the welcome state', function () {
    $this->getJson('/api/session')
        ->assertOk()
        ->assertJsonPath('data.status', 'welcome')
        ->assertJsonPath('data.user', null);
});

it('creates an anonymous workspace and locks it', function () {
    $this->postJson('/api/workspaces')
        ->assertCreated()
        ->assertJsonPath('data.status', 'ready')
        ->assertJsonPath('data.user.has_username', false)
        ->assertJsonPath('data.user.share_enabled', false);

    $this->assertAuthenticated();
    $this->assertDatabaseCount('users', 1);

    $this->getJson('/api/session')
        ->assertOk()
        ->assertJsonPath('data.status', 'ready');

    $this->postJson('/api/lock')->assertNoContent();
    $this->assertGuest();

    $this->getJson('/api/session')
        ->assertOk()
        ->assertJsonPath('data.status', 'welcome');
});

it('does not create a second workspace for an authenticated visitor', function () {
    $this->postJson('/api/workspaces')->assertCreated();
    $this->postJson('/api/workspaces')->assertOk();

    $this->assertDatabaseCount('users', 1);
});
