<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Support\Facades\Storage;

class AppStorageService
{
    private function __construct() {}

    public static function disk(): string
    {
        return config('filesystems.default') === 's3' ? 's3' : 'public';
    }

    public static function url(?string $path): ?string
    {
        return $path === null ? null : Storage::disk(self::disk())->url($path);
    }
}
