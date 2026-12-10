<?php

declare(strict_types=1);

namespace App\Http\Requests\Restaurants;

use App\Enums\RestaurantStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RestaurantIndexRequest extends FormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'q' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::enum(RestaurantStatus::class)],
            'cuisine' => ['nullable', 'string', 'max:120'],
        ];
    }
}
