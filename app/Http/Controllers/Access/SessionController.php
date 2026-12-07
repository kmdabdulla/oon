<?php

declare(strict_types=1);

namespace App\Http\Controllers\Access;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Repositories\UserRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class SessionController extends Controller
{
    public function __construct(private readonly UserRepository $users) {}

    public function show(Request $request): JsonResponse
    {
        /** @var User|null $user */
        $user = $request->user();

        if ($user === null) {
            return response()->json([
                'data' => [
                    'status' => 'welcome',
                    'user' => null,
                ],
            ]);
        }

        return $this->ready($user);
    }

    public function store(Request $request): JsonResponse
    {
        /** @var User|null $user */
        $user = $request->user();

        if ($user !== null) {
            return $this->ready($user);
        }

        $user = $this->users->createAnonymous();

        Auth::login($user);
        $request->session()->regenerate();

        return $this->ready($user)->setStatusCode(201);
    }

    public function destroy(Request $request): Response
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }

    private function ready(User $user): JsonResponse
    {
        return response()->json([
            'data' => [
                'status' => 'ready',
                'user' => new UserResource($user),
            ],
        ]);
    }
}
