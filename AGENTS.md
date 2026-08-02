<laravel-boost-guidelines>
=== foundation rules ===

# Laravel Boost Guidelines

The Laravel Boost guidelines are specifically curated by Laravel maintainers for this application. These guidelines should be followed closely to ensure the best experience when building Laravel applications.

## Foundational Context

This application is a Laravel application and its main Laravel ecosystems package & versions are below. You are an expert with them all. Ensure you abide by these specific packages & versions.

- php - 8.5
- laravel/framework (LARAVEL) - v13
- laravel/prompts (PROMPTS) - v0
- laravel/sanctum (SANCTUM) - v4
- laravel/socialite (SOCIALITE) - v5
- laravel/boost (BOOST) - v2
- laravel/mcp (MCP) - v0
- laravel/pail (PAIL) - v1
- laravel/pint (PINT) - v1
- laravel/sail (SAIL) - v1
- pestphp/pest (PEST) - v4
- phpunit/phpunit (PHPUNIT) - v12

## Skills Activation

This project has domain-specific skills available in `**/skills/**`. You MUST activate the relevant skill whenever you work in that domain—don't wait until you're stuck.

## Conventions

- You must follow all existing code conventions used in this application. When creating or editing a file, check sibling files for the correct structure, approach, and naming.
- Use descriptive names for variables and methods. For example, `isRegisteredForDiscounts`, not `discount()`.
- Check for existing components to reuse before writing a new one.

## Verification Scripts

- Do not create verification scripts or tinker when tests cover that functionality and prove they work. Unit and feature tests are more important.

## Application Structure & Architecture

- Stick to existing directory structure; don't create new base folders without approval.
- Do not change the application's dependencies without approval.

## Frontend Bundling

- If the user doesn't see a frontend change reflected in the UI, it could mean they need to run `npm run build`, `npm run dev`, or `composer run dev`. Ask them.

## Documentation Files

- You must only create documentation files if explicitly requested by the user.

## Replies

- Be concise in your explanations - focus on what's important rather than explaining obvious details.

=== boost rules ===

# Laravel Boost

## Tools

- Laravel Boost is an MCP server with tools designed specifically for this application. Prefer Boost tools over manual alternatives like shell commands or file reads.
- Use `database-query` to run read-only queries against the database instead of writing raw SQL in tinker.
- Use `database-schema` to inspect table structure before writing migrations or models.
- Use `get-absolute-url` to resolve the correct scheme, domain, and port for project URLs. Always use this before sharing a URL with the user.
- Use `browser-logs` to read browser logs, errors, and exceptions. Only recent logs are useful, ignore old entries.

## Searching Documentation (IMPORTANT)

- Always use `search-docs` before making code changes. Do not skip this step. It returns version-specific docs based on installed packages automatically.
- Pass a `packages` array to scope results when you know which packages are relevant.
- Use multiple broad, topic-based queries: `['rate limiting', 'routing rate limiting', 'routing']`. Expect the most relevant results first.
- Do not add package names to queries because package info is already shared. Use `test resource table`, not `filament 4 test resource table`.

### Search Syntax

1. Use words for auto-stemmed AND logic: `rate limit` matches both "rate" AND "limit".
2. Use `"quoted phrases"` for exact position matching: `"infinite scroll"` requires adjacent words in order.
3. Combine words and phrases for mixed queries: `middleware "rate limit"`.
4. Use multiple queries for OR logic: `queries=["authentication", "middleware"]`.

## Artisan

- Run Artisan commands directly via the command line (e.g., `php artisan route:list`). Use `php artisan list` to discover available commands and `php artisan [command] --help` to check parameters.
- Inspect routes with `php artisan route:list`. Filter with: `--method=GET`, `--name=users`, `--path=api`, `--except-vendor`, `--only-vendor`.
- Read configuration values using dot notation: `php artisan config:show app.name`, `php artisan config:show database.default`. Or read config files directly from the `config/` directory.

## Tinker

- Execute PHP in app context for debugging and testing code. Do not create models without user approval, prefer tests with factories instead. Prefer existing Artisan commands over custom tinker code.
- Always use single quotes to prevent shell expansion: `php artisan tinker --execute 'Your::code();'`
  - Double quotes for PHP strings inside: `php artisan tinker --execute 'User::where("active", true)->count();'`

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

=== tests rules ===

# Test Enforcement

- Every change must be programmatically tested. Write a new test or update an existing test, then run the affected tests to make sure they pass.
- Run the minimum number of tests needed to ensure code quality and speed. Use `php artisan test --compact` with a specific filename or filter.

=== laravel/core rules ===

# Do Things the Laravel Way

- Use `php artisan make:` commands to create new files (i.e. migrations, controllers, models, etc.). You can list available Artisan commands using `php artisan list` and check their parameters with `php artisan [command] --help`.
- If you're creating a generic PHP class, use `php artisan make:class`.
- Pass `--no-interaction` to all Artisan commands to ensure they work without user input. You should also pass the correct `--options` to ensure correct behavior.

