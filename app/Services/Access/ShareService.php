<?php

declare(strict_types=1);

namespace App\Services\Access;

use App\Models\User;
use App\Repositories\UserRepository;
use Illuminate\Support\Str;

class ShareService
{
    public function __construct(private readonly UserRepository $users) {}

    public function enable(User $user): User
    {
        if ($user->share_slug === null) {
            $this->users->updateShare($user, $this->uniqueSlug(), true);
        } elseif (! $user->share_enabled) {
            $this->users->setShareEnabled($user, true);
        }

        return $user->refresh();
    }

    public function disable(User $user): User
    {
        $this->users->setShareEnabled($user, false);

        return $user->refresh();
    }

    public function rotate(User $user): User
    {
        $this->users->updateShare($user, $this->uniqueSlug(), true);

        return $user->refresh();
    }

    public function url(User $user): ?string
    {
        if ($user->share_slug === null) {
            return null;
        }

        return rtrim((string) config('app.frontend_url'), '/').'/s/'.$user->share_slug;
    }

    private function uniqueSlug(): string
    {
        do {
            $slug = Str::lower(Str::random(12));
        } while ($this->users->shareSlugExists($slug));

        return $slug;
    }
}
