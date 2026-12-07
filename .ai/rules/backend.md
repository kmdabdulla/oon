# Backend Rules

- The backend is Laravel 13 on PHP 8.5. Follow the installed major versions and this project's existing patterns before introducing a new abstraction.
- This app uses session authentication only. Do not add password auth, OAuth, PINs, email verification, billing, `Account`, `UserSocialAccount`, or a Sanctum token flow.
- Keep the layering: **Controller → Form Request → Service → Repository → Model**.
  - Controllers coordinate HTTP input, authorization, one application operation, and the response. Do not put Eloquent, query-builder, or multi-step business logic in controllers.
  - Form Requests own validation and authorization. Use `$request->validated()` or `$request->safe()`; never pass `$request->all()` onward.
  - Services orchestrate business flows and may compose repositories and models.
  - Repositories are the only place for model-backed queries. Keep methods narrow and writes idempotent.
  - Models stay plain Eloquent: fillable/cast attributes, relationships, factories. No query logic.
- Put `Auth::login` and `Auth::logout` in controllers, not services.
- Use Eloquent API Resources and the `{data: ...}` envelope. Never return models directly or expose usernames, recovery hashes, or encrypted attributes.
- Use policies or gates for any user-owned resource added in the data layer. Scope queries by the authenticated `user_id`; return `404` for another owner's record rather than confirming it exists.
- Prefer eager loading (`with`, `withCount`, `withAvg`) and pagination for collections. Add indexes for the actual `WHERE`, `ORDER BY`, and join patterns. Do not ship N+1 queries.
- Use database transactions for multi-write operations. Enforce invariants with unique constraints or atomic updates, not validation alone.
- Use `declare(strict_types=1);`, explicit parameter and return types, constructor property promotion, and curly braces. Run `vendor/bin/sail bin pint --dirty --format agent` after PHP changes.
- Use Sail for PHP, Artisan, Composer, and backend tests. Do not add dependencies without approval.
- New behavior and failure modes need a Pest test. Read `testing.md` and the `testing-best-practices` skill before writing it.
