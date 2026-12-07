<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'has_username' => $this->hasUsername(),
            'share_enabled' => $this->share_enabled,
            'share_url' => $this->shareUrl(),
        ];
    }

    private function shareUrl(): ?string
    {
        if (! $this->share_enabled || $this->share_slug === null) {
            return null;
        }

        return rtrim((string) config('app.frontend_url'), '/').'/s/'.$this->share_slug;
    }
}
