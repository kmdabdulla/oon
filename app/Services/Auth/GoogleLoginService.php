<?php

declare(strict_types=1);

namespace App\Services\Auth;

use App\Enums\AccountStatus;
use App\Enums\SocialLinkStatus;
use App\Mail\WelcomeEmail;
use App\Models\User;
use App\Models\UserSocialAccount;
use App\Repositories\AccountRepository;
use App\Repositories\UserRepository;
use App\Repositories\UserSocialAccountRepository;
use Illuminate\Support\Facades\Mail;
use Laravel\Socialite\Contracts\User as SocialUser;

class GoogleLoginService
{
    public function __construct(
        private readonly UserRepository $users,
        private readonly AccountRepository $accounts,
        private readonly UserSocialAccountRepository $socialAccounts,
    ) {}

    public function findOrCreateUser(SocialUser $socialUser): User
    {
        $socialAccount = $this->socialAccounts->findWithTrashedByProvider('google', $socialUser->getId());

        if ($socialAccount) {
            $user = $this->users->findById($socialAccount->user_id);

            if ($user === null) {
                $this->purgeDeletedUser($socialAccount);
            } else {
                $this->socialAccounts->restore($socialAccount);
                $this->socialAccounts->updateAvatar($socialAccount, $socialUser->getAvatar());
                $this->socialAccounts->updateEmail($socialAccount, $socialUser->getEmail());

                $this->syncProfile($user, $socialUser->getEmail());

                return $user;
            }
        }

        $user = $this->users->findByEmail($socialUser->getEmail());

        if (! $user) {
            $user = $this->users->createWithVerifiedEmail(
                $socialUser->getName() ?? $socialUser->getEmail(),
                $socialUser->getEmail(),
            );

            $this->accounts->createForUser(
                $user,
                $socialUser->getName() ?? $socialUser->getEmail(),
                AccountStatus::Active,
            );

            Mail::to($user)->send(new WelcomeEmail($user));
        } else {
            $this->syncProfile($user, $socialUser->getEmail());
        }

        $this->socialAccounts->createForUser(
            $user,
            'google',
            $socialUser->getId(),
            $socialUser->getAvatar(),
            $socialUser->getEmail(),
        );

        return $user;
    }

    private function purgeDeletedUser(UserSocialAccount $socialAccount): void
    {
        $this->socialAccounts->forceDeleteForUser($socialAccount->user_id);
        $this->accounts->forceDeleteForUser($socialAccount->user_id);
        $this->users->forceDeleteById($socialAccount->user_id);
    }

    public function linkAccount(User $user, SocialUser $socialUser): SocialLinkStatus
    {
        $socialAccount = $this->socialAccounts->findWithTrashedByProvider('google', $socialUser->getId());

        if ($socialAccount !== null && $socialAccount->user_id !== $user->id) {
            return SocialLinkStatus::LinkedElsewhere;
        }

        if ($socialAccount === null && $socialUser->getEmail() !== $user->email) {
            return SocialLinkStatus::EmailMismatch;
        }

        if ($socialAccount === null) {
            $this->socialAccounts->createForUser(
                $user,
                'google',
                $socialUser->getId(),
                $socialUser->getAvatar(),
                $socialUser->getEmail(),
            );
        } else {
            $this->socialAccounts->restore($socialAccount);
            $this->socialAccounts->updateAvatar($socialAccount, $socialUser->getAvatar());
            $this->socialAccounts->updateEmail($socialAccount, $socialUser->getEmail());
        }

        $this->syncProfile($user, $socialUser->getEmail());

        return SocialLinkStatus::Linked;
    }

    private function syncProfile(User $user, string $googleEmail): void
    {
        if ($user->email === $googleEmail) {
            $this->users->markEmailVerified($user);
        }
    }
}
