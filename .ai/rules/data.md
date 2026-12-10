# Data and Migration Rules

- One `users` row is the owner **and** the journal workspace. Do not add `accounts`, `devices`, `user_social_accounts`, or `password_reset_tokens` tables.
- Use UUID primary keys (`HasVersion4Uuids`) and soft deletes for owner data. Lists and restaurants attach to `user_id`; dishes attach to a restaurant. One journal per owner for now.
- The private username is a credential:
  - store the reversible value with Laravel's `encrypted` cast in `username_encrypted`
  - store a deterministic HMAC-SHA256 blind index in `username_lookup`
  - never store a plaintext username or query `username_encrypted`
  - keep `APP_KEY` stable; changing it invalidates usernames, sessions, and encrypted values
- Recovery uses `users.recovery_token_hash` (SHA-256) and `recovery_token_expires_at`. Tokens are single-use by clearing both columns. No recovery-token table unless multiple active links are explicitly required.
- Public sharing uses `users.share_slug` (random, unique) and `share_enabled`. The slug is read-only and must never be built from the username or email.
- Generate migrations with `vendor/bin/sail artisan make:migration`. Keep them focused and reversible where safe. Do not edit a migration that has been shared or deployed.
- Mirror a database default in the model's `$attributes` only when application code must observe it before persistence (for example `share_enabled = false`).
- Define foreign keys deliberately with `constrained()` and the correct delete behavior. Add indexes for real query patterns; avoid duplicate single-column indexes.
- Use Eloquent relationships and scopes. Prefer `whereBelongsTo()` and eager loading. Use deterministic `ORDER BY` with a unique tie-breaker for pagination.
- The restaurant/dish layer is live: `restaurants` keep name, address, city, country, cuisine, website, status, private notes, and an optional per-user `google_place_id`; `dishes` keep name, private notes, lowercase tags, and an optional 1–5 rating.
- Do not add menu import, prices, dish photos, restaurant ratings, coordinates, price level, or Google rating fields without approval. Keep personal notes out of the public payload.
