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

## 2026-12-17 — Review of types, API layer, and initial Features 3–4 routes

- **Did:** Reviewed student's new `src/types/types.ts`, `src/api/characters.ts`, `src/routes/index.tsx`, `src/routes/characters.tsx`, and `src/routes/characters.$id.tsx`, and ran `tsc --noEmit` and `pnpm lint`.
- **Options considered:** Continuing implementation of the previously logged TanStack Router file-based + URL Option 1 architecture.
- **Decision & justification:** No new architectural decision in this step (implementing logged Decisions 1 & 2).
- **Concepts explained:** Why `<Link to="/characters">` requires `search={{ page: 1 }}` once `validateSearch` marks `page: number` as required; guarding pagination against `info.pages === 0`; adding `pendingComponent`/`errorComponent`, URL-synced search resetting `page: 1`, full master-detail card with Close link preserving search params, invalid `id` handling, and real About page content.
- **TODO:** Fix the TypeScript error in `src/routes/__root.tsx:13`, finish Features 3–7 (`characters.tsx`, `characters.$id.tsx`, `about.tsx`, language consistency in `__root.tsx`, and plain CSS layout), then move to Decision 3 (unit testing strategy).

## 2026-12-17 — Added `Loader`, `pendingComponent`/`errorComponent`, and fixed root link TS error

- **Did:** Student created `src/components/Loader.tsx`, wired `pendingComponent: Loader` and `errorComponent: ErrorComponent` + `info.pages > 1` guard in `src/routes/characters.tsx`, and fixed `<Link to="/characters" search={{ page: 1 }}>` in `src/routes/__root.tsx`. Verified `tsc --noEmit` (0 errors) and `pnpm lint` (0 errors, 2 warnings in `about.tsx`).
- **Options considered:** Per-route `pendingComponent` vs router-wide `defaultPendingComponent` in `createRouter`.
- **Decision & justification:** Implementing logged routing design; student also explained `loaderDeps` in their own words (tells the router which search parameters the request depends on).
- **Concepts explained:** Difference between `loader` (data-fetching function) and `pendingComponent` (loading UI component) in TanStack Router, why `src/routes/__root.tsx` should not set `loader: Loader`, and adding `role="status"` to `Loader` for accessibility and testing.
- **TODO:** Remove `loader: Loader` from `src/routes/__root.tsx`, add `role="status"` to `Loader.tsx`, wire `pendingComponent`/`errorComponent` + full detail card & close link in `src/routes/characters.$id.tsx`, and implement Feature 5 (URL-synced search in `src/routes/characters.tsx`).

## 2026-12-17 — Feature 4 (Master-detail) check

- **Did:** Reviewed `src/routes/__root.tsx`, `src/components/Loader.tsx`, `src/routes/characters.tsx`, and `src/routes/characters.$id.tsx`; ran `tsc --noEmit` (0 errors) and `pnpm lint` (1 error: `jsx-a11y/prefer-tag-over-role` on `src/components/Loader.tsx:2`, 2 warnings on `about.tsx`).
- **Options considered:** Completing Feature 4 master-detail requirements (detail fields, Close `<Link>` preserving parent search params, side-by-side CSS layout, invalid `$id` guard) within the logged nested `<Outlet />` architecture.
- **Decision & justification:** Continuing logged Decisions 1 & 2; no new architectural decision required.
- **Concepts explained:** Using semantic `<output>` instead of `<div role="status">` (implicit `status` role + satisfies `oxlint`), why child route `characters.$id.tsx` inherits parent search params via `Route.useSearch()` for the Close link, guarding `Number(params.id)` against `NaN`/non-positive values, and `trim() || undefined` in `validateSearch`.
- **TODO:** Replace `<div role="status">` with `<output>` in `Loader.tsx`, add character detail fields + Close `<Link>` + invalid `id` check in `characters.$id.tsx`, add side-by-side CSS layout for list + `<Outlet />`, fix `trim() || undefined` in `characters.tsx`, then implement Feature 5 (URL search) and Feature 6 (About).

## 2026-12-17 — Full feature check (Features 1–9) after styling, `Thumb`, and detail card

