<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Concerns\HasVersion4Uuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable([
    'name',
    'email',
    'username_encrypted',
    'username_lookup',
    'share_slug',
    'share_enabled',
    'recovery_token_hash',
    'recovery_token_expires_at',
])]
#[Hidden([
    'username_encrypted',
    'username_lookup',
    'recovery_token_hash',
    'recovery_token_expires_at',
])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasVersion4Uuids, Notifiable, SoftDeletes;

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'share_enabled' => false,
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'share_enabled' => 'boolean',
            'username_encrypted' => 'encrypted',
            'recovery_token_expires_at' => 'datetime',
        ];
    }

    public function hasUsername(): bool
    {
        return $this->username_lookup !== null;
    }

    /**
     * @return HasMany<Restaurant, $this>
     */
    public function restaurants(): HasMany
    {
        return $this->hasMany(Restaurant::class);
    }
}
