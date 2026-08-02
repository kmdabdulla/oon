<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Services\AppStorageService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AccountResource extends JsonResource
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
            'account_id' => $this->account_id,
            'name' => $this->name,
            'logo' => AppStorageService::url($this->logo),
            'status' => $this->status->value,
        ];
    }
}
