<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Services\Access\UsernameService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SecurityResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'username_hint' => $this->usernameHint(),
            'has_username' => $this->hasUsername(),
            'email' => $this->email,
            'share_enabled' => $this->share_enabled,
            'share_url' => $this->shareUrl(),
        ];
    }

    private function usernameHint(): ?string
    {
        if (! $this->hasUsername()) {
            return null;
        }

        return UsernameService::mask((string) $this->username_encrypted);
    }

    private function shareUrl(): ?string
    {
        if (! $this->share_enabled || $this->share_slug === null) {
            return null;
        }

        return rtrim((string) config('app.frontend_url'), '/').'/s/'.$this->share_slug;
    }
}
