<laravel-boost-guidelines>
=== foundation rules ===

# Laravel Boost Guidelines

## Foundational Context

This application is a Laravel application running on PHP 8.5. Always use the APIs that match the installed major version of each package — do not assume a version.

Before relying on a package's API, confirm its installed version:
- PHP packages: run `vendor/bin/sail composer show --direct` to list direct dependencies with versions, or `vendor/bin/sail composer show <vendor/package>` for a single package.

## Skills Activation

This project has domain-specific skills available in `**/skills/**`. You MUST activate the relevant skill whenever you work in that domain — don't wait until you're stuck.

## Conventions

- You must follow all existing code conventions used in this application. When creating or editing a file, check sibling files for the correct structure, approach, and naming.
- Use descriptive names for variables and methods. For example, `isRegisteredForDiscounts`, not `discount()`.
- Check for existing components to reuse before writing a new one.

## Verification Scripts

- Do not create verification scripts or tinker when tests cover that functionality and prove they work. Unit and feature tests are more important.

## Application Structure & Architecture

- Stick to existing directory structure; don't create new base folders without approval.
- Do not change the application's dependencies without approval.

## Documentation Files

- You must only create documentation files if explicitly requested by the user.

=== boost rules ===

# Laravel Boost

## Tools

- Laravel Boost is an MCP server with tools designed specifically for this application. Prefer Boost tools over manual alternatives like shell commands or file reads.
- Use `database-query` to run read-only queries against the database instead of writing raw SQL in tinker.
- Use `database-schema` to inspect table structure before writing migrations or models.
- Use `get-absolute-url` to resolve the correct scheme, domain, and port for project URLs. Always use this before sharing a URL with the user.
- Use `browser-logs` to read browser logs, errors, and exceptions. Only recent logs are useful, ignore old entries.

## Searching Documentation (IMPORTANT)

- Use `search-docs` before changes that depend on Laravel ecosystem APIs, behavior, configuration, or version-specific syntax. Skip it for copy-only edits and other changes where package documentation is irrelevant. Reuse sufficient results already in context instead of searching again.
- Pass a `packages` array to scope results when you know which packages are relevant.
- Use multiple broad, topic-based queries: `['rate limiting', 'routing rate limiting', 'routing']`. Expect the most relevant results first.
- Do not add package names to queries because package info is already shared. Use `test resource table`, not `filament 4 test resource table`.

### Search Syntax

1. Use words for auto-stemmed AND logic: `rate limit` matches both "rate" AND "limit".
2. Use `"quoted phrases"` for exact position matching: `"infinite scroll"` requires adjacent words in order.
3. Combine words and phrases for mixed queries: `middleware "rate limit"`.
4. Use multiple queries for OR logic: `queries=["authentication", "middleware"]`.

## Project Rules

- This project contains committed, area-grouped rules in `.ai/rules` when that directory exists, including path-scoped framework guidelines under `.ai/rules/boost`. Before you enter plan mode or create/edit any file, you MUST first: open @.ai/rules/index.md (it maps file globs to rule files), read every rule file whose globs cover the path(s) in scope, and run `grep -rin 'keyword' .ai/rules` to catch what a path match alone misses. Do not write code until you have read and are following every matching rule. If `.ai/rules` does not exist, continue without it.

## Artisan

- Run Artisan commands directly via the command line (e.g., `vendor/bin/sail artisan route:list`). Use `vendor/bin/sail artisan list` to discover available commands and `vendor/bin/sail artisan [command] --help` to check parameters.
- Inspect routes with `vendor/bin/sail artisan route:list`. Filter with: `--method=GET`, `--name=users`, `--path=api`, `--except-vendor`, `--only-vendor`.
- Read configuration values using dot notation: `vendor/bin/sail artisan config:show app.name`, `vendor/bin/sail artisan config:show database.default`. Or read config files directly from the `config/` directory.

## Tinker

- Execute PHP in app context for debugging and testing code. Do not create models without user approval, prefer tests with factories instead. Prefer existing Artisan commands over custom tinker code.
- Always use single quotes to prevent shell expansion: `vendor/bin/sail artisan tinker --execute 'Your::code();'`
  - Double quotes for PHP strings inside: `vendor/bin/sail artisan tinker --execute 'User::where("active", true)->count();'`

=== php rules ===

# PHP