### Model Creation

- When creating new models, create useful factories and seeders for them too. Ask the user if they need any other things, using `php artisan make:model --help` to check the available options.

## APIs & Eloquent Resources

- For APIs, default to using Eloquent API Resources and API versioning unless existing API routes do not, then you should follow existing application convention.

## URL Generation

- When generating links to other pages, prefer named routes and the `route()` function.

## Testing

- When creating models for tests, use the factories for the models. Check if the factory has custom states that can be used before manually setting up the model.
- Faker: Use methods such as `$this->faker->word()` or `fake()->randomDigit()`. Follow existing conventions whether to use `$this->faker` or `fake()`.
- When creating tests, make use of `php artisan make:test [options] {name}` to create a feature test, and pass `--unit` to create a unit test. Most tests should be feature tests.

## Vite Error

- If you receive an "Illuminate\Foundation\ViteException: Unable to locate file in Vite manifest" error, you can run `npm run build` or ask the user to run `npm run dev` or `composer run dev`.

=== pint/core rules ===

# Laravel Pint Code Formatter

- If you have modified any PHP files, you must run `vendor/bin/pint --dirty --format agent` before finalizing changes to ensure your code matches the project's expected style.
- Do not run `vendor/bin/pint --test --format agent`, simply run `vendor/bin/pint --format agent` to fix any formatting issues.

=== pest/core rules ===

## Pest

- This project uses Pest for testing. Create tests: `php artisan make:test --pest {name}`.
- The `{name}` argument should not include the test suite directory. Use `php artisan make:test --pest SomeFeatureTest` instead of `php artisan make:test --pest Feature/SomeFeatureTest`.
- Run tests: `php artisan test --compact` or filter: `php artisan test --compact --filter=testName`.
- Do NOT delete tests without approval.

</laravel-boost-guidelines>

# Project Guidelines

Sections in this area are hand-maintained project rules. Do NOT move them inside the `<laravel-boost-guidelines>` block above — `boost:update` (auto-run on every composer install/update) regenerates that whole block from templates and wipes anything inside it that isn't a template or a `.ai/guidelines/` file.

## How to Add Rules to This File (boost-safe)

**Golden rule: never edit anything between `<laravel-boost-guidelines>` and `</laravel-boost-guidelines>` (lines 1–164).** That block is a generated artifact — `boost:update` runs automatically after every `composer install`/`composer require` (see `composer.json` post-install scripts) and replaces the entire block with content composed from Boost's templates (`vendor/laravel/boost/.ai/*.blade.php`) plus user files in `.ai/guidelines/`. Any hand-written content inside the block is silently lost.

Two safe ways to add persistent project rules:

1. **Add a new `## Section` in this `# Project Guidelines` area (or after it, e.g. alongside `# Frontend (SPA) Guidelines`).** Anything outside the `<laravel-boost-guidelines>` block is never touched by Boost — this is the simplest approach and what all app-specific sections here use.
2. **Managed custom guidelines: create a markdown file under `.ai/guidelines/`** (e.g. `.ai/guidelines/deployment.md`). Boost merges these into the regenerated block as `=== <name> rules ===` sections on every update, so they persist like the built-in sections. Use this when the rules should ride along inside the managed flow (e.g. to override/extend a built-in guideline, place a file at `.ai/guidelines/<guideline-key>.md`).

Workflow when adding rules:

1. Write the new section **outside** the `<laravel-boost-guidelines>` block (or into `.ai/guidelines/`).
2. Verify it survives a regeneration: `vendor/bin/sail artisan boost:update --ansi`, then `grep "<your section>" AGENTS.md` — it must still be present.
3. `boost:update` also rewrites AGENTS.md on its own during `composer install/update`, so the check above simulates the next real trigger.

Never hand-edit the Boost templates or the generated block to "fix" removed content — that fix is undone on the next update; move the content out of the block instead.

## Sail (Dev Environment)

- The Laravel backend dev environment is **Sail-based (Docker)** — always use Sail for backend commands, never plain `php artisan`, `composer`, or `phpunit` on the host (host PHP lacks required extensions, e.g. the MySQL PDO driver).
- Composer commands must run via Sail: `vendor/bin/sail composer <command>` (e.g. `vendor/bin/sail composer require <package>`).
- Artisan commands and tests run via Sail: `vendor/bin/sail artisan <command>`, `vendor/bin/sail test` (e.g. `vendor/bin/sail test --compact --filter=SettingsTest`).
- Manage the environment with `vendor/bin/sail up -d` / `vendor/bin/sail down`; view container logs with `vendor/bin/sail logs <service>`.

## Project TODOs