- **Did:** Reviewed all source files (`__root.tsx`, `characters.tsx`, `characters.$id.tsx`, `about.tsx`, `Loader.tsx`, `Thumb.tsx`, CSS modules) against `docs/TASK.md` Features 1–9; ran `tsc --noEmit` (0 errors), `pnpm build` (passed), and `pnpm lint` (1 error: redundant `role="status"` on `<output>` in `Loader.tsx`; 2 warnings in `about.tsx`).
- **Options considered:** Image loading indicator implemented via dedicated `Thumb.tsx` component with local `loading` state + CSS spinner; master-detail layout implemented with CSS Modules.
- **Decision & justification:** Continuing logged Decisions 1 & 2; Features 1, 2, and 7 are done, Features 3 and 4 are nearly complete, and Features 5, 6, 8, and 9 remain.
- **Concepts explained:** Removing redundant `role="status"` on `<output>`, using `<aside>`/`<section>` instead of nested `<main>` inside `<Outlet />`, resetting `Thumb` state on character switch via `key={character.image}`, adding the Close `<Link>` preserving search params and invalid `$id` guard in `characters.$id.tsx`.
- **TODO:** Fix `Loader.tsx` lint error, finish Feature 4 (`Close` link, `<aside>`/`<section>`, `key={character.image}`, invalid `$id` check), implement Feature 5 (search form updating URL & resetting `page: 1`) and Feature 6 (About page), then hold Decision 3 (unit testing strategy) and Decision 4 (Playwright E2E scope & structure).

## 2026-12-18 — Completed Feature 4 (Master-detail via `Outlet`)

- **Did:** Student finalized `src/routes/characters.$id.tsx` with Close `<Link>` preserving search params, `<aside>` semantic container, `key={character.image}` on `<Thumb>`, and invalid `id` validation throwing `notFound()`. Verified `tsc --noEmit` (0 errors) and `pnpm lint` (0 errors in `characters.$id.tsx`; 1 remaining error on redundant `role="status"` in `src/components/Loader.tsx`).
- **Options considered:** Completing Feature 4 within the logged file-based TanStack Router + nested `<Outlet />` architecture.
- **Decision & justification:** Continuing logged Decisions 1 & 2; no new architectural decision needed.
- **Concepts explained:** How `!Number.isInteger(id) || id <= 0` guards against `NaN`, floats, zero, and negative IDs before hitting the API.
- **TODO:** Remove redundant `role="status"` from `<output>` in `src/components/Loader.tsx`, then implement Feature 5 (search input synced with URL + resetting `page: 1` in `src/routes/characters.tsx`) and Feature 6 (`src/routes/about.tsx`).

## 2026-12-18 — Completed Feature 5 (URL-synced search & `SearchForm`)

- **Did:** Student created `src/components/SearchForm.tsx` and `src/styles/searchForm.module.css` and wired URL-synced search resetting `page: 1` via `Route.useNavigate()` + `key={search ?? ''}` in `src/routes/characters.tsx`. Verified `tsc --noEmit` (0 errors), `pnpm build` (passed), and `pnpm lint` (0 errors, 4 warnings: 2 in `about.tsx`, `unicorn/no-useless-undefined` in `SearchForm.tsx:12`, and `max-lines-per-function` in `characters.tsx:27`).
- **Options considered:** Decoupled `SearchForm` component with local `useState` + `initialValue`/`onSearch` props vs inline search state in `CharactersPage`.
- **Decision & justification:** Student built a separate `SearchForm` component synchronized with URL search params via `key={search ?? ''}`, continuing the logged URL Option 1 architecture.
- **Concepts explained:** Keeping typing state local in `SearchForm` while syncing URL changes via `key` + `initialValue`, proper TypeScript callback typing (`(param: Type) => void`), and splitting `CharactersPage` (e.g. `Pagination` component) to keep functions under 50 lines.
- **TODO:** Optionally clean up the 2 lint warnings (`SearchForm.tsx:12` and splitting `Pagination` out of `characters.tsx`), implement Feature 6 (`src/routes/about.tsx`), then run Decision 3 (unit testing strategy, Feature 8) and Decision 4 (Playwright E2E scope & structure, Feature 9).

## 2026-12-18 — Extracted `Pagination` component and cleared search/list lint warnings

- **Did:** Student extracted `src/components/Pagination.tsx`, moved shared prop/search types (`PaginationProps`, `CharactersSearch`, `SearchFormProps`) into `src/types/types.ts`, switched `SearchForm`'s `onSearch` callback to `(value: string) => void`, and updated `src/routes/characters.tsx`. Verified `tsc --noEmit` (0 errors), `pnpm lint` (0 errors, only 2 placeholder warnings left in `src/routes/about.tsx`), and `pnpm build` (passed).
- **Options considered:** Extracting `Pagination` into its own component vs keeping pagination inline in `CharactersPage`.
- **Decision & justification:** Extracted `Pagination` to keep `CharactersPage` concise and easier to unit-test.
- **Concepts explained:** Destructuring a single typed `props` object in React + TypeScript components and keeping `search: value || undefined` explicit in `navigate`.
- **TODO:** Implement Feature 6 (`src/routes/about.tsx`), then present Decision 3 (unit testing strategy, Feature 8) and Decision 4 (Playwright E2E scope & structure, Feature 9).

