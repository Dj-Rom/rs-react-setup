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

## 2026-12-24 — Feature 2 setup: Redux Toolkit installed, empty store created

- **Did:** Added `@reduxjs/toolkit` 2.17.0 and `react-redux` 9.3.2. Created `src/redux/store.ts` with `configureStore({ reducer: {} })` and the `RootState` and `AppDispatch` types. No slices yet. `tsc`, `pnpm lint` and `pnpm format` pass.
- **Options considered:** None new: this is setup, not a design choice. The store shape decision (slices, cart item shape) stays open.
- **Decision & justification:** Not applicable (setup step). The library choice is logged above.
- **Concepts explained:** None yet.
- **TODO:** Wire `Provider` from `react-redux` around the app in `src/main.tsx` (student to write). Store shape and slices decision still open.
