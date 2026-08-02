<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Settings\UpdateSettingsRequest;
use App\Http\Resources\UserResource;
use App\Models\Account;
use App\Models\User;
use App\Services\SettingsService;
use Illuminate\Http\JsonResponse;

class SettingsController extends Controller
{
    public function __construct(private readonly SettingsService $settingsService) {}

    public function update(UpdateSettingsRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validated();

        /** @var Account $account */
        $account = $user->account;

        $this->settingsService->updateSettings(
            $account,
            $validated['name'] ?? null,
            $request->file('logo'),
        );

        return (new UserResource($user->load(['account', 'socialAccounts'])))->response();
    }
}
