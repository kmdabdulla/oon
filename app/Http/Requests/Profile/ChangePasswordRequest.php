<?php

declare(strict_types=1);

namespace App\Http\Requests\Profile;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class ChangePasswordRequest extends FormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $password = Password::min(8);

        if (app()->isProduction()) {
            $password = $password->uncompromised();
        }

        return [
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', $password, 'max:255'],
        ];
    }
}
