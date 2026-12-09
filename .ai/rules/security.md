# Access and Security Rules

- The **private username is the edit credential**. Treat it like a password: never log it, never include it in boot/public responses, and only return it from owner-authenticated endpoints.
- Store the username encrypted and searchable only through `username_lookup` (HMAC-SHA256 with `APP_KEY`). Keep `APP_KEY` stable and backed up.
- Unlock is username-only. After **five failed attempts per IP**, block username entry and require the recovery email. Return `429` with `Retry-After`; clear the throttle after successful recovery.
- Local development bypasses all route `throttle` middleware through `App\Http\Middleware\ThrottleRequests` and skips `UnlockThrottle` when `APP_ENV=local`. Tests and production must enforce all rate limits; never weaken production throttling.
- Recovery requests are generic and rate-limited (three per hour per email + IP). Tokens are SHA-256 hashed, expire in 30 minutes, and are single-use by clearing `recovery_token_hash` and `recovery_token_expires_at`.
- The recovery email link opens a confirmation page. Consume the token only when the user clicks the recovery button, not on page load. After verification, log in and redirect to the journal; keep/change username and recovery email in Settings.
- Sessions last 30 days. Lock logs out and invalidates the session. Keep session regeneration on start, unlock, and recovery.
- The public share link is a random read-only slug. It never includes the username, email, or any private field. Disable and rotation must invalidate the old slug.
- Add no password auth, OAuth, PIN, email verification, account/device tables, or public edit access without explicit approval.
- Public routes and recovery endpoints must stay throttled. Do not reveal whether a username, email, or share slug exists.