## 2026-12-18 — Completed Feature 6 (`About` page) & presented Decision 3 (Unit testing strategy)

- **Did:** Reviewed `src/routes/about.tsx` and `src/styles/about.module.css`; ran `tsc --noEmit` (0 errors), `pnpm lint` (0 errors, 0 warnings), and `pnpm build` (passed). Presented Decision 3 (unit testing strategy for Feature 8).
- **Options considered:** Unit testing strategy — network mocking (Vitest mocks via `vi.spyOn(globalThis, 'fetch')` / `vi.mock` vs MSW) and test split between unit/RTL (API layer, components, router flows with `createMemoryHistory`) vs Playwright E2E. Criteria: setup cost vs HTTP realism, catching edge cases/errors in unit vs full user journeys in E2E, and meeting coverage thresholds cleanly. Reading: `docs/README.md` → Vitest & React Testing Library docs.
- **Decision & justification:** Unresolved (not student's call) — Decision 3 just presented; awaiting student's choice and one-line justification.
- **Concepts explained:** Why `rel="noopener noreferrer"` is a declarative HTML attribute (not direct DOM manipulation), and fixing the placeholder GitHub URL in `src/routes/about.tsx`.
- **TODO:** Fix the placeholder GitHub link (`your-username` → `Dj-Rom`) in `src/routes/about.tsx`, then student decides the unit testing strategy (with one-line justification) before writing Feature 8 tests.

## 2026-12-19 — Decision 3: Chose MSW for network mocking in unit tests

- **Did:** Recorded the student's choice of MSW for mocking HTTP requests in unit/RTL tests and installed `msw` as a devDependency.
- **Options considered:** Unit-test network mocking: Vitest mocks (`vi.spyOn(globalThis, 'fetch')` / `vi.mock`) vs MSW (`msw/node` `setupServer`), plus splitting responsibilities between unit/RTL and Playwright E2E. Criteria: setup simplicity vs HTTP-level realism, per-test error/edge-case overrides, and clean coverage. Reading: `docs/README.md` → Vitest & React Testing Library docs.
- **Decision & justification:** Student chose **MSW** — in their words: "because it is standart in 2026." (Unit/RTL vs E2E scope split to be confirmed before writing specs.)
- **Concepts explained:** How `msw/node` intercepts `fetch` inside the Vitest process via `vitest.setup.ts` (`beforeAll`/`afterEach`/`afterAll` with `onUnhandledRequest: 'error'`), and the difference between unit/RTL (jsdom) and Playwright E2E (real browser against built app).
- **TODO:** Student to state what goes into unit/RTL tests vs E2E, then create `src/mocks/handlers.ts`, `src/mocks/server.ts`, wire `vitest.setup.ts`, and write Feature 8 unit/RTL tests meeting coverage thresholds.

## 2026-12-19 — Completed Feature 8 (Unit tests with MSW) & presented Decision 4 (Playwright E2E)

- **Did:** Student set up MSW v3 (`src/mocks/handlers.ts`, `src/mocks/server.ts`, `vitest.setup.ts`), wrote unit/RTL tests (`src/test/characterApi.test.ts`, `src/test/Character.test.tsx`, `src/test/Character.$id.test.ts`, `src/test/About.test.ts`, `src/test/Utils.tsx`), and configured `vite.config.ts` (`autoCodeSplitting: false`, excluded `src/mocks/**` and `src/test/**` from coverage). Verified `tsc --noEmit` (0 errors) and `pnpm coverage` (5/5 files, 29/29 tests passed; 86.48% statements, 88.75% branches, 76.47% functions, 85.71% lines — all thresholds met). Presented Decision 4 (Playwright E2E scope & structure).
- **Options considered:** Decision 4 — E2E scope (core journeys: pagination, open/close detail, search, 404; plus optional About/reload), spec structure (inline role-based locators in `e2e/*.spec.ts` vs Page Object / helper wrapper), and network handling (live Rick & Morty API vs `page.route()`). Criteria: readability vs maintainability for a small suite, focusing on user-visible behavior and URLs against the production build (`pnpm build && pnpm preview`), and headless stability. Reading: `docs/README.md` → Playwright docs.
- **Decision & justification:**
  - Feature 8 (MSW): Completed per logged Decision 3.
  - Decision 4 (Playwright E2E): Unresolved (not student's call) — just presented; awaiting student's choice and one-line justification.
- **Concepts explained:** Why `autoCodeSplitting` caused >1s cold-start chunk transform timeouts in jsdom coverage runs, MSW v3's `onUnhandledFrame` option (renamed from v2's `onUnhandledRequest`), and `.tsx` requirement for files containing JSX.
- **TODO:** Commit/push Feature 8 (optionally removing leftover `src/mocks/setup.ts` if present), then student decides Decision 4 (Playwright E2E scope, structure, and network approach + one-line justification) before writing `e2e/` specs.

## 2026-12-19 — Decision 4: Chose Playwright E2E scope, inline locators, and live API

- **Did:** Recorded the student's choices for Feature 9 (Playwright E2E tests) and outlined the user-journey scenarios to implement in `e2e/`.
- **Options considered:** E2E scope (core journeys: pagination, open/close detail, search, 404 + optional About/reload), spec structure (inline role-based locators vs Page Object / helper wrapper), and network approach (live Rick & Morty API vs `page.route()`). Criteria: readability vs maintainability on a small suite, user-visible behavior against the production build, and headless run stability. Reading: `docs/README.md` → Playwright docs.
- **Decision & justification:** Student chose full core + optional coverage, inline locators in `e2e/*.spec.ts`, and the live Rick & Morty API — one-line justification requested and pending.
- **Concepts explained:** How Playwright runs Chromium against `pnpm build && pnpm preview` (configured in `playwright.config.ts`), role-based locators vs CSS Module class names, auto-waiting, and keeping assertions resilient against live API data.
- **TODO:** Student to provide a one-line justification for Decision 4, write the Playwright specs in `e2e/`, and verify `pnpm e2e` passes headlessly.

## 2026-12-19 — Completed Feature 9 (Playwright E2E tests)

- **Did:** Student replaced `e2e/example.spec.ts` with `e2e/character.spec.ts`, `e2e/character-details.spec.ts`, `e2e/not-found.spec.ts`, `e2e/fixtures.ts`, and `e2e/mock-data.ts` (switching E2E network handling to `page.route(...)` after hitting `TypeError: Failed to fetch` against the live API). Verified `tsc --noEmit` (0 errors), `pnpm lint` (0 errors; only 2 `u`-flag warnings in `e2e/not-found.spec.ts`), and `pnpm e2e` (11/11 passed in 6.0s against `pnpm build && pnpm preview`).
- **Options considered:** Updated Decision 4 — split specs by route area with inline locators + shared `page.route(...)` fixture (`e2e/fixtures.ts`) instead of live API requests.
- **Decision & justification:** Switched from live API to `page.route(...)` after observing `TypeError: Failed to fetch` during runs; student's one-line justification in their own words still to be confirmed before final PR reconciliation.
- **Concepts explained:** Why `react/rules-of-hooks` in React 19 flags Playwright's `use` fixture parameter (solved cleanly by renaming the parameter), splitting `test.describe` blocks under 50 lines, and configuring Netlify SPA fallback (`public/_redirects`) before deployment.
- **TODO:** Confirm student's one-line justification for Decision 4, add Netlify SPA fallback (`public/_redirects` with `/* /index.html 200`), commit & push Feature 9, run final full check (`verify:harness`, `lint`, `format`, `coverage`, `e2e`, `build`), deploy to Netlify, and open PR from `routing_Dj-Rom` into `routing`.

## 2026-12-19 — Decision 4 justification recorded & added `e2e/about.spec.ts`

- **Did:** Student added `e2e/about.spec.ts` (5 tests covering navigation to `/about`, author info, and external links) and gave their justification for Decision 4. Verified `tsc --noEmit` (0 errors), `pnpm lint` (0 errors, 0 warnings in `about.spec.ts`), and `pnpm e2e` (all 16 tests across 4 files passed against `pnpm build && pnpm preview`).
- **Options considered:** E2E network mocking via Playwright `page.route(...)` (`e2e/fixtures.ts` + `e2e/mock-data.ts`) vs live Rick & Morty API, plus inline role-based locators split across 4 route-oriented spec files.
- **Decision & justification:** Student chose local `page.route(...)` mocks with inline locators across 4 spec files (`character.spec.ts`, `character-details.spec.ts`, `about.spec.ts`, `not-found.spec.ts`) — in their words: when hitting the real API, the server can fail to respond, rate-limit/block parallel workers, or have connection issues causing flaky tests, so mocking the expected server responses locally keeps E2E runs stable.
- **Concepts explained:** Clarified the distinction between local network mocking (`page.route`) and inline locators (calling `page.getByRole(...)` directly in tests rather than wrapping in a Page Object class).
- **TODO:** Add Netlify SPA fallback (`public/_redirects` with `/* /index.html 200`), commit & push Feature 9, run final verification (`verify:harness`, `lint`, `format`, `coverage`, `e2e`, `build`), deploy to Netlify, and open PR from `routing_Dj-Rom` into `routing`.

## 2026-12-19 — Expanded unit/component tests, added E2E loading spec, and cleared all lint warnings

- **Did:** Student added component unit tests (`Loader.test.tsx`, `Pagination.test.tsx`, `SearchForm.test.tsx`, `Thumb.test.tsx`), split route tests (`Character.test.ts`, `Character.Search.test.ts`, `Character.params.test.ts`, `Character.$id.test.ts`, `Character.$id.error.test.ts`), added `e2e/loading.spec.ts`, and resolved all remaining lint warnings. Verified `tsc --noEmit` (0 errors), `pnpm lint` (0 errors, 0 warnings), `pnpm format` (clean), `pnpm coverage` (12/12 files, 57/57 tests passed; 93.24% statements, 93.75% branches, 88.23% functions, 92.85% lines), and `pnpm e2e` (17/17 passed in 8.4s).
- **Options considered:** Splitting long `describe` blocks into focused test files and adding dedicated component/loading tests.
- **Decision & justification:** Continuing logged Decisions 3 (MSW) & 4 (Playwright `page.route` + inline locators); no new architectural decision required.
- **Concepts explained:** Why JSX test files need `.tsx` (`erasableSyntaxOnly`), `unicorn/prefer-at` (`requests.at(-1)` with optional chaining), Vitest file naming glob (`*.test.ts`), and `no-promise-executor-return`.
- **TODO:** Deploy branch `routing_Dj-Rom` to a new Netlify site (leaving Task 1's site intact) and open Pull Request from `routing_Dj-Rom` into `routing`.

## 2026-12-19 — Deployed Character Catalog SPA to Netlify (`rs-react-routing-dj-rom`)

- **Did:** Added `.netlify` to `.gitignore` and created `netlify.toml` (`command = "pnpm build"`, `publish = "dist"`, and `/* -> /index.html 200` SPA fallback), created new Netlify site `rs-react-routing-dj-rom` (leaving Task 1's site intact), and deployed the production build. Verified built `/assets/index-*.js` bundle and HTTP 200 across `/`, `/characters?page=2`, `/characters/1?page=1`, and `/about`.
- **Options considered:** Deploying to a separate Netlify project vs reusing Task 1's site; configuring build/redirects via `netlify.toml` alongside `public/_redirects`.
- **Decision & justification:** Student confirmed creating a new Netlify project for Task 2 so Task 1's live deploy stays untouched.
- **Concepts explained:** Why `netlify.toml` is needed so Netlify runs `pnpm build` and publishes `dist/` (instead of publishing raw source root `index.html`), and verifying SPA fallback redirects on live nested URLs.
- **TODO:** Open Pull Request from `routing_Dj-Rom` into `routing` (never `main`) with live link `https://rs-react-routing-dj-rom.netlify.app`.

## 2026-12-19 — Added custom `RouteError` component with Retry/navigation and redeployed

- **Did:** Student created `src/components/RouteError.tsx`, `src/styles/routeError.module.css`, `src/test/RouteError.test.tsx`, and `src/test/RouteError.thrown.test.tsx`, and wired `errorComponent: RouteError` into `__root.tsx`, `characters.tsx`, and `characters.$id.tsx`. Verified `tsc --noEmit` (0 errors), `pnpm lint` (0 errors), `pnpm format` (clean), `pnpm coverage` (14/14 files, 61/61 tests passed; 93.75% statements, 93.9% branches, 88.88% functions, 93.42% lines), `pnpm e2e` (17/17 passed), and redeployed `https://rs-react-routing-dj-rom.netlify.app`.
- **Options considered:** Custom styled `RouteError` with `reset()` + `router.invalidate()` Retry button and back/catalog navigation vs TanStack Router's default `ErrorComponent`.
- **Decision & justification:** Student replaced the default error view after seeing a live `Failed to fetch` on Netlify with no way to retry or navigate back.
- **Concepts explained:** Using `ErrorComponentProps` (`error`, `reset`) and `useRouter().invalidate()` to retry a route loader without a full page reload, while still rendering `error.message` for users and tests.
- **TODO:** Open Pull Request from `routing_Dj-Rom` into `routing` (never `main`) with live link `https://rs-react-routing-dj-rom.netlify.app`.
