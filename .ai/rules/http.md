# HTTP and Routes Rules

- Access routes live in `routes/api.php` and are prefixed `/api` by Laravel. They use `Route::middleware('web')` plus the `auth` guard. Do not use `auth:sanctum`, `statefulApi()`, or token auth for browser access.
- The SPA sends session cookies and the `X-XSRF-TOKEN` header through `spa/src/config/axios.ts`. Keep CSRF protection enabled.
- `routes/web.php` contains only the frontend redirect (and future server-rendered pages). Do not add browser auth routes.
- Use route model binding for public share slugs: `{workspace:share_slug}`. Disabled sharing must return `404`.
- Return API Resources in the `{data: ...}` envelope. Use the established status codes:
  - `201` when creating an anonymous workspace, restaurant, or dish
  - `202` when accepting a recovery request
  - `204` for lock or a delete
  - `422` for validation or invalid recovery tokens
  - `404` for disabled/unknown public shares or another owner's data
  - `429` with `Retry-After` for throttled unlock/recovery
- Keep public and sensitive endpoints throttled. Use named limiters for recovery and places, and the controller-level IP throttle for username attempts. Return generic messages; do not reveal whether a username, email, or share exists.
- Google Places calls stay server-side through `App\Contracts\PlacesProvider`; the API key never reaches the SPA.
- `APP_ENV=local` bypasses route `throttle` middleware via `App\Http\Middleware\ThrottleRequests` and the five-attempt unlock gate via `UnlockThrottle`. Tests and production must enforce all limits.
- Add no password reset, OAuth, email verification, registration, or profile/password routes. The only access routes are the ones documented in `AGENTS.md`.
