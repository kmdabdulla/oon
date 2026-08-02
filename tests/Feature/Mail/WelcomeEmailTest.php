<?php

declare(strict_types=1);

use App\Mail\WelcomeEmail;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

test('welcome email is queued to the user with the expected subject', function () {
    Mail::fake();

    $user = User::factory()->make(['name' => 'Jane Doe']);

    Mail::to($user)->send(new WelcomeEmail($user));

    Mail::assertQueued(WelcomeEmail::class, fn (WelcomeEmail $mail) => $mail->hasTo($user->email)
        && $mail->hasSubject('Welcome to '.config('app.name')));
});

test('welcome email renders the user name', function () {
    $user = User::factory()->make(['name' => 'Jane Doe']);

    $rendered = (new WelcomeEmail($user))->render();

    expect($rendered)->toContain('Jane Doe');
});
