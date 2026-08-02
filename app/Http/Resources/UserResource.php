<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'email_verified_at' => $this->email_verified_at,
            'has_password' => $this->password !== null,
            'avatar' => $this->socialAccounts->firstWhere('avatar', '!=', null)?->avatar,
            'social_accounts' => $this->whenLoaded('socialAccounts', fn () => $this->socialAccounts->map(fn ($socialAccount) => [
                'id' => $socialAccount->id,
                'provider' => $socialAccount->provider,
                'email' => $socialAccount->email,
                'avatar' => $socialAccount->avatar,
            ])->values()),
            'account' => $this->whenLoaded('account', fn () => new AccountResource($this->account)),
        ];
    }
}
