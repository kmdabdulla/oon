# Project TODOs

## Data Layer

- [x] Add restaurants and dishes owned by `user_id` (single journal)
- [x] Add dish notes, tags, and 1–5 star ratings
- [x] Add Google Places restaurant search and manual entry
- [x] Replace the placeholder public share page with real entries
- [x] Add journal search, status filters, tag filters, and stats
- [ ] Add image upload/storage and a default share cover
- [ ] Add favourites and visit/tried dates
- [ ] Add per-list share links (workspace share currently covers the whole journal)
- [ ] Add multiple lists/journals and decide on the restaurant/list relation
- [ ] Add pagination or virtualization if journals grow past a few hundred entries

## Access Layer Follow-ups

- [ ] Decide whether recovery emails need a separate verification step
- [ ] Tune the five-attempt IP throttle if shared networks become a problem
- [ ] Add a "rotate username" confirmation flow if changing usernames becomes common
- [ ] Add an owner-facing device/session list only if the product needs it
- [ ] Add optional frontend auth/access tests (Vitest + RTL + Playwright) if the SPA grows complex

## Frontend

- [x] Replace the dashboard placeholder with the real journal
- [x] Add empty states and loading skeletons for the data layer
- [ ] Mobile pass on welcome, unlock, recovery, settings, and journal
- [ ] Add copy/QR affordances for public share links if useful
- [ ] Add frontend journal tests if the SPA grows complex

## Tooling & Deployment

- [ ] Configure Resend and a verified sender for production recovery email
- [ ] Configure S3/R2 and `storage:link` when image uploads land
- [ ] Back up and keep `APP_KEY` stable (encrypted usernames and sessions depend on it)
- [ ] Add a dependency-watch reminder for Composer and Bun
- [ ] Add Terms/Privacy pages if the app is opened beyond personal use
- [ ] Add a data retention/cleanup policy for abandoned anonymous journals
