# Oon

A private food journal for the restaurants and dishes you have tried. Start instantly without an account, then optionally add a private username and recovery email so you can open the journal on another device. Share a read-only link with anyone.

## Status

The **access layer is complete**:

- anonymous journal creation
- private username + recovery email
- session-based unlock and lock
- five-attempt limit with email recovery
- read-only public share links
- access and sharing settings

The **data layer is next**: lists, restaurants, dishes, images, search, and the real public share page. The current public page is a placeholder.

## Stack

| Layer | Tech |
| --- | --- |
| Backend | PHP 8.5, Laravel 13, session auth, Pest |
| Frontend | React 19, Vite 8, TypeScript 6, Tailwind 4, TanStack Router/Query/Store, Base UI + shadcn-style components |
| Data | MySQL 8.4, Redis |
| Dev | Laravel Sail (Docker), Bun 1.4 |
| Mail | Resend for live recovery mail; queued; log fallback for offline work |

There is no password login, OAuth, PIN, account model, or billing. One `users` row is the owner and the journal workspace. Lists and restaurants will attach to `user_id`.

## Local development

### 1. Backend

```bash
cp .env.example .env
vendor/bin/sail up -d
vendor/bin/sail artisan key:generate
vendor/bin/sail artisan migrate
```

Laravel runs at **http://localhost**. MySQL and Redis run in Sail. The queue worker is part of the Compose stack.

Recovery mail is queued. For live delivery, configure Resend and a verified sender:

```dotenv
MAIL_MAILER=resend
MAIL_FROM_ADDRESS="verified@yourdomain.com"
RESEND_API_KEY=
```

Then restart the queue worker (`vendor/bin/sail restart queue`) so it picks up the new mail config.

For offline work, set `MAIL_MAILER=log` and read the recovery link from:

```text
storage/logs/laravel.log
```

### 2. Frontend

The SPA is a separate Vite app. Run it on the host with Bun, not through Sail.

```bash
cd spa
cp .env.example .env
bun install
bun run dev
```

The SPA runs at **http://localhost:5174**.

All route rate limits and the five-attempt unlock gate are bypassed while `APP_ENV=local` so you can test freely. They remain enforced in tests and production.

## Access flow

1. **First visit** — `Start a new journal`. No username, email, or password prompt.
2. **Save access** in Settings — choose a private username and recovery email.
3. **New device** — enter the private username only.
4. **Five failed attempts** — username entry is blocked; recover via the recovery email.
5. **Recovery link** — confirm on the page, then go straight to your journal. Username and recovery email changes live in Settings.
6. **Share** — create a random read-only link from Settings. It never contains the username or email.

The username is treated like a password:

- stored with Laravel's `encrypted` cast for owner display
- indexed by `username_lookup`, a deterministic HMAC-SHA256 blind index
- never returned by boot, public, or log output
- `APP_KEY` must stay stable

## API overview

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/session` | Welcome or ready state |
| `POST` | `/api/workspaces` | Start an anonymous journal |
| `POST` | `/api/lock` | Lock the journal |
| `POST` | `/api/unlock` | Unlock with a private username |
| `POST` | `/api/recovery` | Request a recovery email |
| `POST` | `/api/recovery/verify` | Verify a recovery token |
| `GET/PUT` | `/api/security` | Read/update username + recovery email |
| `GET` | `/api/security/username` | Reveal the username to the owner |
| `GET` | `/api/security/username-suggestion` | Get a suggested username |
| `POST` | `/api/security/share` | Enable, disable, or rotate the share link |
| `GET` | `/api/public/workspaces/{slug}` | Public read-only payload (placeholder) |

All access routes use the `web` middleware and the `auth` guard. The SPA sends the session cookie and CSRF token through the shared axios client.

## Testing

Backend:

```bash
vendor/bin/sail test --compact
```

Frontend:

```bash
cd spa
bun run typecheck
bun run lint
bun run build
```

Format PHP changes with:

```bash
vendor/bin/sail bin pint --dirty --format agent
```

## Project structure

```text
app/Http/Controllers/Access/     session, unlock, recovery, security
app/Services/Access/             username, security, recovery, sharing, throttle
app/Repositories/UserRepository  the only user query layer
spa/src/features/access/         access store, queries, pages, settings cards
spa/src/routes/                  welcome, unlock, recovery, settings, public share
tests/Feature/Access/            access feature tests
```

## AI guidance

- `AGENTS.md` contains the generated Boost guidelines and the hand-maintained project rules.
- `.ai/rules/` contains path-scoped conventions for backend, HTTP, data, tests, and frontend.
- Boost, shadcn, and TanStack MCP servers are configured in `opencode.json`.
- Read the relevant `.ai/rules` files before changing a path. Keep new durable conventions there and in `AGENTS.md`.

## Next

Plan the data layer before adding tables. The expected next entities are:

- lists (multiple journals/collections per owner)
- restaurants
- dishes
- tags, ratings, notes, images
- public share content and per-list share links
- Google Places search and image storage