- `TODO.md` at the repo root is the single source of truth for outstanding project tasks (legal/compliance, tooling, etc.). Keep it up to date: check it when starting work, add new tasks as they surface, and tick items off when completed. Do not track todos as code comments.

## Committing & Pushing (AGENTS.md Sync)

- **Before every commit + push, check whether the work introduced important information** that agents should know later: new architecture, conventions, flows, routes, storage/deploy details, terminology rules, gotchas, or planned-but-not-implemented features.
- If such details are missing from AGENTS.md (or `TODO.md` for new tasks), **add them first** — write the section outside the `<laravel-boost-guidelines>` block (see "How to Add Rules to This File" above) — then commit and push. Include the AGENTS.md/TODO.md update in the same commit (or a separate one right before it).
- Verify new sections survive regeneration: `vendor/bin/sail artisan boost:update --ansi`, then `grep "<your section>" AGENTS.md` — it must still be present.
- When in doubt, document the change; an AGENTS.md entry that turns out to be unnecessary is far cheaper than an agent re-discovering a convention from scratch.

## Backend (Laravel) Architecture — Repository Pattern

The backend uses a Controller → Form Request → Service → Repository → Model layering. Follow it for all new code; for deeper architectural guidance activate the `laravel-best-practices` skill (`.agents/skills/laravel-best-practices/SKILL.md`).

- **Controllers** (`app/Http/Controllers/`) are thin: parse input, delegate to a Service, return responses. No Eloquent, no query builder, no business logic.
- **Form Requests** (`app/Http/Requests/`) own all validation rules and authorization. Services and repositories never validate.
- **Services** (`app/Services/`) orchestrate business flows (e.g. `GoogleLoginService`, `PasswordResetService`) by composing repositories, models, and mail. Private helpers for cohesive steps.
- **Repositories** (`app/Repositories/`) are the ONLY place Eloquent/query-builder calls live (one per model: `UserRepository`, `AccountRepository`, `UserSocialAccountRepository`, `PasswordResetTokenRepository`). Methods are narrow and idempotent — guard writes (e.g. `markEmailVerified` only when null, `updateName`/`updateAvatar` only when changed) to avoid no-op UPDATEs.
- **Models** stay plain Eloquent: `#[Fillable]`/`#[Cast]` attributes, relationships, factories — no query logic.
- **API responses** use Eloquent API Resources (`app/Http/Resources/`), wrapped in Laravel's `{data: ...}` envelope (except auth routes which return `ApiResponse` directly).
- **Enums** (`app/Enums/`) for fixed status sets; **mailables** (`app/Mail/`) implement `ShouldQueue`.
- **Auth-specific rules**: named rate limiters registered in `AppServiceProvider::boot`; `Auth::attempt`/`Auth::login` live in controllers, never in services.

# Frontend (SPA) Guidelines

The frontend lives in `spa/` — a standalone React SPA (Vite 8 + React 19 + TypeScript 6 + Tailwind 4, Base UI + shadcn/ui style `base-mira`). Architecture follows `react_frontend_architecture_guide.pdf` (feature-first).

## Package Manager (bun ONLY)

- Use **bun** for everything: `bun add`/`bun add -d`, `bun run <script>`, `bunx <cli>`. NEVER use npm/npx/yarn.
- Translations: `npm install` → `bun install`, `npm run X` → `bun run X`, `npx <cli>` → `bunx <cli>`, `node script.js` → `bun script.js`.
- Scripts (in `spa/package.json`): `bun run dev` (Vite dev server, port 5174), `build`, `lint`, `typecheck` (`tsc -b`), `format` (prettier).
- If a UI change isn't visible, the dev server may need a restart (it picks up new route files/plugins).

## shadcn Blocks & Components (UI)

- Add anything from the shadcn registry with: `bunx shadcn@latest add <item> --yes --overwrite` (always non-interactive; `--overwrite` keeps components refreshed against the `base-mira` style). User examples: `login-01`, `login-05`, `signup-05`, `sidebar-08`.
- **After every block install, relocate**: the CLI drops block components in `src/components/` — move them to the feature folder (`src/features/<domain>/components/`) or the shell folder (`src/layouts/sidebar/`). UI primitives stay in `src/components/ui/`. Delete demo files the block brings (e.g. demo `page.tsx`, `nav-projects`).
- The CLI auto-maps registry icon placeholders to lucide-react imports. Then: remove `"use client"` (Next.js artifact), import types with `import type { ComponentProps }`, wire internal links with TanStack Router `Link` (placeholder links stay `<a href="#">`), and run `bun run format`.
- Installed UI primitives (`src/components/ui/`): `button, card, input, label, field, separator, sidebar, sheet, skeleton, tooltip, dropdown-menu, avatar, breadcrumb, collapsible, dialog`. Hooks from the CLI land in `src/hooks/` (components.json alias).
- Existing blocks in use: `login-05` + `signup-05` → `features/auth/components/{LoginForm,SignupForm}.tsx`; `sidebar-08` → `layouts/sidebar/{AppSidebar,NavMain,NavSecondary,NavUser}.tsx` (AppLayout = `SidebarProvider` shell).

