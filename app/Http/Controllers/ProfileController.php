<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Profile\ChangePasswordRequest;
use App\Http\Requests\Profile\DeleteAccountRequest;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\ProfileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ProfileController extends Controller
{
    public function __construct(private readonly ProfileService $profileService) {}

    public function update(UpdateProfileRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validated();

        $user = $this->profileService->updateProfile(
            $user,
            $validated['name'] ?? null,
            $validated['email'] ?? null,
        );

        return (new UserResource($user->load(['account', 'socialAccounts'])))->response();
    }

    public function changePassword(ChangePasswordRequest $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $this->profileService->changePassword($user, $request->string('password')->toString());

        return response()->noContent();
    }

    public function destroy(DeleteAccountRequest $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $this->profileService->deleteAccount($user);

        return response()->noContent();
    }

    public function unlinkSocialAccount(Request $request, string $socialAccount): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $this->profileService->unlinkSocialAccount($user, $socialAccount);

        return (new UserResource($user->load(['account', 'socialAccounts'])))->response();
    }
}
