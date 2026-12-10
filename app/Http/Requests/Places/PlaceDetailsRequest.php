<?php

declare(strict_types=1);

namespace App\Http\Requests\Places;

use Illuminate\Foundation\Http\FormRequest;

class PlaceDetailsRequest extends FormRequest
{
    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'place_id' => ['required', 'string', 'max:255'],
        ];
    }
}