## Directory Structure (REQUIRED)

Full structure from `react_frontend_architecture_guide.pdf` (feature-first). Use the exact folder names below; directories marked *(planned)* do not exist yet but are reserved — create them when their tooling is added, do not rename.

```
spa/
├── public/                        # Static assets (favicon, robots.txt, OG images)
├── src/
│   ├── assets/                    # Images, fonts, logos
│   ├── components/                # Global reusable components
│   │   └── ui/                    # shadcn/ui components (Base UI primitives) — shared UI only
│   ├── config/                    # Global app configuration
│   │   ├── env.ts                 # Zod-validated import.meta.env (all VITE_*)
│   │   └── axios.ts               # apiClient: axios instance + interceptors (CSRF, 401/419)
│   ├── features/                  # Domain features (core app logic)
│   │   └── <domain>/              # one folder per feature, e.g. auth/, billing/, dashboard/, settings/
│   │       ├── api/               # raw API calls (axios) — transport only
│   │       ├── components/        # feature-specific UI
│   │       ├── hooks/             # TanStack Query hooks + store hooks
│   │       ├── pages/             # feature-owned pages (mounted by routes)
│   │       ├── schemas/           # Zod schemas  (planned — create with first form)
│   │       ├── store.ts           # TanStack Store client state
│   │       └── types.ts           # feature domain types
│   ├── layouts/                   # Page shell layouts
│   │   ├── AppLayout.tsx          # authenticated app shell (SidebarProvider)
│   │   ├── AuthLayout.tsx         # login/guest shell
│   │   └── sidebar/               # sidebar-08 shell: AppSidebar, NavMain, NavSecondary, NavUser
│   ├── hooks/                     # global hooks (use-mobile.ts from shadcn CLI)
│   ├── lib/                       # Shared helpers/utilities/constants
│   │   ├── errors/                # apiError.ts — normalizeError
│   │   ├── utils.ts               # cn() (clsx + tailwind-merge)
│   │   └── constants.ts           # QUERY_KEYS etc.
│   ├── providers/                 # App-level provider composition
│   │   ├── AppProviders.tsx       # QueryClientProvider + RouterProvider
│   │   └── queryClient.ts         # QueryClient singleton
│   ├── routes/                    # TanStack Router file-based routes (NOT React Router)
│   │   ├── __root.tsx             # root layout + auth bootstrap beforeLoad
│   │   ├── _app.tsx               # pathless protected group (guard lives here)
│   │   ├── _app.<name>.tsx        # protected pages nest under _app
│   │   ├── login.tsx              # guest-only
│   │   └── routeTree.gen.ts       # AUTO-GENERATED by Vite plugin — commit it
│   ├── types/                     # Global TypeScript types
│   │   └── api.ts                 # ApiResponse<T> Laravel envelope
│   ├── App.tsx                    # Thin app root → <AppProviders />
│   ├── index.css                  # Global Tailwind styles
│   └── main.tsx                   # React DOM mounting entry
├── tests/                         # (planned — tooling not installed yet)
│   ├── unit/                      # Vitest unit tests
│   ├── integration/               # React Testing Library integration tests
│   └── e2e/                       # Playwright tests
├── .env.example                   # VITE_* vars (zod-validated in config/env.ts)
├── eslint.config.js
├── prettier.config.js
├── package.json
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── vite.config.ts                 # Vite + React + Tailwind + TanStack Router plugins
├── vitest.config.ts               # (planned)
└── playwright.config.ts           # (planned)
```

- New features MUST go under `src/features/<name>/` following the shape above. Do NOT create top-level `src/pages/`, `src/services/`, etc.
- Shared UI goes in `src/components/ui/` (check for existing components before writing new ones; use `cn()` from `@/lib/utils`).
- When adding a feature folder, mirror the shape of `features/auth/` (the reference feature: api/, components/, hooks/, pages/, store.ts, types.ts).
- `src/routes/routeTree.gen.ts` is auto-generated by the Vite plugin (regenerated on dev/build) and IS committed.

## Stack Conventions

