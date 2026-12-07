# Project TODOs

## Data Layer

- [ ] Plan and add lists, restaurants, and dishes owned by `user_id`
- [ ] Add ratings, favourites, notes, visit/tried dates, and tags
- [ ] Add image upload/storage and a default share cover
- [ ] Add Google Places restaurant search and manual entry
- [ ] Replace the placeholder public share page with real entries
- [ ] Add per-list share links and share enable/disable controls
- [ ] Add search, filters, and stats
- [ ] Decide whether lists use a direct `food_list_id` or a many-to-many restaurant/list relation

## Access Layer Follow-ups

- [ ] Decide whether recovery emails need a separate verification step
- [ ] Tune the five-attempt IP throttle if shared networks become a problem
- [ ] Add a "rotate username" confirmation flow if changing usernames becomes common
- [ ] Add an owner-facing device/session list only if the product needs it
- [ ] Add optional frontend auth/access tests (Vitest + RTL + Playwright) if the SPA grows complex

## Frontend

- [ ] Replace the dashboard placeholder with the real journal
- [ ] Mobile pass on welcome, unlock, recovery, and settings
- [ ] Add a proper empty state and loading skeletons for the data layer
- [ ] Add copy/QR affordances for public share links if useful

## Tooling & Deployment

- [ ] Configure Resend and a verified sender for production recovery email
- [ ] Configure S3/R2 and `storage:link` when image uploads land
- [ ] Back up and keep `APP_KEY` stable (encrypted usernames and sessions depend on it)
- [ ] Add a dependency-watch reminder for Composer and Bun
- [ ] Add Terms/Privacy pages if the app is opened beyond personal use
- [ ] Add a data retention/cleanup policy for abandoned anonymous journals
