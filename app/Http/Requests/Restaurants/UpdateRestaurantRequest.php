<?php

declare(strict_types=1);

namespace App\Http\Requests\Restaurants;

use App\Enums\RestaurantStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRestaurantRequest extends FormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'google_place_id' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('restaurants', 'google_place_id')
                    ->where('user_id', $this->user()?->id)
                    ->ignore($this->route('restaurant')),
            ],
            'name' => ['required', 'string', 'max:255'],
            'formatted_address' => ['nullable', 'string', 'max:500'],
            'city' => ['nullable', 'string', 'max:120'],
            'country' => ['nullable', 'string', 'max:120'],
            'cuisine' => ['nullable', 'string', 'max:120'],
            'website_url' => ['nullable', 'url', 'max:500'],
            'status' => ['required', Rule::enum(RestaurantStatus::class)],
            'notes' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
