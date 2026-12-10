# Testing Rules

- Use Pest feature tests for behavior reachable through HTTP. Keep tests under `tests/Feature/Access/` for the access layer.
- `tests/Pest.php` applies `LazilyRefreshDatabase` and flushes the array cache before each test. Do not remove either; rate limiters and session state depend on them.
- Create mutable records inside the test that uses them. Use the `UserFactory` states:
  - default anonymous user
  - `secured(username, email)`
  - `shared(slug)`
- Do not create records in `beforeEach()`. Use `beforeEach()` only for configuration.
- Use `Mail::fake()` for recovery tests and assert `RecoveryEmail` with `assertQueued`; never send real mail. Use `freezeTime()`/`travel()` for expiry, not `Carbon::setTestNow()`.
- Assert behavior, not declarations:
  - response status and JSON paths
  - authenticated/guest state
  - persisted username lookup, recovery token clearing, share state
  - validation messages and rate-limit responses
  - single-use recovery and five-attempt recovery gate
- Test authentication, ownership isolation, validation, and the important failure mode for each endpoint. Another owner's data should be a `404`, not a `403`.
- Data-layer tests live in `tests/Feature/Restaurants/`. Use `Http::fake()` and `Http::preventStrayRequests()` for Google Places; assert the provider parsing, caching, and error paths without live calls.
- Run the narrowest set: `vendor/bin/sail test --compact tests/Feature/Access`, then the full suite. Run `vendor/bin/sail bin pint --dirty --format agent` after PHP edits.
- Do not delete tests without approval. Frontend test tooling is not installed; verify the SPA with `bun run typecheck`, `bun run lint`, and `bun run build`.
