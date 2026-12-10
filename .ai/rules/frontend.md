# Frontend Rules

- The SPA lives in `spa/` and is run by the user with **Bun**: `bun add`, `bun add -d`, `bun run <script>`, `bunx <cli>`. Never use npm, npx, or yarn for project commands.
- Do not start or kill the Vite dev server unless the user explicitly asks. The user runs `cd spa && bun run dev` separately.
- Keep the feature-first structure under `src/features/<domain>/`. The access feature is `src/features/access/`; UI primitives stay in `src/components/ui/`.
- Use TanStack Router file routes in `src/routes/`. The Vite plugin regenerates `routeTree.gen.ts`; commit it and never hand-edit it. Do not create a second router.
- Access state lives in `src/features/access/store.ts` with `idle`, `loading`, `welcome`, and `ready`. `_app` and the root bootstrap own the guards.
- Server state goes through TanStack Query. Query keys live in `src/lib/constants.ts`. All HTTP goes through `src/config/axios.ts`; do not use raw `fetch` or ad-hoc axios clients.
- A `401` sets the access store to `welcome`; `AccessRedirector` sends the user to `/welcome`. Keep this behavior.
- Use the existing Base UI/shadcn-style primitives and the established card/form patterns:
  - inputs `max-w-sm`
  - buttons `size="sm"` and `w-fit` in settings cards
  - `Separator` before action rows
  - inline banners for success/failure
  - dark mode remains the default
- The private username is masked by default. Reveal only through the authenticated owner endpoint; never render it on `/s/$slug` or in a public API response.
- Do not reintroduce login, signup, password, OAuth, profile, billing, or PIN screens. The access routes are `/welcome`, `/unlock`, `/recover`, `/recover/verify`, `/settings`, and `/s/$slug`.
- Journal routes are `/dashboard` (list, search, filters, stats), `/restaurants/new` (Places search plus manual form), and `/restaurants/$restaurantId` (details, dishes, tags, stars). Keep restaurant and dish notes private; they must not render on `/s/$slug`.
- Run `bun run typecheck`, `bun run lint`, and `bun run build` after frontend changes. Restart Vite only if the user asks or new routes do not appear.
