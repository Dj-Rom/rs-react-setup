# Decision log — Character Catalog (Task 2)

## 2026-12-16 — Task 2 kickoff & Decision 1 presented (Router choice)

- **Did:** Switched to branch `routing_Dj-Rom`, reviewed `docs/TASK.md`, `docs/README.md`, `docs/router.md`, and `package.json`, and outlined the Character Catalog SPA requirements.
- **Options considered:** Decision 1 — Router choice: React Router vs TanStack Router. Criteria: nested layout/`Outlet` API, params and search params handling, data-loading model and type safety, learning/bundle cost, and pairing with later course state/query choices. Reading: `docs/router.md` (_Getting Started_, _API Reference_) and TanStack Router official docs.
- **Decision & justification:** Unresolved (not student's call) — Decision 1 just presented; awaiting student's choice and one-line justification.
- **Concepts explained:** Overview of Task 2 SPA routing requirements (URL-synced pagination, master-detail via `Outlet`, URL search, About, 404, unit tests, Playwright E2E).
- **TODO:** Student to pick React Router or TanStack Router (with one-line reason) and confirm the API (e.g. Rick & Morty API), then decide router mode (if React Router) and URL schema.

## 2026-12-16 — Decision 1: Chose TanStack Router

- **Did:** Recorded the student's router choice and presented Decision 2 (URL schema as the source of truth, plus TanStack Router setup style and API confirmation).
- **Options considered:** React Router vs TanStack Router. Criteria: nested layouts/`Outlet` API, params and search params handling, data-loading model and type safety, learning/bundle cost, and pairing with later course choices. Reading: `docs/router.md` and TanStack Router official docs.
- **Decision & justification:** Student chose TanStack Router — in their words: "because it is validating" (built-in search param validation and type safety). Note: React Router's data-vs-declarative decision is not applicable with TanStack Router.
- **Concepts explained:** How URL schema choices interact with `Outlet`-based master-detail, default `?page=1` presence, back/forward history, and TanStack Router's `validateSearch`.
- **TODO:** Student to decide the URL schema (and whether to use code-based or file-based routes in TanStack Router, plus confirm the public API), install `@tanstack/react-router`, and sketch the route tree before writing components.

## 2026-12-16 — Decision 2: URL schema & Rick & Morty API

- **Did:** Recorded the student's choice of Rick & Morty API and URL schema Option 1 (search params for `page` and `search`, nested path param `$id` for detail view via `Outlet`).
- **Options considered:** URL schema: (1) search params `?page=2&search=rick` + nested detail route `/$id` (or `/characters/$id`) vs (2) path segments `/page/$page` and `/page/$page/$id`. Criteria: shareable/bookmarkable links, browser back/forward behavior, keeping visible state synced with URL and TanStack Router `validateSearch`. Reading: TanStack Router Search Params & Routing Concepts docs.
- **Decision & justification:** Declined by student — chose Option 1 (`?page=...&search=...` + nested `$id` route) and Rick & Morty API without giving a justification yet. Justification still owed.
- **Concepts explained:** How a nested route tree maps Option 1 onto Root Layout (`Outlet`) → Catalog Layout (`Outlet` for master-detail) → Detail (`$id`), About (`/about`), and 404 (`notFoundComponent`).
- **TODO:** Student to provide one-line reason for URL Option 1, choose code-based vs file-based routing in TanStack Router, confirm whether catalog lives at `/characters` (with `/` redirecting to `/characters?page=1`) or directly at `/`, and install `@tanstack/react-router`.

## 2026-12-16 — Decision 2 justification & file-based TanStack Router setup choice

- **Did:** Recorded the student's justifications for URL schema Option 1 and file-based routing in TanStack Router, and outlined the Feature 2 router and nested layout setup steps.
- **Options considered:** TanStack Router route definition style: (1) code-based (`createRootRoute`/`createRoute`) vs (2) file-based (`@tanstack/router-plugin` generating `src/routeTree.gen.ts`), plus organizing page UI under `src/pages/`.
- **Decision & justification:**
  - URL schema (Option 1 — `?page=2&search=rick` + nested `$id` route): Student's reason — "because it is easy."
  - TanStack Router style: Student chose file-based routing — "because it is easy for review" — with page organization under `pages/`.
- **Concepts explained:** Plugin ordering in `vite.config.ts` (`tanstackRouter` before `react()`), ignoring generated `src/routeTree.gen.ts` in `oxlint`/`oxfmt`/coverage, mapping `src/routes/` + `src/pages/` (or `routesDirectory`), and nested `Outlet` layout for Root → Catalog → Detail + About + 404.
- **TODO:** Install `@tanstack/react-router` and `@tanstack/router-plugin`, configure Vite + ignore rules, create the minimal nested route tree (`__root`, `index`, `characters`, `characters.$id`, `about`, 404), and verify with `pnpm dev`, `tsc`, and `pnpm lint`.

## 2026-12-16 — Tooling setup for TanStack Router (file-based)

- **Did:** Installed `@tanstack/react-router` and `@tanstack/router-plugin`, configured `tanstackRouter({ target: 'react', autoCodeSplitting: true })` before `react()` in `vite.config.ts`, and ignored generated `src/routeTree.gen.ts` in `.oxlintrc.json`, `.oxfmtrc.json`, and `vite.config.ts` coverage exclusions.
- **Options considered:** File-based route generation via Vite plugin (`@tanstack/router-plugin`) with ignore rules for generated output vs manual code-based route tree.
- **Decision & justification:** Tooling setup following the student's previously logged choice of file-based TanStack Router.
- **Concepts explained:** Why `@tanstack/router-plugin` runs before `@vitejs/plugin-react` and why generated `routeTree.gen.ts` is excluded from lint/format/coverage checks.
- **TODO:** Student to create the initial route files under `src/routes/` and page components under `src/pages/`, run `pnpm dev` to generate `src/routeTree.gen.ts`, and wire `RouterProvider` in `src/App.tsx`.

## 2026-12-16 — Feature 2 skeleton review (`App.tsx` & `src/routes/`)

- **Did:** Student created `src/App.tsx` (`createRouter`, `Register` module augmentation, `RouterProvider`) and initial file-based routes in `src/routes/` (`__root.tsx`, `index.tsx`, `characters.tsx`, `characters.$id.tsx`, `about.tsx`, `notFound.tsx`), generating `src/routeTree.gen.ts`. Verified `tsc --noEmit` (0 errors) and ran `oxlint` (1 error: empty `src/types/types.ts`).
- **Options considered:** Handling unknown routes in TanStack Router via `notFoundComponent` on `__root.tsx` / `defaultNotFoundComponent` on `createRouter` vs a literal `/notFound` route file.
- **Decision & justification:** Continuing with previously logged file-based TanStack Router decision; review identified layout, nested `<Outlet />`, `/` redirect, and 404 wiring needed to complete Feature 2.
- **Concepts explained:** Why `src/routes/notFound.tsx` matches `/notFound` rather than arbitrary unknown URLs (use `notFoundComponent` instead), why `characters.tsx` needs its own `<Outlet />` for `characters.$id.tsx`, and using `beforeLoad` + `redirect` in `index.tsx`.
- **TODO:** Add shared navigation layout + `notFoundComponent` in `__root.tsx` (remove `src/routes/notFound.tsx`), add `<Outlet />` to `characters.tsx`, add `/` → `/characters?page=1` redirect in `index.tsx`, populate `src/types/types.ts` with Rick & Morty types, and re-check `oxlint`.

## 2026-12-16 — Completed Feature 2 (Root layout, `<Outlet />`, & 404 `notFoundComponent`)

- **Did:** Student added shared navigation (`<Link>` to `/`, `/characters`, `/about`), `<Outlet />`, and `notFoundComponent` in `src/routes/__root.tsx`, and removed the literal `src/routes/notFound.tsx` route. Verified `tsc --noEmit` (0 errors) and `oxlint` (0 errors/warnings in `__root.tsx` and `App.tsx`; only empty `src/types/types.ts` remains as an error).
- **Options considered:** Root-level `notFoundComponent` in `__root.tsx` for catching any unknown URL.
- **Decision & justification:** Implemented root layout + `notFoundComponent` per the logged file-based TanStack Router architecture.
- **Concepts explained:** Handling Rick & Morty API's HTTP 404 on empty search results as an empty list rather than a fatal error, enforcing `?page=1` by default via `validateSearch` + `redirect`, and keeping UI text language consistent.
- **TODO:** Populate `src/types/types.ts` and `src/api/characters.ts` for Rick & Morty API, then build Feature 3 & Feature 5 (`validateSearch`, URL-synced pagination, search resetting page to 1, and `<Outlet />` in `src/routes/characters.tsx`, plus `/` redirect in `src/routes/index.tsx`).
