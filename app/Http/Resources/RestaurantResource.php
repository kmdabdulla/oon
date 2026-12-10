<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RestaurantResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'google_place_id' => $this->google_place_id,
            'name' => $this->name,
            'formatted_address' => $this->formatted_address,
            'city' => $this->city,
            'country' => $this->country,
            'cuisine' => $this->cuisine,
            'website_url' => $this->website_url,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'notes' => $this->notes,
            'dishes_count' => $this->whenCounted('dishes_count'),
            'dishes' => DishResource::collection($this->whenLoaded('dishes')),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
