<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Enums\AccountStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Mail\WelcomeEmail;
use App\Repositories\AccountRepository;
use App\Repositories\UserRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class RegisterController extends Controller
{
    public function __construct(
        private readonly UserRepository $users,
        private readonly AccountRepository $accounts,
    ) {}

    public function store(RegisterRequest $request): JsonResponse
    {
        $email = $request->validated('email');
        $name = $this->nameFromEmail($email);

        $user = $this->users->createWithPassword($name, $email, $request->validated('password'));

        $this->accounts->createForUser($user, $name, AccountStatus::Active);

        Mail::to($user)->send(new WelcomeEmail($user));

        Auth::login($user);

        return (new UserResource($user->load('account')))
            ->response()
            ->setStatusCode(201);
    }

    private function nameFromEmail(string $email): string
    {
        $local = Str::before(Str::before($email, '@'), '+');
        $parts = preg_split('/[._\-]+/', $local) ?: [];

        return collect($parts)
            ->filter()
            ->map(fn (string $part) => Str::ucfirst($part))
            ->implode(' ');
    }
}
