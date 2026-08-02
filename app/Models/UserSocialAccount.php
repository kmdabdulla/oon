<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\UserSocialAccountFactory;
use Illuminate\Database\Eloquent\Concerns\HasVersion4Uuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class UserSocialAccount extends Model
{
    /** @use HasFactory<UserSocialAccountFactory> */
    use HasFactory, HasVersion4Uuids, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<string>
     */
    protected $fillable = ['user_id', 'provider', 'provider_id', 'avatar', 'email'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
