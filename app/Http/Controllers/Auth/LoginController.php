<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Enums\SocialLinkStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\Auth\GoogleLoginService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Laravel\Socialite\Contracts\User as SocialUser;
use Laravel\Socialite\Facades\Socialite;

class LoginController extends Controller
{
    public function __construct(private readonly GoogleLoginService $googleLoginService) {}

    public function redirect(Request $request): RedirectResponse
    {
        $referer = $request->headers->get('referer') ?? config('app.frontend_url');

        $request->session()->put('auth.social.intended', $this->sanitizeIntendedUrl($referer));

        return Socialite::driver('google')->redirect();
    }

    public function link(Request $request): RedirectResponse
    {
        $request->session()->put('auth.social.link_account', true);
        $request->session()->put('auth.social.intended', config('app.frontend_url').'/profile');

        return Socialite::driver('google')->redirect();
    }

    public function callback(Request $request): RedirectResponse
    {
        try {
            $socialUser = Socialite::driver('google')->user();
        } catch (\Exception $e) {
            Log::warning('Google OAuth callback failed', ['error' => $e->getMessage()]);

            return $this->redirectIntended($request, ['error' => 'denied']);
        }

        if (! $socialUser->getEmail()) {
            return $this->redirectIntended($request, ['error' => 'no_email']);
        }

        if ($request->session()->pull('auth.social.link_account') === true) {
            return $this->handleLinkCallback($request, $socialUser);
        }

        Auth::login($this->googleLoginService->findOrCreateUser($socialUser));

        return $this->redirectIntended($request);
    }

    private function handleLinkCallback(Request $request, SocialUser $socialUser): RedirectResponse
    {
        if (! Auth::check()) {
            return $this->redirectIntended($request, ['error' => 'session_expired']);
        }

        /** @var User $user */
        $user = Auth::user();

        return $this->redirectIntended($request, match ($this->googleLoginService->linkAccount($user, $socialUser)) {
            SocialLinkStatus::Linked => ['linked' => '1'],
            SocialLinkStatus::EmailMismatch => ['error' => 'email_mismatch'],
            SocialLinkStatus::LinkedElsewhere => ['error' => 'already_linked'],
        });
    }

    public function login(LoginRequest $request): JsonResponse
    {
        if (! Auth::attempt($request->only('email', 'password'))) {
            throw ValidationException::withMessages([
                'email' => 'These credentials do not match our records.',
            ]);
        }

        $request->session()->regenerate();

        /** @var User $user */
        $user = Auth::user();

        return (new UserResource($user->load('account')))->response();
    }

    public function logout(Request $request): Response
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }

    private function redirectIntended(Request $request, array $params = []): RedirectResponse
    {
        $intended = $request->session()->pull('auth.social.intended') ?? config('app.frontend_url');

        if ($params !== []) {
            $intended .= (str_contains($intended, '?') ? '&' : '?').http_build_query($params);
        }

        return redirect()->to($intended);
    }

    private function sanitizeIntendedUrl(string $url): string
    {
        $frontendUrl = config('app.frontend_url');

        $parts = parse_url($url);
        $frontendParts = parse_url($frontendUrl);

        if (($parts['scheme'] ?? null) !== ($frontendParts['scheme'] ?? null)
            || ($parts['host'] ?? null) !== ($frontendParts['host'] ?? null)
            || ($parts['port'] ?? null) !== ($frontendParts['port'] ?? null)) {
            return $frontendUrl;
        }

        $path = $parts['path'] ?? '/';

        foreach (['/login', '/signup', '/forgot-password', '/reset-password'] as $authPath) {
            if ($path === $authPath || str_starts_with($path, $authPath.'/')) {
                return $frontendUrl;
            }
        }

        return $url;
    }
}
