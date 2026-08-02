<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Config;

beforeEach(function (): void {
    Config::set('app.frontend_url', 'http://example.test');
});

it('redirects guests to the frontend login page', function (): void {
    $this->post('/logout')
        ->assertRedirect('http://example.test/login');
});

it('returns 401 for JSON requests from guests', function (): void {
    $this->withHeader('Accept', 'application/json')
        ->post('/logout')
        ->assertStatus(401);
});
