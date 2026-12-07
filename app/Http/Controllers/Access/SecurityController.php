<?php

declare(strict_types=1);

namespace App\Http\Controllers\Access;

use App\Http\Controllers\Controller;
use App\Http\Requests\Access\SaveSecurityRequest;
use App\Http\Requests\Access\ShareRequest;
use App\Http\Resources\SecurityResource;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\Access\SecurityService;
use App\Services\Access\ShareService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class SecurityController extends Controller
{
    public function __construct(
        private readonly SecurityService $security,
        private readonly ShareService $share,
    ) {}

    public function show(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return (new SecurityResource($user))->response();
    }

    public function suggestUsername(): JsonResponse
    {
        return response()->json([
            'data' => [
                'username' => $this->security->suggestUsername(),
            ],
        ]);
    }

    public function revealUsername(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $username = $this->security->revealUsername($user);

        if ($username === null) {
            throw new NotFoundHttpException;
        }

        return response()->json([
            'data' => [
                'username' => $username,
            ],
        ]);
    }

    public function update(SaveSecurityRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $user = $this->security->update(
            $user,
            $request->validated('username'),
            $request->validated('email'),
        );

        return (new UserResource($user))->response();
    }

    public function share(ShareRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $user = match ($request->validated('action')) {
            'enable' => $this->share->enable($user),
            'disable' => $this->share->disable($user),
            'rotate' => $this->share->rotate($user),
        };

        return (new SecurityResource($user))->response();
    }
}
