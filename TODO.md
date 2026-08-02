# Project TODOs

## Legal & Compliance

- [ ] Generate Terms + Privacy Policy (TermsFeed free generators now; Termageddon auto-updating service before launch)
- [ ] Include a **Cookies** subsection in the Privacy Policy (session/auth cookies only — no consent banner needed until tracking/analytics cookies are added)
- [ ] Create `/terms` and `/privacy` pages in the SPA (or host docs externally) and wire the placeholder links in `LoginForm`/`SignupForm` (currently `href="#"`)

## Tooling

- [ ] Install frontend test tooling (Vitest unit + React Testing Library integration + Playwright e2e) — `spa/tests/` directory is reserved in the architecture guide

## New Project Setup

- [ ] Replace `APP_NAME` / `VITE_APP_NAME` (branding is env-driven: mail subject, mail templates, SPA auth pages, browser tab title)
- [ ] Configure Resend domain + `MAIL_FROM_ADDRESS`; add `AWS_URL` manually in the Cloud dashboard if using Laravel Cloud Object Storage
- [ ] Set up Google OAuth credentials (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`) and authorized redirect URIs
