<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PublicRestaurantResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'formatted_address' => $this->formatted_address,
            'city' => $this->city,
            'country' => $this->country,
            'cuisine' => $this->cuisine,
            'website_url' => $this->website_url,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'dishes' => PublicDishResource::collection($this->whenLoaded('dishes')),
        ];
    }
}