- **TanStack ecosystem for data**: Router (file-based routing in `src/routes/`), Query (server state via the `queryClient` singleton), Store (client state via `createStore` + `useStore` from `@tanstack/react-store`).
- **HTTP transport is axios** (`@/config/axios` `apiClient`): `withCredentials: true`, auto XSRF-TOKEN header, 401 → `setGuest()`, 419 → re-fetch `/sanctum/csrf-cookie` + retry once. Never use raw `fetch`; never create ad-hoc axios instances.
- **Env config**: every `VITE_*` var is validated with zod in `src/config/env.ts` and added to `spa/.env.example`. Never read `import.meta.env` directly elsewhere. API is reached **directly cross-origin** via `VITE_API_URL` (default `http://localhost` — Laravel serves on port 80) — no Vite proxy.
- **Laravel responses** are wrapped: `{ "data": ... }` — type them with `ApiResponse<T>` from `@/types/api`.
- Error handling: normalize via `normalizeError` (`@/lib/errors/apiError`).
- TanStack Router: create routes with `createFileRoute`, guards via `beforeLoad` + `redirect()`; route context holds `queryClient`.

## Auth Flow (CRITICAL)

- Session state: `@/features/auth/store.ts` — `authStore` (TanStack Store: `user`, `status: 'idle' | 'loading' | 'authenticated' | 'guest'`) with actions `setAuthenticated`/`setGuest` and hooks `useUser`/`useAuthStatus`/`useIsAuthenticated`.
- **Bootstrap**: `src/routes/__root.tsx` `beforeLoad` — when `status === 'idle'`: `fetchCsrfCookie()` → `queryClient.ensureQueryData(meQuery)` → `setAuthenticated` (401 → `setGuest`).
- **Protected routes**: everything under the pathless `routes/_app.tsx` group (guard: not authenticated → `redirect('/login')`). New protected pages are nested route files (`_app.<name>.tsx`) — never a separate guard wrapper.
- **Login**: `routes/login.tsx` is guest-only (authenticated → `redirect('/')`). Google sign-in is a full-page link to `VITE_API_URL/auth/google/redirect` (`GoogleSignInButton`); the callback returns to the SPA with a session cookie (host-scoped, works across ports). The callback redirects to the stored `auth.social.intended` — the sanitized referer (must match the `FRONTEND_URL` origin; auth pages `/login|/signup|/forgot-password|/reset-password` or a missing referer → frontend root, so the post-delete re-login lands on the dashboard, not the sign-in page). `?error=denied` / `?error=no_email` are handled + stripped in `LoginPage`. Email/password login: `POST /login` (`LoginRequest`, `guest` + `throttle:5,1`) → `Auth::attempt` → session regenerate → 200 `ApiResponse<User>`; all failures (wrong password / unknown email / Google-only `password = NULL` account) return the same generic 422 `{errors: {email: [...]}}` to prevent enumeration.
- **Google linking**: `GoogleSignInCard` (profile) offers "Link Google account" — hidden while a non-trashed Google connection matches the user's email — → full-page `GET /auth/google/link` (`auth` middleware) sets `auth.social.link_account` + intended `FRONTEND_URL/profile` → the callback runs the link branch and NEVER calls `Auth::login`. Outcomes: session expired mid-OAuth → `?error=session_expired`; Google email ≠ account email → `?error=email_mismatch` (link requires email match — the "linked ⇒ verified" guarantee); `provider_id` already owned by another user → `?error=already_linked`; success → `?linked=1` (create or restore the row + refresh avatar/email + `markEmailVerified`). `GoogleLoginService::linkAccount()` returns `SocialLinkStatus::{Linked, EmailMismatch, LinkedElsewhere}`. Linking never sends mail. SPA: `linked`/`error` search params → ProfilePage banners (strip after capture).
- **Email verification**: `POST /api/email/verification-notification` (`auth:sanctum`, `throttle:email-verification` 3/10min by user) → 204 if already verified else 202 + queues `EmailVerificationEmail`; signed `GET /email/verify/{id}/{hash}` (web route named `verification.verify`, 60-min expiry, `hash_equals` on sha1(email)) → marks verified → redirect `FRONTEND_URL/profile?verified=1` (or `?verification=failed`). Google login/link also verify on email match (`markEmailVerified` — null-only guard). "Verify email"/"Resend verification email" lives in `UpdateEmailCard` when unverified.
- **Profile delete/unlink**: `DELETE /api/profile` (no password required) cascade-soft-deletes account → social accounts → user. `DELETE /api/profile/social-accounts/{id}`: 404 if not owned; 422 if it's the last login method of a passwordless user ("Add a password or another sign-in method…"). Unlink is a soft delete — signing in with the same Google account restores the row (same user, never a duplicate). After account deletion, a Google sign-in finds the trashed social row → `GoogleLoginService::purgeDeletedUser` force-deletes social → account → user (FK order; `users.email` is UNIQUE so trashed rows block recreation) and signs the user in via a fresh account + `WelcomeEmail`.
- **Logout**: `useLogout` mutation → `POST /logout` (Laravel web route, CORS-enabled) → `setGuest()` + navigate `/login`.
- **Session expiry**: axios 401 interceptor flips the store; `SessionRedirector` (in `AppLayout`) navigates to `/login`. Guards are synchronous reads of the store — never async checks in `beforeLoad`.
- **Password recovery (reset LINK, industry standard per OWASP — not OTP)**: `POST /forgot-password` (`SendPasswordResetLinkRequest`, `guest` + `throttle:send-reset-link` 3/10min by email) → always 202 `{data: {expires_in: 3600}}` (no `exists` rule — anti-enumeration); `POST /reset-password` (`ResetPasswordRequest`, `guest` + `throttle:reset-password` 5/hour by email) → 422 `{errors: {token: [...]}}` "This reset link is invalid or has expired." on any failure, 200 + auto-login on success. `PasswordResetService`: 64-char `Str::random` token, **SHA-256 at rest**, 60-min expiry, single-use (row deleted only on valid presentation — wrong guesses don't kill the link), new send replaces the old row; token linked to email (not user id) so the reset request stores a row even for unknown emails (uniform timing). Email = `ResetPasswordEmail` (ShouldQueue, markdown `mail/reset-password`, button → `FRONTEND_URL/reset-password?token=…`). Table `password_reset_tokens` has a **UUID `id` primary key** (app convention), unique `email`, `token`, `expires_at`, timestamps. Frontend: `routes/forgot-password.tsx` (email step → "Check your inbox" + resend) and `routes/reset-password.tsx` (reads `?token=` via `validateSearch` zod; email is prefilled from `sessionStorage` key `password_reset_email` set by `useSendPasswordResetLink` — when absent (new tab/device), an email field is shown instead; only a missing `?token=` shows the "Invalid reset link" state). Reset uses NIST password rules and auto-logs-in via `useResetPassword`.
- Backend auth routes: `GET /auth/google/redirect`, `GET /auth/google/link` (auth), `GET /auth/google/callback`, `POST /login`, `POST /register`, `POST /forgot-password`, `POST /reset-password`, `GET /api/user` (Sanctum), `POST /logout`, `POST /api/email/verification-notification` (auth:sanctum), `GET /email/verify/{id}/{hash}` (signed web route). Unauthenticated browser hits on protected web routes redirect to `FRONTEND_URL/login` (JSON requests get 401). All POST routes are CSRF-protected and CORS-enabled (`config/cors.php` paths include `login`, `logout`, `register`, `forgot-password`, `reset-password`).

## Frontend Gotchas & Conventions

- **Dark mode is default**: `class="dark"` is hardcoded on `<html>` in `spa/index.html` — no theme toggle yet.
- **TypeScript strictness** (`tsconfig.app.json`): `erasableSyntaxOnly` → no TS enums, no constructor parameter properties (declare fields + assign); `noUnusedLocals`/`noUnusedParameters` → lint will fail on unused imports. `baseUrl` was removed (TS 6 deprecation) — `@/*` paths work relative to tsconfig.
- **ESLint rules that bite**:
  - `react-hooks/set-state-in-effect` → never `setState` inside `useEffect`; use lazy `useState(() => ...)` initializers or `useSyncExternalStore` (see `src/hooks/use-mobile.ts` for the pattern).
  - `react-refresh/only-export-components` is disabled only for `src/components/ui/**` (shadcn exports `buttonVariants` etc.) — keep it on everywhere else.
- **Formatting**: `prettier.config.js` at `spa/` root — double quotes, semicolons, trailing commas, `prettier-plugin-tailwindcss`. Run `bun run format` after adding/editing files.
- **Routing**: new route files → `createFileRoute` in `src/routes/`; the Vite plugin regenerates `src/routes/routeTree.gen.ts` on dev/build (never hand-edit it; restart dev server after adding routes). Router creation lives ONLY in `src/router.tsx` — never put non-route files in `src/routes/`.
- **Nav links**: use TanStack Router `Link` (`to` prop) inside `render={<Link ... />}` for Base UI components; placeholder/not-yet-wired links use `to: "#"` rendered as plain `<a href="#">` (typed routes reject unknown `to` values — cast `item.to as "/"` when the value is dynamic). `Link` does NOT accept a function-child `className` (that's React Router) — for active styling use `useLocation().pathname` or `activeProps` (see `SettingsNav`).
- **Auth forms**: signup is fully functional (validated client-side with zod + server-side; see below); login is fully functional via email/password (`LoginForm` with live zod validation + generic 422 banner) or Google OAuth.
- **Password policy (NIST)**: min 8 / max 255 chars, no composition rules, applied identically in `spa/src/features/auth/schemas/passwordPolicy.ts` (zod — shared by signup/reset schemas) and `app/Http/Requests/Auth/RegisterRequest.php` / `ResetPasswordRequest.php`. Backend adds `Password::uncompromised()` (HIBP breach screening) **in production only** — a password valid in dev can be rejected in prod.
- **Register endpoint**: `POST /register` (web route, CSRF-protected, `guest` + `throttle:6,1`). Returns 201 `ApiResponse<User>`; logs the user in; queues `WelcomeEmail`; name is derived from the email prefix (`john.doe+tag@x.com` → `John Doe`). Duplicate email → 422 with a Google Sign-In hint. Validation failures return 422 JSON (`{message, errors}`) because `shouldRenderJsonWhen` honors `expectsJson()`.
- **Ports**: SPA dev = 5174, Laravel (Sail container) = 80. Cookies are host-scoped (`localhost`), so session cookies work across both ports.

## UI Design Preferences

Apply these choices to all new settings/profile-style cards and status banners (reference implementations: `spa/src/features/profile/components/{UpdateNameCard,UpdateEmailCard,ChangePasswordForm,GoogleSignInCard}.tsx`, `DeleteAccountCard.tsx`).

### Cards (settings forms)

- Structure: `Card > CardHeader (CardTitle + short CardDescription) > CardContent` with a `<form>`.
- **Inputs don't fill the card**: cap text/password inputs at `max-w-sm` (add `className="max-w-sm"`). On `PasswordInput`, the width class goes on the component (it applies `className` to the relative wrapper — the eye icon anchors to the wrapper, so capping the input without the wrapper misplaces the icon).
- **Divider**: `<Separator />` sits between the input/field area and the action row.
- **Buttons**: `size="sm"` + `w-fit` (content-width, never full-width). Do NOT wrap the button in a vertical `Field` — field styles apply `*:w-full` and stretch it. Multiple buttons in a row go in a `flex flex-wrap items-center gap-2` div.
- Button labels follow "Update name" / "Update email" / "Update password" pattern; use "Updating…" while pending.
- Buttons are disabled until: value changed vs current user (when applicable), valid per zod schema, and not pending. Server errors render above the fields via `normalizeError(...).message` in `text-destructive text-sm`.
- Secondary action (e.g. "Verify email" next to "Update email" when unverified): `variant="outline" size="sm" w-fit`, with a muted helper line (e.g. "Check your inbox for the verification link.") below the action row after success.
- Reference patterns: `values`/`submitted` state + `schema.safeParse`, submit-only validation errors (`submitted && !validation.success`), `onSuccess` wrapped in a closure (`onSuccess: () => setSubmitted(true)` — the mutation passes its resolved data to `onSuccess`, don't pass `setState` directly).

### Banners (inline status messages)

- Success: `border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400` — green, not the default foreground/background pair.
- Failure: `border-destructive/40 bg-destructive/5 text-destructive` (red).
- Both: `rounded-md border p-3 text-sm`, leading icon (`size-4 shrink-0`), text in a `<span>`, and a dismissible X button (`ml-auto shrink-0 p-0.5` `XIcon` `size-4`, `aria-label="Dismiss"`).
- Banner state (e.g. from URL search params like `?verified=1`) must be captured once in a **lazy `useState` initializer** (`useState(() => ...)`), not derived live from `useSearch` — a param-stripping `navigate()` in the same effect removes the param before first paint and the banner never shows. Dismissing is a `setState` (allowed in event handlers; still never inside `useEffect`).

### Destructive actions & OAuth links

- Delete account uses the Base UI `dialog.tsx` (`bunx shadcn@latest add dialog`): the card shows a destructive-styled caution banner + "Delete account" button that opens a dialog requiring the exact phrase `Delete my account` (`DELETE_CONFIRMATION_PHRASE`) — phrase displayed as a code chip with a copy button, the input has NO placeholder, footer = Cancel + destructive "Delete my account" (disabled until the phrase matches).
- Full-page OAuth links (Google sign-in/link) are plain `<a>` elements styled with `buttonVariants` (see `GoogleSignInButton`, `GoogleSignInCard`) — never axios; full-page navigation is required for the OAuth dance.

## App Shell (Layout & Sidebar)

- `AppLayout` (`SidebarProvider`): **no breadcrumbs, no sidebar collapse trigger** — just an empty `h-16` header with `border-b` (keeps spacing), then content `p-4 pt-4`. Don't re-add breadcrumbs/triggers without approval.
- Sidebar header (`AppSidebar`): dynamic **account** branding — `account.logo` image (`size-8 rounded-lg object-cover`) or initials fallback square (`bg-sidebar-primary`, via shared `initials()` from `@/lib/utils`); name = `account?.name ?? user?.name`. No hardcoded branding.
- `initials(name)` lives in `src/lib/utils.ts` (shared by `AppSidebar` and `NavUser` — don't duplicate it).
- Nav items: Dashboard `/dashboard`, Settings `/settings`. No "Platform" group label. The `/` index route redirects to `/dashboard`.
- Simple/placeholder pages (Dashboard, Billing) follow a common pattern: heading (`font-heading text-xl font-medium`) + muted one-line description + dashed empty-state box (`rounded-xl border-dashed min-h-60`, "coming soon"/"No items yet").

## Settings (Account) Feature

**Terminology: use the word "account", never a domain-specific synonym (e.g. "restaurant", "company"), in settings/account code and UI copy** (labels, error messages, alt text). `Account` is the tenant entity until product requirements say otherwise.

### Backend

- Route: `PUT /api/settings` (`auth:sanctum`) → `SettingsController::update` → `SettingsService::updateSettings(Account, ?name, ?logo)` (name-only and logo-only updates supported). Returns `UserResource` with `account` + `socialAccounts` loaded.
- `app/Http/Requests/Settings/UpdateSettingsRequest.php`: `name` `sometimes|required|string|max:255`; `logo` `sometimes|required|image|mimes:jpeg,png,webp|max:2048`.
- `AccountRepository::updateName`/`updateLogo` — idempotent, guard no-op writes. `AccountResource::logo` returns an **absolute URL** via `AppStorageService::url()` (was the raw path).
- Storage (`app/Services/AppStorageService.php`): `disk()` returns `'s3'` when `config('filesystems.default') === 's3'`, else `'public'`; `url()` → public URL or null. Dev = local `public` disk (`sail artisan storage:link` done); prod = Laravel Cloud Object Storage (R2) — Cloud injects `FILESYSTEM_DISK=s3` + `AWS_*` automatically, but **`AWS_URL` must be added manually in the Cloud dashboard** or `url()` can't build absolute URLs.
- Logo files: `logos/logo_{nanoid}.{ext}` (Hidehalo\Nanoid\Client, same as `acct_` account ids); previous logo deleted on replace. `league/flysystem-aws-s3-v3` installed.
- Tests: `tests/Feature/SettingsTest.php` (6 tests, `Storage::fake('public')`).

### Frontend (`spa/src/features/settings/`)

- Routes: `_app.settings.tsx` = layout route → `SettingsLayout` (page-level sub-nav `SettingsNav` + `<Outlet />`); `_app.settings.index.tsx` → Account section (`SettingsPage`); `_app.settings.billing.tsx` → Billing placeholder (`BillingPage`). The sidebar keeps ONE "Settings" item (`/settings`) — section switching happens inside the page.
- `SettingsNav`: horizontal pill nav — `flex gap-1`, NO `overflow-x-auto` scroller, NO `border-b` underline; active = `bg-muted text-foreground font-medium`. Active state via `useLocation().pathname === item.to` — TanStack Router `Link` does NOT support function-child `className` (that's React Router); use `useLocation()` or `activeProps` (see also Frontend Gotchas).
- `AccountProfileForm` (Account section): **borderless** — page header ("Account" heading + muted description) then the form, no `Card` wrapper. Name label is just "Name" (id `account-name`, `max-w-sm`); logo row = 64px preview (dashed `ImageIcon` placeholder when empty) + outline "Upload image" button + hidden native file input (`account-logo`) + helper "PNG, JPEG or WebP. Max 2MB."; footer = `Separator` + left-aligned `size="lg"` "Save"/"Saving…" button, disabled until valid + changed.
- Schema `accountProfileSchema`/`AccountProfileFormValues` (`schemas/settingsSchemas.ts`): name 1–255; logo `instanceof(File)` + jpeg/png/webp + ≤ `LOGO_MAX_SIZE` (2MB), optional.
- `useUpdateSettings` (`hooks/useSettings.ts`): `PUT /api/settings` with FormData (only changed fields). `onSuccess` calls `setAuthenticated(user)` + `setQueryData(QUERY_KEYS.me, user)` — that's what keeps the sidebar header in sync instantly after save.

# Email & Queue (Resend)

- **Mailer**: `MAIL_MAILER=resend` (`.env`), driver via `resend/resend-php` SDK + framework's built-in `ResendTransport`. `config/services.php` `resend.key` ← `RESEND_API_KEY`.
- **Sender**: `MAIL_FROM_ADDRESS=contact@mohamedabdulla.com` (domain `mohamedabdulla.com` verified in the Resend dashboard).
- **Queued mail**: mailables implement `ShouldQueue` (e.g. `app/Mail/WelcomeEmail`) — `Mail::to(...)->send()` auto-queues to redis. A dedicated **`queue` service** in `compose.yaml` runs `php artisan queue:work --sleep=1 --tries=3` — `sail up -d` starts it, `sail logs queue` for output. **Restart it after `.env`/config changes** (`sail restart queue`): workers load config at startup.
- **Tests**: phpunit.xml keeps `MAIL_MAILER=array`; use `Mail::fake()` + `Mail::assertQueued`/`assertNotQueued` (see `tests/Feature/Mail/WelcomeEmailTest.php`, `GoogleAuthTest`).
- **Welcome email**: sent only on first-time user creation in `GoogleLoginService::findOrCreateUser` and `RegisterController::store` (not on returning logins); markdown template in `resources/views/mail/welcome.blade.php`.

