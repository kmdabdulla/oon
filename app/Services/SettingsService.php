<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Account;
use App\Repositories\AccountRepository;
use Hidehalo\Nanoid\Client;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class SettingsService
{
    public function __construct(private readonly AccountRepository $accounts) {}

    public function updateSettings(Account $account, ?string $name, ?UploadedFile $logo): Account
    {
        if ($name !== null) {
            $this->accounts->updateName($account, $name);
        }

        if ($logo !== null) {
            $path = $logo->storeAs(
                'logos',
                'logo_'.(new Client)->generateId().'.'.$logo->extension(),
                AppStorageService::disk(),
            );

            if ($path === false) {
                throw new RuntimeException('Failed to store the logo.');
            }

            if ($account->logo !== null) {
                Storage::disk(AppStorageService::disk())->delete($account->logo);
            }

            $this->accounts->updateLogo($account, $path);
        }

        return $account->refresh();
    }
}
