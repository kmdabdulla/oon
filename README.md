# SaaS Starter Template

A production-grade SaaS starter: Laravel 13 backend + React SPA frontend, pre-built with a complete, tested auth & account stack. Use it as the starting point for new projects via the GitHub **template** button (or `gh repo create <name> --template kmdabdulla/saas-template`).

## What's Included

**Backend (Laravel 13, API + session auth)**
- Email/password signup & login (NIST password policy, `Password::uncompromised()` in production, login throttling)
- Google OAuth sign-in via Socialite with account linking (email-match guarantee), soft-deleted social rows restored on re-login
- Password reset via reset **link** (OWASP pattern — no OTP): 60-min expiry, single-use, SHA-256 at rest, anti-enumeration
- Email verification with signed links; queued `WelcomeEmail` (Resend) sent only on first-time creation
- Profile management: name/avatar, email change, password change, Google link/unlink, account soft-delete
- Settings: account name + logo upload (local `public` disk in dev, Laravel Cloud Object Storage/R2 in prod)
- Architecture: Controller → Form Request → Service → Repository → Model; Eloquent API Resources with `{data: ...}` envelope; UUID ids; repositories guard no-op writes
- Full Pest test suite (auth, settings, mail, OAuth)

**Frontend (React 19 SPA in `spa/`)**
- Vite 8 + TypeScript 6 + Tailwind 4 (Base UI + shadcn-style `base-mira` components)
- TanStack Router (file-based, route guards, auth bootstrap), TanStack Query, TanStack Store
- Axios client with CSRF handling, 401/419 interception; auth store with session bootstrap
- Feature-first structure (`src/features/<domain>/`); dark-mode default
- Pages: login, signup, forgot/reset password, dashboard, profile, settings (Account + Billing sections)

## Stack

| Layer | Tech |
| --- | --- |
| Backend | PHP 8.5, Laravel 13, Sanctum, Socialite, Pest |
| Frontend | React 19, Vite 8, TypeScript, Tailwind 4, TanStack (Router/Query/Store), axios |
| Queue/Mail | Redis + queue worker, Resend |
| Storage | Local `public` disk (dev) / S3-compatible (prod, e.g. R2) |
| Dev env | Laravel Sail (Docker), bun |

## Setup (dev)

1. `git clone <your new repo>` / create from template
2. `cp .env.example .env` and fill in: `APP_KEY` (via `sail artisan key:generate`), `APP_NAME`, `FRONTEND_URL`, `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, `RESEND_API_KEY`
3. `vendor/bin/sail up -d` then `vendor/bin/sail artisan migrate --seed`
4. `cp spa/.env.example spa/.env` — set `VITE_APP_NAME` (branding in SPA auth pages + tab title)
5. `cd spa && bun install && bun run dev` (port 5174; Laravel serves on port 80)
6. `sail artisan storage:link` (dev logo uploads)
7. Tests: `sail test` · SPA checks: `bun run lint`, `bun run typecheck`, `bun run build`

## New-Project Checklist

1. Rename the repo; set `APP_NAME` and `VITE_APP_NAME` (drives mail subject/templates, SPA auth copy, tab title)
2. Verify Resend domain + `MAIL_FROM_ADDRESS`; in Laravel Cloud add `AWS_URL` manually for absolute asset URLs
3. Register Google OAuth credentials + authorized redirect URIs
4. Wire the Terms/Privacy links in `LoginForm`/`SignupForm` (currently `href="#"`) — see `TODO.md`
5. Swap the generic logo/icon placeholders (`SparklesIcon`) for real branding

## Maintenance Notes

- **Templates intentionally diverge**: new projects are snapshots — do NOT try to sync upstream. Backport shared improvements (auth/settings flows) manually when worthwhile.
- Keep dependencies fresh by periodically running `composer update` and `bun update` in the template itself.
- Architecture & conventions live in `AGENTS.md` (agent-readable). Keep it in sync when changing patterns.
