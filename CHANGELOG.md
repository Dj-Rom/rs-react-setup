# Decision log — Mini-shop (Task 3)

## 2026-12-24 — Session start: repo and task review

- **Did:** Read the coaching contract (CLAUDE.md, AGENTS.md) and docs/TASK.md. Checked git: current branch is `routing_Dj-Rom`; the remote branch `origin/state-management` has no local copy yet. A request to create it locally was not run (the student stopped that step).
- **Options considered:** Not presented yet. The state library, store shape, Context-vs-store, cart persistence, router, testing and E2E decision points are all still open.
- **Decision & justification:** Unresolved (not student's call) — session ended before any decision point was reached.
- **Concepts explained:** None yet.
- **TODO:** Student to confirm whether the local `state-management` branch should be created, and which branch the Task 3 working branch (`state-management_{account}`) should start from. Then begin the state-library decision with options, criteria and reading from `docs/state-management.md`.

## 2026-12-24 — Netlify local link kept out of git (Feature 1)

- **Did:** Added `.netlify` to `.gitignore` and unstaged `.netlify/state.json`. The file stays on disk. `pnpm format` now passes.
- **Options considered:** Keep the Netlify site link out of git (ignore it), or commit it so it travels with the repo. Criteria: whether others or CI need the link, and how the app is deployed (TASK.md step 5 asks for a deployed app and the live link in the PR).
- **Decision & justification:** Ignore it — "maybe its link is private for me" (student's wording, hedged).
- **Concepts explained:** Netlify CLI writes `.netlify/state.json` to link a local folder to a site ID; the app does not read it.
- **TODO:** Student to confirm the deployment method when Feature 9 comes up. If the link is later needed in CI, revisit this decision.

## 2026-12-24 — Feature 1 status: setup came from the starter

- **Did:** Verified the Feature 1 setup (Vite react-ts, Oxlint, Oxfmt, Husky, TypeScript). `pnpm lint`, `pnpm format`, `pnpm verify:harness` and the TypeScript check all pass.
- **Options considered:** Not applicable: the configuration was provided by the starter, and the student added none of it.
- **Decision & justification:** Student confirmed the setup was not written by them. Not a design decision, so no justification is needed.
- **Concepts explained:** None yet. Student still to explain what the pre-commit hook guards against.
- **TODO:** Student to explain the Husky pre-commit hook in their own words. The first real commit will run the hooks.

## 2026-12-24 — State library: Redux Toolkit (Feature 2)

- **Did:** Decision only. No feature code written.
- **Options considered:** Redux Toolkit or Zustand. Criteria: structure vs boilerplate, selective subscriptions (`useSelector` vs the store hook), immutability (Immer vs `set`), DevTools and middleware, testing and store reset, and the pairing with the Task 4 query library. Reading: `docs/state-management.md`, "Questions to weigh".
- **Decision & justification:** Redux Toolkit — its structure is easier to follow in a large project than Zustand's, where each developer writes the store their own way. The student also noted that `useSelector` gives selective subscriptions, that Immer is used inside reducers, that DevTools give more detail, and that `configureStore` makes tests isolated.
- **Concepts explained:** `useSelector` reads a slice of state. Immer lets reducers write mutating-looking code that stays immutable underneath. Direct mutation outside reducers is still not allowed.
- **Follow-up (student, own words):** Immer lets reducer code look like mutation while it builds an updated copy of the state. On the Task 4 pairing: "I simply like RTK more than Zustand" — the pairing did not drive the choice.
- **TODO:** Next decision point: store shape and slices (products vs cart, cart item shape, derived values). Pairing with Task 4: Redux Toolkit → RTK Query.

## 2026-12-24 — Product data source: local products.json (Feature 3 prep)

- **Did:** Decision only. No code written.
- **Options considered:** FakeStore API, a local `products.json`, or another API. Criteria: fields (stable `id`, title, image, numeric `price`), data stability for tests, effect on Playwright network stubbing, offline behaviour. Reading: TASK.md "Suggested API"; `docs/README.md` for network stubbing.
- **Decision & justification:** Local `products.json` (student's choice). Justification still owed.
- **Concepts explained:** None yet.
- **TODO:** Student to give a one-line justification. Store shape decision (products, cart, cart item) still open. Product fields to be decided by the student when writing `products.json`.

## 2026-12-24 — Feature 2 setup: Redux Toolkit installed, empty store created

- **Did:** Added `@reduxjs/toolkit` 2.17.0 and `react-redux` 9.3.2. Created `src/redux/store.ts` with `configureStore({ reducer: {} })` and the `RootState` and `AppDispatch` types. No slices yet. `tsc`, `pnpm lint` and `pnpm format` pass.
- **Options considered:** None new: this is setup, not a design choice. The store shape decision (slices, cart item shape) stays open.
- **Decision & justification:** Not applicable (setup step). The library choice is logged above.
- **Concepts explained:** None yet.
- **TODO:** Wire `Provider` from `react-redux` around the app in `src/main.tsx` (student to write). Store shape and slices decision still open.

## 2026-12-24 — Router choice: TanStack Router (Feature 4 navigation)

- **Did:** Recorded the student's router choice and installed `@tanstack/react-router` and `@tanstack/router-plugin` with Vite, Oxlint, Oxfmt, and Vitest coverage ignore rules for `src/routeTree.gen.ts`.
- **Options considered:** React Router, TanStack Router, or no router. Criteria: what Feature 4 ("persists across navigation") requires, setup cost vs familiarity from the Routing task, and fit with the course library paths (noting Redux Toolkit's usual pairing without steering). Reading: `docs/router.md`.
- **Decision & justification:** Student chose **TanStack Router** — in their words: "because we used it in last task."
- **Concepts explained:** Using `tanstackRouter` plugin before `react()` with `autoCodeSplitting: mode !== 'test'` so production gets code splitting while Vitest avoids cold-start lazy chunk timeouts.
- **TODO:** Student to create the Mini-shop routes (`src/routes/__root.tsx`, `src/routes/index.tsx`, `src/routes/cart.tsx`) and wire `RouterProvider` in `src/App.tsx`, then log the remaining open decisions (`store shape`, `Context vs store`, `cart persistence`) in `CHANGELOG.md`.

## 2026-12-24 — Implemented Redux store, persistence, UI components, and TanStack Router routes (Features 2–4 & 7)

- **Did:** Student implemented the Redux Toolkit store (`src/store/index.ts`, `cartSlice.ts`, `favoritesSlice.ts`, `filtersSlice.ts`, `selectors.ts`, `hooks.ts`, `persist.ts`), local `src/data/products.json`, UI components (`ProductList`, `Cart`, `CartSummary`, `CartItemRow`, `BasketIcon`, `FavoriteButton`, `TrashIcon`, `Img`), and TanStack Router routes (`__root.tsx`, `index.tsx`, `basket.tsx`, `App.tsx`, `main.tsx`). Verified `tsc --noEmit` (0 errors) and `pnpm lint` (0 errors, 3 warnings: unused placeholder `src/routes/cart.tsx` and `no-shadow` in `cartSlice.ts:29`).
- **Options considered:**
  - Store shape / slices: storing normalized cart items (`{ id, quantity }`) + deriving `count`/`total`/`detailed` via `createSelector` vs storing full product copies and totals in state. Reading: `docs/state-management.md`.
  - Cart persistence: store-level `loadState()` (`preloadedState`) + `store.subscribe(saveState)` in `persist.ts` vs a custom React hook syncing to `localStorage`. Reading: `docs/state-management.md`.
- **Decision & justification:** Declined by student — chose normalized `{ id, quantity }` cart items with memoized selectors and store-level `localStorage` persistence with TTL (`persist.ts`), plus local `products.json`, without providing one-line justifications yet. Justifications still owed.
- **Concepts explained:** Why `<output>` has implicit `role="status"` (`no-redundant-roles`), avoiding synchronous `setState` in `useEffect` (`set-state-in-effect`) via `key={props.src}`, why TanStack Router's `<RouterProvider router={router} />` is self-closing (no `children`), removing `type="button"` from `<Link>`, and fixing the `../styles/Basket.module.css` import path.
- **TODO:** Collect student's one-line justifications for `products.json`, store shape, and persistence; remove placeholder `src/routes/cart.tsx`; complete the Context-vs-store decision (Features 5 & 6: light/dark theme via Context API + written rationale), then Features 8 & 9 (unit tests and Playwright E2E).

## 2026-12-26 — Added category & favorites filters, `Header`, and filter styles

- **Did:** Student added `productsSlice`, updated `filtersSlice` and `selectFilteredProducts` (`createSelector`), implemented `FilterFavorite`, `SelectCategory`, and `Header` components, and styled `Header.module.css` and `SelectCategory.module.css` (using CSS variable fallbacks for upcoming dark mode). Verified `tsc --noEmit` and `pnpm lint`.
- **Options considered:** Deriving filtered products from Redux selectors (`createSelector`) vs importing `products.json` directly in `ProductList`; deriving category options from all products (`state.products.items`) vs filtered products.
- **Decision & justification:** Using Redux selectors so cart updates do not re-render `ProductList` and category options stay complete after filtering (following logged Redux Toolkit architecture).
- **Concepts explained:** Matching `createSelector` input selectors 1-to-1 with result callback parameters, why JSX `<option>` elements (not template strings) and unique `Set` categories from all products are needed in `SelectCategory`, and avoiding `margin-left: 80vw` / nested `position: sticky` inside an already sticky `Header`.
- **TODO:** Complete the Context-vs-store decision and implement light/dark theme via Context API (Features 5 & 6), then unit tests (Feature 8) and Playwright E2E (Feature 9).

## 2026-12-27 — Context vs store rationale & theme design (Features 5 & 6)

- **Did:** Recorded the student's Context-vs-store rationale (Feature 6) and theme UX decisions before implementation; student began adding `:root` and `[data-theme='dark']` CSS custom properties in `src/styles/global.css`.
- **Options considered:** Placing theme vs cart/products/filters in React Context vs Redux store (criteria: change frequency, consumer scope, lack of selective subscription in Context vs selector-based partial updates in Redux; reading: `docs/context-api.md` -> _Understanding Context API_). Theme initialization/persistence (`localStorage` + browser `prefers-color-scheme` fallback vs always light) and toggle placement in `Header`.
- **Decision & justification:** Student chose **React Context** for light/dark theme and **Redux Toolkit** for cart, product data, and filtering — in their words: switching theme affects the whole page and re-renders consumers together so Context fits, while Redux performs selective updates and avoids unnecessary re-renders for cart, data, and filtering/sorting. For theme UX: persist in `localStorage`, default to the browser's `prefers-color-scheme`, and place the toggle button in `Header` to the left of `BasketIcon`.
- **Concepts explained:** `createContext` / Provider / custom hook (`useContext` / `use`), selective subscriptions in Redux vs full consumer re-renders in Context, syncing `data-theme` on `<html>` via `useEffect` + CSS custom properties, plus clarifying `useMemo` (in-memory JS memoization across renders, not network traffic) and `useEffect` (post-render synchronization with external systems without triggering extra renders by itself).
- **TODO:** Student to implement `src/context/ThemeContext.tsx`, wrap the app in `ThemeProvider` (`src/main.tsx`), add the theme toggle button in `Header.tsx` (left of `BasketIcon`), and wire dark-mode CSS variables across components; then Features 8 & 9 (unit tests and Playwright E2E).

## 2026-12-27 — Implemented light/dark theme via Context API (Feature 5)

- **Did:** Student implemented `src/context/ThemeContext.tsx` (`ThemeProvider`, `useTheme`, `localStorage` + `prefers-color-scheme` initialization, `data-theme` sync in `useEffect`), `src/components/ThemeSwitcher.tsx`, `src/styles/ThemeSwitcher.module.css`, and integrated it into `Header.tsx`; wired `ThemeProvider` in `src/App.tsx`, aligned `Header` right-side actions, and applied `:root` / `[data-theme='dark']` CSS custom properties across all stylesheets.
- **Options considered:** Logged in prior entry (`Context vs store rationale & theme design`).
- **Decision & justification:** Implemented the student's logged React Context + CSS custom properties design (persisted in `localStorage` with `prefers-color-scheme` fallback, toggle left of `BasketIcon`).
- **Concepts explained:** `createContext` / `useContext` under the hood, `STORAGE_KEY`, why `window.matchMedia` is read-only Browser API (not DOM manipulation), `useState(lazyFn)`, `useCallback` and `useMemo` reference stability, `useTheme` custom hook with type narrowing, and `color-scheme` + CSS custom properties for whole-app theming.
- **TODO:** Confirm whether `ThemeSwitcher` icons stay as current-state or flip sun/moon; complete Feature 8 (unit tests decision & implementation) and Feature 9 (Playwright E2E decision & implementation).

## 2026-12-28 — Unit testing strategy decision (Feature 8)

- **Did:** Recorded the student's Feature 8 unit-testing strategy (Vitest + RTL) before writing tests.
- **Options considered:** Separating pure store tests + RTL component tests vs UI-only tests; isolating Redux state via per-test `createTestStore` vs resetting the shared `store` and `localStorage` after each test; testing `ThemeContext` through `ThemeProvider` + `ThemeSwitcher` (+ error outside provider) vs `renderHook` + mock; using small `preloadedState` fixtures vs real local `src/data/products.json`. Reading: `docs/README.md` (Vitest and React Testing Library links).
- **Decision & justification:**
  - Store vs components: separate store logic tests and RTL component tests — in the student's words: components handle JSX while the store handles data and state logic.
  - Store isolation: shared `store` with state and `localStorage` reset after each test — in the student's words: no need to create extra store helpers when resetting store state and `localStorage` after each test keeps things simple and optimal.
  - Product data: real `src/data/products.json` — in the student's words: because it is stable.
  - `ThemeContext`: test `ThemeProvider` together with `ThemeSwitcher` (student picked this approach; one-line justification still owed).
- **Concepts explained:** Vitest as a test runner (not just mocks), React Testing Library (behavior-based testing via accessible roles + `userEvent`), store state leakage between tests, `createTestStore`, `preloadedState`, and `renderHook`.
- **TODO:** Write unit tests in small steps: (1) `ThemeContext` + `ThemeSwitcher`, (2) store slices, selectors, and `persist.ts` (adding reset actions for `favorites`/`filters`), (3) UI components, (4) verify `pnpm coverage` passes thresholds.

## 2026-12-28 — Implemented unit and component tests (Feature 8)

- **Did:** Student implemented 22 test suites across `src/test/store/` (`cartSlice`, `favoritesSlice`, `filtersSlice`, `productsSlice`, `selectors`, `persist`), `src/test/context/` (`ThemeContext`), `src/test/routes/` (`__root`, `index`, `basket`), and `src/test/components/` (all 12 components), plus cleaned up `no-shadow` in `src/store/cartSlice.ts` and the useless fragment in `src/routes/index.tsx`. Verified 23 test files / 73 tests passing (`96.33%` statements, `92.39%` branches, `100%` functions, `95.80%` lines), `pnpm lint` (0 errors, 0 warnings), and `tsc --noEmit` (0 errors).
- **Options considered:** Logged in prior entry (`Unit testing strategy decision`).
- **Decision & justification:** Implemented the student's chosen strategy (separate store and component tests, shared `store` reset between tests, real `products.json`, `ThemeProvider` tested via `ThemeSwitcher`).
- **Concepts explained:** `userEvent` vs `fireEvent`, `screen` queries, relative path resolution in `vi.mock`, `toggleFavorite` append ordering in `favoritesSlice`, and why `store.dispatch` in `afterEach` before RTL `cleanup()` triggers React `act(...)` warnings.
- **TODO:** Complete the Feature 9 Playwright E2E scope & structure decision and implement E2E specs in `e2e/`, reconcile open justifications in `CHANGELOG.md`, and deploy the app.

## 2026-12-28 — Playwright E2E tests (Feature 9)

- **Did:** Student replaced starter `e2e/example.spec.ts` with three Playwright specs — `e2e/theme.spec.ts` (theme toggle and reload persistence with `colorScheme: 'light'`), `e2e/basket.spec.ts` (add to cart, navigate `/` <-> `/basket`, change quantity, remove item, reload persistence), and `e2e/shop.spec.ts` (category and favorites filtering). Verified `pnpm e2e`: 6 passed (9.6s) against `pnpm build && pnpm preview`.
- **Options considered:** Single spec file vs split by feature (`theme`, `basket`, `shop`); inline role-based locators vs Page Object helper; journeys to cover (cart/quantity/navigation/reload/theme + optional filters); Playwright fresh `BrowserContext` isolation per test; local `products.json` (no external API to stub with `page.route`). Reading: `docs/README.md` (Playwright links).
- **Decision & justification:** Student chose **3 feature-focused spec files** (`theme.spec.ts`, `basket.spec.ts`, `shop.spec.ts`) with **inline role-based locators** (`page.getByRole(...)`) covering all required journeys plus category/favorites filters — in the student's words: tests are small so inline locators are simpler than creating extra helper files/folders, and E2E verifies user-visible behavior directly.
- **Concepts explained:** Why `locator.count()` does not auto-wait in Playwright (causing a race after `page.goto('/')` before lazy route mounting) and fixing it with `await expect(cards.first()).toBeVisible()`.
- **TODO:** Optionally add `await expect(cards.first()).toBeVisible()` in the first test of `e2e/shop.spec.ts` for CI stability; commit Feature 9, run full pre-deploy audit against `docs/TASK.md` (including reconciling open justifications in `CHANGELOG.md`), configure Netlify SPA routing (`netlify.toml`), deploy to a new Netlify site, and open PR into `state-management`.

## 2026-12-28 — Deployed to Netlify

- **Did:** Added `netlify.toml` (with JSON schema, `pnpm build`, `dist`, and SPA `/* -> /index.html 200` redirect) and `public/_redirects`. Created a new Netlify site `rs-react-state-management-dj-rom` (`0c2634d0-bd3c-499d-8641-235f8d8bb8af`, leaving Task 1 and Task 2 sites untouched) and deployed (`deployId: 6b32651e80095963df544ef0`). Verified HTTP 200 on `/`, `/basket`, and `/assets/index-rat_XnR3.js`.
- **Options considered:** New Netlify site for Task 3 vs reusing Task 1 / Task 2 sites.
- **Decision & justification:** New Netlify site `https://rs-react-state-management-dj-rom.netlify.app` so previous course submissions remain live and unchanged.
- **TODO:** Check GitHub Actions CI run for green status; optionally add the remaining one-line justifications (`products.json`, store shape, persistence, testing `ThemeContext` via `ThemeSwitcher`); open PR from `state-management_Dj_Rom` into `state-management` (never `main`) with the live URL.