- Always use curly braces for control structures, even for single-line bodies.
- Use PHP 8 constructor property promotion: `public function __construct(public GitHub $github) { }`. Do not leave empty zero-parameter `__construct()` methods unless the constructor is private.
- Use explicit return type declarations and type hints for all method parameters: `function isAccessible(User $user, ?string $path = null): bool`
- Use TitleCase for Enum keys: `FavoritePerson`, `BestLake`, `Monthly`.
- Prefer PHPDoc blocks over inline comments. Only add inline comments for exceptionally complex logic.
- Use array shape type definitions in PHPDoc blocks.

=== deployments rules ===

# Deployment

- Laravel can be deployed using [Laravel Cloud](https://cloud.laravel.com/), which is the fastest way to deploy and scale production Laravel applications.

=== sail rules ===

# Laravel Sail

- This project runs inside Laravel Sail's Docker containers. You MUST execute all commands through Sail.
- Start services using `vendor/bin/sail up -d` and stop them with `vendor/bin/sail stop`.
- Open the application in the browser by running `vendor/bin/sail open`.
- Always prefix PHP, Artisan, Composer, and Node commands with `vendor/bin/sail`. Examples:
    - Run Artisan Commands: `vendor/bin/sail artisan migrate`
    - Install Composer packages: `vendor/bin/sail composer install`
    - Execute Node commands: `vendor/bin/sail npm run dev`
    - Execute PHP scripts: `vendor/bin/sail php [script]`
- View all available Sail commands by running `vendor/bin/sail` without arguments.

=== tests rules ===

# Test Enforcement

- Add or update tests for behavior and logic changes when a test provides meaningful regression coverage.
- Pure copy, styling, and layout-only changes do not require new or updated tests.
- When test coverage applies, run the affected tests and ensure they pass.
- Test the changed behavior and its important failure modes, but do not add tests beyond them.
- Read the `testing-best-practices` skill before writing tests.

=== laravel/core rules ===

# Do Things the Laravel Way

- Use `vendor/bin/sail artisan make:` commands to create new files (i.e. migrations, controllers, models, etc.). You can list available Artisan commands using `vendor/bin/sail artisan list` and check their parameters with `vendor/bin/sail artisan [command] --help`.
- If you're creating a generic PHP class, use `vendor/bin/sail artisan make:class`.
- Pass `--no-interaction` to all Artisan commands to ensure they work without user input. You should also pass the correct `--options` to ensure correct behavior.

### Model Creation

- When creating new models, create useful factories and seeders for them too. Ask the user if they need any other things, using `vendor/bin/sail artisan make:model --help` to check the available options.

## APIs & Eloquent Resources

- For APIs, default to using Eloquent API Resources and API versioning unless existing API routes do not, then you should follow existing application convention.

## URL Generation

- When generating links to other pages, prefer named routes and the `route()` function.

## Testing

- When creating models for tests, use the factories for the models. Check if the factory has custom states that can be used before manually setting up the model.
- Faker: Use methods such as `$this->faker->word()` or `fake()->randomDigit()`. Follow existing conventions whether to use `$this->faker` or `fake()`.
- When creating tests, make use of `vendor/bin/sail artisan make:test [options] {name}` to create a feature test, and pass `--unit` to create a unit test. Most tests should be feature tests.

=== pint/core rules ===

# Laravel Pint Code Formatter

- If you have modified any PHP files, you must run `vendor/bin/sail bin pint --dirty --format agent` before finalizing changes to ensure your code matches the project's expected style.
- Do not run `vendor/bin/sail bin pint --test --format agent`, simply run `vendor/bin/sail bin pint --format agent` to fix any formatting issues.

=== pest/core rules ===

# Pest

- This project uses Pest. Create tests with `vendor/bin/sail artisan make:test --pest {name}`.
- Do not include the test suite directory in `{name}`. Use `SomeFeatureTest`, not `Feature/SomeFeatureTest`.
- Read the `testing-best-practices` skill for guidance on coverage, naming, structure, dependency isolation, and review.
- Do not delete tests or test files without approval. They are part of the application.

## Running Tests

- Run the narrowest set of tests that covers the change. Pass a file path or `--filter=testName` to `vendor/bin/sail artisan test --compact`.
- Rerun a test after each change to it.
- Run `vendor/bin/sail bin pest` to call the test runner directly. It accepts the same file path and `--filter=testName` arguments.

</laravel-boost-guidelines>

# Project Guidelines

Sections in this area are hand-maintained project rules. Do NOT move them inside the `<laravel-boost-guidelines>` block above — `boost:update` (auto-run on every composer install/update) regenerates that whole block from templates and wipes anything inside it that isn't a template or a `.ai/guidelines/` file.

## How to Add Rules to This File (boost-safe)

**Golden rule: never edit anything between the `<laravel-boost-guidelines>` tags above.** That block is a generated artifact — `boost:update` runs automatically after every `composer install`/`composer require` (see `composer.json` post-install scripts) and replaces the entire block with content composed from Boost's templates (`vendor/laravel/boost/.ai/*.blade.php`) plus user files in `.ai/guidelines/`. Any hand-written content inside the block is silently lost.

Two safe ways to add persistent project rules:

1. **Add a new `## Section` in this `# Project Guidelines` area (or after it, e.g. alongside `# Frontend (SPA) Guidelines`).** Anything outside the `<laravel-boost-guidelines>` block is never touched by Boost — this is the simplest approach and what all app-specific sections here use.
2. **Managed custom guidelines: create a markdown file under `.ai/guidelines/`** (e.g. `.ai/guidelines/deployment.md`). Boost merges these into the regenerated block as `=== <name> rules ===` sections on every update, so they persist like the built-in sections. Use this when the rules should ride along inside the managed flow (e.g. to override/extend a built-in guideline, place a file at `.ai/guidelines/<guideline-key>.md`).

Workflow when adding rules:

1. Write the new section **outside** the `<laravel-boost-guidelines>` block (or into `.ai/guidelines/`).
2. Verify it survives a regeneration: `vendor/bin/sail artisan boost:update --ansi`, then `grep "<your section>" AGENTS.md` — it must still be present.
3. `boost:update` also rewrites AGENTS.md on its own during `composer install/update`, so the check above simulates the next real trigger.

Never hand-edit the Boost templates or the generated block to "fix" removed content — that fix is undone on the next update; move the content out of the block instead.

## Sail (Dev Environment)

- The Laravel backend is Sail-based. Run PHP, Artisan, Composer, and backend tests through Sail:
  - `vendor/bin/sail artisan <command>`
  - `vendor/bin/sail test --compact`
  - `vendor/bin/sail composer <command>`
  - `vendor/bin/sail bin pint --dirty --format agent`
- The SPA is **not** run through Sail. The user runs it separately:
  - `cd spa && bun run dev`
  - Do not start or kill the Vite dev server unless the user asks.
- Start containers with `vendor/bin/sail up -d`; logs with `vendor/bin/sail logs <service>`.
- Recovery mail is queued. The local `.env` uses Resend with a verified sender; if no Resend key is available, set `MAIL_MAILER=log` and read the link in `storage/logs/laravel.log`.
- Restart the `queue` container after changing mail config. Redis is used for sessions, cache, queues, and rate limiting.

## Project TODOs

- `TODO.md` at the repo root is the single source of truth for outstanding project tasks. Check it when starting work, add new tasks, and tick items off. Do not track todos as code comments.

## Committing & Pushing (AGENTS.md Sync)

- Before every commit and push, check whether the work introduced important architecture, conventions, flows, routes, gotchas, or planned work that future agents should know.
- Add missing details **outside** the `<laravel-boost-guidelines>` block, then commit them with the change.
- Verify new sections survive regeneration with `vendor/bin/sail artisan boost:update --ansi` and `grep "<your section>" AGENTS.md`.

## Laravel & Testing Practices

- Read `.ai/rules/index.md` and every rule file whose globs cover the paths you are changing. Run `grep -rin 'keyword' .ai/rules` for cross-cutting rules.
- Use Form Requests for validation and authorization. Pass only `validated()` or `safe()` data onward; never use `$request->all()`.
- Keep controller → Form Request → Service → Repository → Model. Controllers coordinate HTTP and own `Auth::login`/`Auth::logout`; services orchestrate; repositories own model queries.
- Use policies or gates for user-owned resources. Scope by `user_id` and return `404` for another owner's records instead of confirming existence.
- Eager-load relationships and paginate with a deterministic order. Add indexes for real query patterns and avoid N+1 queries.
- Use database transactions for multi-write operations and unique constraints for invariants. Validation alone does not prevent races.
- Return Eloquent API Resources in the `{data: ...}` envelope and never expose credentials, hashes, or private fields.
- Use `declare(strict_types=1)`, explicit types, constructor promotion, and Pint. Keep dependencies stable unless the user approves a change.
- Test behavior with Pest feature tests: authentication, ownership, validation, persistence, rate limits, and important failure modes. Use `Mail::fake()` and `assertQueued` for recovery mail.
- The SPA uses Bun on the host; do not run Node commands through Sail or start the Vite server without being asked.

## Backend Architecture — Access Layer

The application is Laravel 13 on PHP 8.5, using **session auth only**. There is no password login, signup, Google OAuth, email verification, account model, device table, or Sanctum token flow.

One `users` row is the owner **and** the journal workspace. All future lists/restaurants/dishes attach to `user_id`.

### Access model

- `GET /api/session` returns `welcome` when there is no session, otherwise `ready` with the owner.
- `POST /api/workspaces` creates an anonymous user and logs them in. No email/username prompt.
- Saving access sets a **private username** and recovery email.
  - `users.username_encrypted` uses Laravel's `encrypted` cast for owner-only display.
  - `users.username_lookup` is a deterministic HMAC-SHA256 blind index (`APP_KEY`) used for lookup and uniqueness. Keep `APP_KEY` stable.
  - `users.email` is nullable and recovery-only.
  - No PIN and no password.
- `POST /api/unlock` accepts only the private username. Five failed attempts per IP block username entry; the owner must use email recovery. Successful recovery clears the limit.
- **Local rate-limit exception:** `APP_ENV=local` bypasses every route `throttle` middleware through `App\Http\Middleware\ThrottleRequests`, and `UnlockThrottle` skips the five-attempt gate. Tests and production enforce all limits. Never weaken production throttling.
- `POST /api/recovery` is generic and rate-limited (3/hour per email+IP). Recovery tokens are SHA-256 hashed in `users.recovery_token_hash`, expire in 30 minutes, and are single-use by clearing the columns.
- `POST /api/lock` logs out and invalidates the session. Sessions last 30 days (`SESSION_LIFETIME=43200`).
- Sharing uses a random read-only slug on `users.share_slug` and `share_enabled`; public page is `/s/{slug}`. It never exposes the username, email, or personal notes. The public payload contains the display name plus restaurants and their dishes.

### Routes

- `GET /api/session`, `POST /api/workspaces`, `POST /api/lock`
- `POST /api/unlock`
- `POST /api/recovery`, `POST /api/recovery/verify`
- `GET/PUT /api/security`, `GET /api/security/username`, `GET /api/security/username-suggestion`, `POST /api/security/share`
- `GET/POST /api/restaurants`, `GET/PUT/DELETE /api/restaurants/{restaurant}`
- `POST /api/restaurants/{restaurant}/dishes`, `PUT/DELETE /api/dishes/{dish}`
- `POST /api/places/autocomplete`, `POST /api/places/details`
- `GET /api/public/workspaces/{workspace:share_slug}`

All `/api` access routes use the `web` middleware and the `auth` guard, not Sanctum stateful detection. The SPA uses the CSRF cookie and session cookie.

### Layering

- Controller → Form Request → Service → Repository → Model.
- Controllers are thin and own `Auth::login`/`Auth::logout`.
- Access services: `App\Services\Access\{UsernameService,SecurityService,UnlockThrottle,RecoveryService,ShareService}`.
- Restaurant services: `App\Services\Restaurants\{RestaurantService,DishService}` with `RestaurantRepository` and `DishRepository`.
- Google Places: `App\Contracts\PlacesProvider` is bound to `App\Services\Places\GooglePlacesProvider` in `AppServiceProvider`.
- `UserRepository` is the only place with user queries; restaurant and dish queries live in their repositories.
- Resources use the `{data: ...}` envelope: `UserResource`, `SecurityResource`, `RestaurantResource`, `DishResource`, `PublicWorkspaceResource`, `PublicRestaurantResource`, `PublicDishResource`.
- Owner endpoints return `404` for another owner's restaurant or dish. `RestaurantPolicy` and `DishPolicy` handle ownership checks.
- Tests: Pest feature tests in `tests/Feature/Access/` and `tests/Feature/Restaurants/`; `LazilyRefreshDatabase`; `Cache::flush()` between tests for rate limiters.

### Removed template code

Do not reintroduce `Account`, `UserSocialAccount`, `PasswordResetToken`, profile/password endpoints, OAuth, billing, email verification, or password reset. The old auth routes/pages were deleted deliberately.

## Frontend (SPA) — Access Layer

The SPA lives in `spa/` and is run by the user with Bun. Use Bun only: `bun add`, `bun run <script>`, `bunx`.

### Access flow

- `src/routes/__root.tsx` bootstraps: fetch CSRF cookie → `GET /api/session` → set `accessStore` to `welcome` or `ready`.
- `src/features/access/store.ts` statuses: `idle`, `loading`, `welcome`, `ready`.
- `_app` guard: ready → app; welcome → `/welcome`; otherwise `/unlock`.
- `AppLayout` includes `AccessRedirector`, which sends a 401-triggered session loss to `/welcome`.
- Routes:
  - `/welcome` — one-click start or open existing
  - `/unlock` — private username only
  - `/recover` — email recovery request
  - `/recover/verify?token=...` — confirmation page, then sign in and redirect to the journal. Username/email changes are in Settings.
  - `/s/$slug` — public read-only journal
  - `_app/dashboard` — journal list with search, filters, and stats
  - `_app/restaurants/new` — Google Places search plus manual restaurant form
  - `_app/restaurants/$restaurantId` — restaurant details, dish editor, tag filter
  - `_app/settings` — access and sharing settings
- Settings uses `SaveAccessCard` (suggested/editable username + recovery email, reveal/copy/change) and `ShareCard` (create/copy/rotate/disable public link).
- No PIN UI. No login/signup/password pages. No account/profile/billing pages.

### Frontend conventions

- TanStack Router file routes in `src/routes/`; `routeTree.gen.ts` is generated and committed.
- TanStack Query for server state; access query keys live in `src/lib/constants.ts`.
- Axios only through `src/config/axios.ts`; 401 sets the access store to welcome.
- Feature-first folders under `src/features/<domain>/`; access lives in `src/features/access/`.
- Dark mode remains default. Use existing UI primitives and the card/banner/form patterns.
- Saved username is masked by default; Reveal calls the authenticated owner endpoint. Never expose it on the public share page.

## Data Layer — Restaurants & Dishes

One journal per owner. Lists and multiple journals are deliberately deferred; every restaurant belongs to `user_id` and every dish belongs to a restaurant.

### Schema

- `restaurants`: `user_id`, nullable `google_place_id` (unique per user), name, formatted address, city, country, cuisine, website, status (`visited` / `wishlist`), notes. Soft deletes. Indexed by `(user_id, status)` and `(user_id, cuisine)`.
- `dishes`: `restaurant_id`, name, notes, `tags` JSON, nullable `rating` from 1 to 5. Soft deletes.
- Tags are lowercased, trimmed, deduplicated, and capped at 20 by `DishService`.
- No menu import, prices, photos, restaurant rating, coordinates, price level, or Google rating fields. Google only supplies search/prefill data.

### Google Places

- `GOOGLE_MAPS_API_KEY` lives in `.env` and flows through `config('services.google_maps.key')`; never expose it to the SPA.
- The provider uses Places API (New) autocomplete/details with a lean field mask. Details are cached for 30 days.
- `throttle:places` allows 60 requests/minute per user or IP. Local bypasses throttles; tests and production enforce them.
- `Http::fake()` tests cover parsing, caching, validation, missing config, and auth.

### Ownership and sharing

- `RestaurantPolicy` and `DishPolicy` scope reads and writes by owner; another owner's records return `404`.
- The public workspace payload includes the display name, restaurants, dishes, tags, ratings, and status. Restaurant/dish notes and all access fields stay private.
- The share page is read-only and has no owner actions.

### SPA

- `src/features/restaurants/` holds the journal, add page, detail page, search, forms, stars, hooks, and types.
- `_app/dashboard` is the journal: stats, text search, status filter, and restaurant cards.
- `_app/restaurants/new` searches Google Places, prefills the form, and keeps a manual fallback.
- `_app/restaurants/$restaurantId` shows private notes, the dish list, star ratings, tag filters, and edit/delete flows. Deletes use two-step confirmation.
- Dishes use a five-star picker; clicking the selected star clears the rating.
- Keep personal notes off the public page unless the product decision changes.
