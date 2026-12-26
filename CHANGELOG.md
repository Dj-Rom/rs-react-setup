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
