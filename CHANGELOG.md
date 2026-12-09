# Decision log — Weather Dashboard (Task 1)

## 2026-12-08 — Initial project review

- **Did:** Reviewed the student's initial TypeScript implementation (`api.ts`, `types/weather.ts`, `SearchBar`, `WeatherCard`, `SavedLocations`, `useLocalStorage`, `App.tsx`) and ran `tsc`, `oxlint`, `oxfmt`, and `vitest` to identify bugs, lint/format issues, and gaps against `docs/TASK.md`.
- **Options considered:** Presented Decision 1 for the `SavedLocation` collection + per-item fetch lifecycle (`useState` with pure helpers vs `useReducer` with typed actions); criteria: add/remove/refetch consistency, clarity of per-item `idle → loading → success/error` lifecycle, and isolated unit testability; reading: `docs/hooks.md` (`useState`, `useReducer`).
- **Decision & justification:** Unresolved (not student's call) — Decision 1 just presented; awaiting student's choice and justification.
- **Concepts explained:** Uncontrolled vs controlled inputs (select drift), stale closures & effect dependencies (`exhaustive-deps`), React key uniqueness, and unhandled async rejections.
- **TODO:** Student to decide `useState` vs `useReducer` for saved locations (with justification), then proceed through `SavedLocation` model, `useEffect` fetching + cleanup, reusable `useLocalStorage`, Error Boundary, and unit tests.

## 2026-12-08 — Unique list keys in `SavedLocations`

- **Did:** Student updated the list item key in `src/components/savedLocations/SavedLocations.tsx` from `location.city` to `location.city + location.unit` to prevent key collisions when the same city is saved under different units.
- **Options considered:** Composite key (`city` + `unit`) for the current `{ city, unit }` shape vs a dedicated `id` field once migrated to `SavedLocation`.
- **Decision & justification:** Student chose `location.city + location.unit` as a quick fix for the current data shape (to be replaced with `location.id` once `SavedLocation` is introduced).
- **Concepts explained:** React list key uniqueness across siblings and using a stable unique `id`.
- **TODO:** Decide `useState` vs `useReducer` for the `SavedLocation` collection (Decision 1), plus fix the uncontrolled `<select>` in `SearchBar`, dynamic unit labels in `WeatherCard`, and remaining `TASK.md` features.

## 2026-12-08 — Controlled units selector in `SearchBar`

- **Did:** Student added a `unit: Units` prop to `SearchBar` (`src/components/searchBar/SearchBar.tsx`), replaced `defaultValue="metric"` with `value={unit}`, and passed `unit={unit}` from `src/App.tsx` so the `<select>` stays synced with `App` state.
- **Options considered:** Uncontrolled `<select defaultValue="metric">` vs controlled `<select value={unit} onChange={...}>` driven by lifted state in `App`.
- **Decision & justification:** Student made the `<select>` controlled via the `unit` prop from `App` so external updates (such as selecting a saved location) stay reflected in the UI.
- **Concepts explained:** Controlled vs uncontrolled form elements (`value` vs `defaultValue`) and lifting state up as a single source of truth.
- **TODO:** Fix unit display in `WeatherCard` (`metric` vs `imperial`), then make Decision 1 (`useState` vs `useReducer` for `SavedLocation` collection) before implementing `SavedLocation` actions, `useEffect` fetching + cleanup, reusable `useLocalStorage`, Error Boundary, and unit tests.

## 2026-12-08 — API layer review & `useEffect` fetch cleanup options

- **Did:** Reviewed `src/api/api.ts` and `src/types/weather.ts` for type accuracy (raw Open-Meteo forecast response vs enriched app weather result), `units` propagation, `SavedLocation.weather.tempC` alignment, and `URLSearchParams` readability.
- **Options considered:** `useEffect` fetch cleanup strategies affecting `api.ts`: (1) `AbortController` with optional `signal?: AbortSignal` forwarded to `fetch` vs (2) an effect-local cleanup boolean flag (`let ignore = false`). Criteria: cancelling in-flight requests vs ignoring stale results on rapid searches/unmount, distinguishing intentional aborts from real errors, and test mocking ergonomics. Reading: `docs/hooks.md` → _Basic Hooks_ (`useEffect`).
- **Decision & justification:** Unresolved (not student's call) — options just presented; awaiting student's choice and justification.
- **Concepts explained:** Why `response.json()` hides mismatched TypeScript return types unless raw API and enriched domain types are separated, how `AbortSignal` vs a cleanup flag handle stale async responses, and why keeping `getWeather(latitude, longitude, units)` separate enables per-item refetch without extra geocoding calls.
- **TODO:** Student to pick a `useEffect` cleanup strategy with a one-line justification, then update `src/api/api.ts` and `src/types/weather.ts`.

## 2026-12-08 — Concept explanation: `AbortController` and `AbortSignal`

- **Did:** Explained how `AbortController`, optional `signal?: AbortSignal`, `fetch(url, { signal })`, and `useEffect` cleanup work together, using a small generic example.
- **Options considered:** Same `useEffect` cleanup options as the previous entry (`AbortController` + `signal` vs cleanup boolean flag `let ignore = false`); reading: `docs/hooks.md` → _Basic Hooks_ (`useEffect`).
- **Decision & justification:** Unresolved (not student's call) — student requested a concept explanation before deciding; awaiting their choice and justification.
- **Concepts explained:** Race conditions with overlapping requests, `AbortController` / `AbortSignal` lifecycle with `fetch`, why `useEffect` cleanup runs before re-running or unmounting, and filtering out `AbortError` in `catch` so intentional cancellations aren't shown as errors.
- **TODO:** Student to confirm understanding and pick a `useEffect` cleanup strategy (with a one-line reason), then update `src/api/api.ts`.

## 2026-12-08 — Added `AbortSignal` support to `api.ts` (review findings)

- **Did:** Student added optional `signal?: AbortSignal` to `getGeocoding`, `getWeather`, and `fetchWeather` in `src/api/api.ts` (forwarding `{ signal }` to `fetch`), passed `AbortSignal.timeout(10000)` in `src/App.tsx`, and changed the list key in `src/components/savedLocations/SavedLocations.tsx` to include `Math.random()`. Reviewed with `tsc` and `oxlint`.
- **Options considered:** `AbortController` + `signal?: AbortSignal` vs effect cleanup boolean flag (`let ignore = false`); reading: `docs/hooks.md` → _Basic Hooks_ (`useEffect`).
- **Decision & justification:** Declined by student — implemented `AbortSignal` in `api.ts` without giving a justification yet. Justification still owed.
- **Concepts explained:** Why `Math.random()` in React `key` violates render purity and causes remounts on every render (keys must be both unique and stable), and why `AbortSignal.timeout(10000)` only handles timeouts rather than cancelling superseded/unmounted requests via `useEffect` cleanup.
- **TODO:** Remove `Math.random()` from `SavedLocations.tsx` key; provide one-line justification for `AbortSignal`/`AbortController`; move fetching into `useEffect` with loading/error handling; decide `useState` vs `useReducer` for `SavedLocation` collection.

## 2026-12-08 — Restored stable `key` in `SavedLocations`

- **Did:** Student removed `Math.random()` from `key` in `src/components/savedLocations/SavedLocations.tsx`, restoring a deterministic template key (`${location.city}${location.unit}`). Verified 0 warnings and 0 errors with `oxlint`.
- **Options considered:** Deterministic composite key (`${location.city}${location.unit}`) vs impure random key during render.
- **Decision & justification:** Student restored the deterministic composite key to keep `SavedLocations` pure and stable across renders (until migrated to `SavedLocation.id`).
- **Concepts explained:** Pure render requirement in React and why `oxlint` (`react/purity`) rejects `Math.random()` in JSX keys.
- **TODO:** Provide one-line justification for `AbortSignal`/`AbortController`, then choose the next step: moving fetching into `useEffect` (with loading/error UI) or making Decision 1 (`useState` vs `useReducer` for the `SavedLocation` collection).

## 2026-12-08 — Added `Loader` component and loading state (review findings)

- **Did:** Student created `src/components/loader/Loader.tsx` (+ `src/styles/Loader.css`) and wired a `loading` state in `src/App.tsx`. Reviewed with `tsc` and `oxlint`.
- **Options considered:** Rendering `<Loader />` via an early return in `App` vs rendering it inline in the results area; resetting `loading` inside a `useEffect` vs inside a `try / catch / finally` fetch flow.
- **Decision & justification:** Unresolved (not student's call) — student implemented initial loading UI; review highlighted stuck-loader and unmount bugs to fix next.
- **Concepts explained:** Why `setLoading(false)` belongs in `finally` (so already-saved cities and errors don't trap the UI in infinite loading), why `oxlint` flags synchronous `setState` in `useEffect` (`react/set-state-in-effect`), why early-returning `<Loader />` unmounts `SearchBar` and resets its local input state, and adding `role="status"` for accessibility/testing.
- **TODO:** Fix `loading` lifecycle (`try/catch/finally` + results-area rendering + human-readable error state) and move search fetching into `useEffect`; decide `useState` vs `useReducer` for `SavedLocation` collection and record justification for `AbortSignal`.

## 2026-12-08 — Refactored loading and error handling in `App.tsx`

- **Did:** Student removed `setLoading` from `src/api/api.ts`, consolidated search and saved-location fetching into `loadWeather` in `src/App.tsx` with `try / catch`, `loading`, and `error` state, rendered `<Loader />` and `<p className="error">` in the results area, and cleared all `tsc` and `oxlint` issues in `App.tsx` and `api.ts` (0 errors, 0 warnings).
- **Options considered:** Keeping `api.ts` pure vs passing React state setters into `api.ts`; rendering `<Loader />` inline in the results area vs early-returning from `App`.
- **Decision & justification:** Student agreed to keep `api.ts` pure and moved `loading`/`error` handling and inline `<Loader />` rendering into `App.tsx`.
- **Concepts explained:** Using `finally` to deduplicate `setLoading(false)` across `try`/`catch` branches and deciding whether to show stale weather alongside an error message.
- **TODO:** Make Decision 1 (`useState` vs `useReducer` for `SavedLocation` collection + per-item fetch lifecycle), move fetching into `useEffect` with `AbortController` cleanup (Feature 6), make `useLocalStorage` generic (Feature 5), add Error Boundary (Feature 7), write unit tests (Feature 8), and record one-line justification for `AbortSignal`.

## 2026-12-08 — Full compliance check against `docs/TASK.md`

- **Did:** Student moved `setLoading(false)` into `finally` in `src/App.tsx`. Audited the entire repository against `docs/TASK.md` (`git branch`, `tsc`, `oxlint`, `oxfmt`, `vitest`) and mapped status for Features 1–8.
- **Options considered:** Prioritizing remaining features: Feature 4 (`SavedLocation` model + `useState` vs `useReducer`), Feature 5 (generic `useLocalStorage`), Feature 6 (`useEffect` fetching + cleanup), Feature 7 (Error Boundary), and Feature 8 (Vitest + RTL tests).
- **Decision & justification:** Unresolved (not student's call) — compliance audit requested by student; awaiting student's choice of next feature and Decision 1 (`useState` vs `useReducer`).
- **Concepts explained:** Current gap analysis across all 8 features of `docs/TASK.md`, including why `useEffect`-driven fetching and the `SavedLocation` shape are needed to satisfy Features 4 and 6.
- **TODO:** Complete Decision 1 (`useState` vs `useReducer`) and justification for `AbortSignal`; implement Features 4, 5, 6, 7, and 8; fix `WeatherCard` imperial unit labels; run `pnpm format:fix`; resolve `max-lines-per-function` warnings in `SearchBar` and `WeatherCard`; deploy app.

## 2026-12-08 — Moved `setLoading` into `api.ts` (review findings)

- **Did:** Student moved `setLoading` calls out of `App`'s `useEffect` into `fetchWeather` in `src/api/api.ts` and wired `setLoading` for both `onSearch` and `onClickLocation` in `src/App.tsx`. Reviewed with `tsc` and `oxlint` (`react/set-state-in-effect` error cleared).
- **Options considered:** Managing `loading` via a callback passed into `api.ts` vs keeping `api.ts` as a pure data-fetching layer and handling `loading`/`error` with `try / catch / finally` in React.
- **Decision & justification:** Unresolved (not student's call) — review flagged separation-of-concerns and missing `finally` error-path issues for the student to refine.
- **Concepts explained:** Separation of concerns between pure API functions and React UI state, why `try / catch / finally` prevents stuck loaders when `getGeocoding`/`getWeather` throw, and keeping `SearchBar` mounted during loading.
- **TODO:** Remove `setLoading` from `api.ts`, handle `loading`/`error` via `try/catch/finally` in `useEffect`, render `<Loader />` in the results area, provide one-line justification for `AbortSignal`, and make Decision 1 (`useState` vs `useReducer` for `SavedLocation`).

## 2026-12-08 — Generic `useLocalStorage<T>` custom hook (Feature 5)

- **Did:** Student refactored `src/hooks/useLocalStorage.ts` into a generic `useLocalStorage<T>(key, initialValue)` hook returning `[T, Dispatch<SetStateAction<T>>]` with a lazy `useState` initializer (`readStorage`) and `try/catch` guards on read/write, updated `src/App.tsx` to call `useLocalStorage<ISavedLocations>('weather-locations', [])`, and verified 0 errors and 0 warnings in `tsc` and `oxlint`.
- **Options considered:** Custom-hook boundary: keeping `localStorage` persistence inline in `App` vs extracting a reusable generic `useLocalStorage<T>` hook. Criteria: reusability across keys/types and isolated testability. Reading: `docs/hooks.md` → _Custom Hooks_.
- **Decision & justification:** Unresolved (not student's call) — student implemented generic `useLocalStorage<T>` first; asked student for their one-line justification for extracting it as a custom hook.
- **Concepts explained:** Functional state updates (`setLocations((prev) => ...)`) supported by `Dispatch<SetStateAction<T>>` to avoid stale closures, plus review check on lazy `useState` initialization.
- **TODO:** Record student's one-line justifications for the custom-hook boundary (`useLocalStorage`) and `AbortSignal`; proceed to Decision 1 (`useState` vs `useReducer` for Feature 4 `SavedLocation`), Feature 6 (`useEffect` fetching), Feature 7 (Error Boundary), and Feature 8 (unit tests).

## 2026-12-08 — Generic `useLocalStorage<T>` custom hook (Feature 5)

- **Did:** Student refactored `src/hooks/useLocalStorage.ts` into a generic `useLocalStorage<T>(key, initialValue)` hook returning `[T, Dispatch<SetStateAction<T>>]` with a lazy `useState` initializer (`readStorage`) and `try/catch` guards on read/write, updated `src/App.tsx` to call `useLocalStorage<ISavedLocations>('weather-locations', [])`, and verified 0 errors and 0 warnings in `tsc` and `oxlint`.
- **Options considered:** Custom-hook boundary: keeping `localStorage` persistence inline in `App` vs extracting a reusable generic `useLocalStorage<T>` hook. Criteria: reusability across keys/types and isolated testability. Reading: `docs/hooks.md` → _Custom Hooks_.
- **Decision & justification:** Unresolved (not student's call) — student implemented generic `useLocalStorage<T>` first; asked student for their one-line justification for extracting it as a custom hook.
- **Concepts explained:** Functional state updates (`setLocations((prev) => ...)`) supported by `Dispatch<SetStateAction<T>>` to avoid stale closures, plus review check on lazy `useState` initialization.
- **TODO:** Record student's one-line justifications for the custom-hook boundary (`useLocalStorage`) and `AbortSignal`; proceed to Decision 1 (`useState` vs `useReducer` for Feature 4 `SavedLocation`), Feature 6 (`useEffect` fetching), Feature 7 (Error Boundary), and Feature 8 (unit tests).

## 2026-12-08 — Added save/remove/per-item refetch (`useLocationStates` & `SavedLocations`)

- **Did:** Student implemented explicit "Save to list", remove, and per-item refresh with per-item `idle | loading | success | error` states across `src/hooks/useLocationStates.ts`, `src/utils/locationKey.ts`, `src/components/savedLocations/SavedLocations.tsx`, `src/types/weather.ts`, and `src/App.tsx`. Verified `tsc` (0 errors) and `oxlint` (0 errors, 4 `max-lines-per-function` warnings).
- **Options considered:** Decision 1 (`useState` vs `useReducer` for saved-locations collection + per-item fetch lifecycle); criteria: add/remove/refetch consistency, lifecycle clarity, isolated unit testability; reading: `docs/hooks.md` (`useState`, `useReducer`). Also answered student's question on applying the same unit-formatting and subcomponent pattern to `WeatherCard.tsx`.
- **Decision & justification:** Declined by student — chose `useState` (in `App.tsx` and `useLocationStates.ts`) without stating a reason yet. Justification still owed.
- **Concepts explained:** Passing `unit: Units` (`weatherUnit`) into `WeatherCard` for dynamic `°C`/`°F`, `km/h`/`mph`, `mm`/`in` labels; extracting a helper/subcomponent to keep `WeatherCard` under 50 lines; and aligning the data shape with `SavedLocation` in `docs/TASK.md`.
- **TODO:** Update `WeatherCard.tsx` to use `unit` prop and extract a small helper/subcomponent; record student's one-line justifications for `useState` vs `useReducer`, `useLocalStorage` custom-hook boundary, and `AbortSignal`; align `SavedLocation` shape with `TASK.md`; move search & refetch into `useEffect` (Feature 6); add Error Boundary (Feature 7) and unit tests (Feature 8).

## 2026-12-08 — Decision 1 justification & `useState` vs `useReducer` clarification

- **Did:** Recorded the student's justification for choosing `useState` for the saved-locations collection and per-item fetch states, and clarified how both `useState` and `useReducer` trigger React re-renders.
- **Options considered:** `useState` vs `useReducer` for managing the saved-locations collection and per-item `idle → loading → success/error` lifecycle; reading: `docs/hooks.md` (`useState`, `useReducer`).
- **Decision & justification:** Student chose `useState` — in their words: "because I need update virtualDom and useState then we update from set automatically rerender it."
- **Concepts explained:** Both `useState` (`setState`) and `useReducer` (`dispatch`) trigger React re-renders identically; the real difference is how state transitions are organized (direct setter calls vs a centralized pure `reducer(state, action)` function).
- **TODO:** Update `WeatherCard.tsx` for dynamic `unit` labels and smaller function size, align `SavedLocation` shape with `docs/TASK.md`, move search & per-item refetch into `useEffect` (Feature 6), add Error Boundary (Feature 7), and write unit tests (Feature 8).

## 2026-12-08 — `WeatherCard` units & compact mode refactor (full check)

- **Did:** Student added `UNIT_LABELS`, extracted `WeatherDetails`, added `unit` and `compact` props to `src/components/weatherCard/WeatherCard.tsx`, and reused `<WeatherCard compact />` inside `src/components/savedLocations/SavedLocations.tsx`. Ran `tsc` (0 errors), `oxlint` (0 errors, 3 `max-lines-per-function` warnings; `WeatherCard.tsx` now 0 warnings), and `oxfmt --check` (14 files).
- **Options considered:** Reusing `WeatherCard` with a `compact` prop inside saved location cards vs duplicating detail markup.
- **Decision & justification:** Student extracted `WeatherDetails` and added a `compact` mode to `WeatherCard` to reuse it across both the main view and saved-location cards.
- **Concepts explained:** Passing `unit={weatherUnit}` to the main `<WeatherCard />` in `src/App.tsx` (currently falling back to default `"metric"`).
- **TODO:** Pass `unit={weatherUnit}` in `src/App.tsx:72`; align `SavedLocation` shape with `docs/TASK.md`; move search & refetch into `useEffect` with cleanup (Feature 6); design & implement Error Boundary (Feature 7); plan & write unit tests (Feature 8); run `pnpm format:fix`.

## 2026-12-08 — Completed Feature 4 (`SavedLocation` model, `fetchForecast`, & `useLocations`)

- **Did:** Student aligned `SavedLocation` in `src/types/weather.ts` with `docs/TASK.md` (`id`, `name`, `latitude`, `longitude`, `units`, `weather: { tempC, code, fetchedAt }`, `status`, `error`), refactored `src/api/api.ts` with `URLSearchParams` and `fetchForecast`, added `serialize`/`deserialize` to `src/hooks/useLocalStorage.ts`, built `useLocations` in `src/hooks/useLocationStates.ts`, added `src/utils/temperature.ts` and `src/utils/weatherCode.ts`, and passed `unit={weatherUnit}` to `<WeatherCard>` in `src/App.tsx`. Verified `tsc` (0 errors) and `oxlint` (0 errors, 2 `max-lines-per-function` warnings).
- **Options considered:** Storing transient `status`/`error` in `localStorage` vs stripping them on `serialize` and reviving saved items as `status: "idle"`; refetching by city name vs by saved `latitude`/`longitude` via `fetchForecast`.
- **Decision & justification:** Student stripped transient fetch status/error via `toStored`/`revive` in `useLocations`, stored cached `tempC` via `toCelsius` / `fromCelsius`, and used `fetchForecast(latitude, longitude, 'metric')` for per-item refetch.
- **Concepts explained:** Minor spec alignment (`id: string` vs `id: number`), removing unused types/files before coverage checks, and checking understanding of why `revive` resets `status` to `"idle"`.
- **TODO:** Move search and per-item refetch into `useEffect` with cleanup (Feature 6), design & implement Error Boundary (Feature 7), plan & write Vitest + RTL unit tests (Feature 8), run `pnpm format:fix`, and deploy.

## 2026-12-09 — Feature 6 decision: `useEffect` fetching & per-item refetch in `useLocations`

- **Did:** Recorded the student's decision for Feature 6 (`useEffect` fetching and per-item refetch cleanup) and outlined the implementation steps for `src/App.tsx` and `src/hooks/useLocationStates.ts`.
- **Options considered:** Per-item refetch via (1) a `useEffect` inside each `LocationItem` card vs (2) a single `useEffect` inside `useLocations` with a `Map<number, AbortController>` ref. Criteria: preventing duplicate requests, cancelling on item removal/unmount, keeping UI separate from network logic. Reading: `docs/hooks.md` → _Basic Hooks_ (`useEffect`).
- **Decision & justification:** Student chose Option 2 (single `useEffect` inside `useLocations` with `AbortController`) — in their words: better performance with one `useEffect` instead of one per card, and keeping all network requests in one hook without mixing UI with networking.
- **Concepts explained:** Separating the unmount-cleanup `useEffect` from the `locations`-watching `useEffect` so starting one refetch doesn't abort another; checking `controller.signal.aborted` in `catch` and `finally`; and setting `loading = true` in the event handler rather than synchronously inside `useEffect` to satisfy `react/set-state-in-effect`.
- **TODO:** Student to implement `useEffect` fetching + cleanup in `src/App.tsx` and `src/hooks/useLocationStates.ts`, then review and verify with `tsc` and `oxlint`.

## 2026-12-09 — Feature 6 decision: `useEffect` fetching & per-item refetch in `useLocations`

- **Did:** Recorded the student's decision for Feature 6 (`useEffect` fetching and per-item refetch cleanup) and outlined the implementation steps for `src/App.tsx` and `src/hooks/useLocationStates.ts`.
- **Options considered:** Per-item refetch via (1) a `useEffect` inside each `LocationItem` card vs (2) a single `useEffect` inside `useLocations` with a `Map<number, AbortController>` ref. Criteria: preventing duplicate requests, cancelling on item removal/unmount, keeping UI separate from network logic. Reading: `docs/hooks.md` → _Basic Hooks_ (`useEffect`).
- **Decision & justification:** Student chose Option 2 (single `useEffect` inside `useLocations` with `AbortController`) — in their words: better performance with one `useEffect` instead of one per card, and keeping all network requests in one hook without mixing UI with networking.
- **Concepts explained:** Separating the unmount-cleanup `useEffect` from the `locations`-watching `useEffect` so starting one refetch doesn't abort another; checking `controller.signal.aborted` in `catch` and `finally`; and setting `loading = true` in the event handler rather than synchronously inside `useEffect` to satisfy `react/set-state-in-effect`.
- **TODO:** Student to implement `useEffect` fetching + cleanup in `src/App.tsx` and `src/hooks/useLocationStates.ts`, then review and verify with `tsc` and `oxlint`.

## 2026-12-09 — Completed Feature 6 (`useEffect` fetching & `AbortController` cleanup)

- **Did:** Student refactored search/select fetching in `src/App.tsx` into a `useEffect([request])` with `AbortController` + `AbortSignal.any([controller.signal, AbortSignal.timeout(10000)])` and refactored per-item refetch in `src/hooks/useLocationStates.ts` into a `useEffect([locations, patch])` backed by `useRef(new Map<number, AbortController>())` plus a dedicated unmount cleanup `useEffect`. Verified `tsc` (0 errors) and `oxlint` (0 errors, 3 `max-lines-per-function` warnings).
- **Options considered:** Student also asked about adding Google-style JSDoc comments across all functions; explained Google TypeScript Style Guide JSDoc conventions (no redundant `{type}` annotations, focus on exported functions/hooks) rather than bulk-editing all files for the student.
- **Decision & justification:** Implemented the previously logged Option 2 (`useEffect` inside `useLocations` with `AbortController` map) and `useEffect([request])` in `App.tsx`.
- **Concepts explained:** Google TypeScript JSDoc conventions (`/** ... */` without duplicating TS types, documenting exported APIs/hooks) and verifying `AbortSignal.any` + cleanup behavior.
- **TODO:** Optionally add concise JSDoc comments to key exported functions; proceed to Feature 7 (Error Boundary design decision & implementation) and Feature 8 (testing strategy decision & Vitest + RTL unit tests).

## 2026-12-09 — Completed Feature 6 (`useEffect` fetching & `AbortController` cleanup)

- **Did:** Student refactored search/select fetching in `src/App.tsx` into a `useEffect([request])` with `AbortController` + `AbortSignal.any([controller.signal, AbortSignal.timeout(10000)])` and refactored per-item refetch in `src/hooks/useLocationStates.ts` into a `useEffect([locations, patch])` backed by `useRef(new Map<number, AbortController>())` plus a dedicated unmount cleanup `useEffect`. Verified `tsc` (0 errors) and `oxlint` (0 errors, 3 `max-lines-per-function` warnings).
- **Options considered:** Student also asked about adding Google-style JSDoc comments across all functions; explained Google TypeScript Style Guide JSDoc conventions (no redundant `{type}` annotations, focus on exported functions/hooks) rather than bulk-editing all files for the student.
- **Decision & justification:** Implemented the previously logged Option 2 (`useEffect` inside `useLocations` with `AbortController` map) and `useEffect([request])` in `App.tsx`.
- **Concepts explained:** Google TypeScript JSDoc conventions (`/** ... */` without duplicating TS types, documenting exported APIs/hooks) and verifying `AbortSignal.any` + cleanup behavior.
- **TODO:** Optionally add concise JSDoc comments to key exported functions; proceed to Feature 7 (Error Boundary design decision & implementation) and Feature 8 (testing strategy decision & Vitest + RTL unit tests).

## 2026-12-09 — Feature 7 decision: Error Boundary design

- **Did:** Recorded the student's choices for Error Boundary placement and recovery and outlined the implementation plan for `ErrorBoundary` and the error test trigger.
- **Options considered:** Placement: (1A) wrap the whole app vs (1B) wrap only a subsection; Recovery: (2A) in-place state reset ("Try again") vs (2B) full page reload; error logging via `componentDidCatch` and a render-time test trigger button. Reading: `docs/README.md` → React Error Boundary link.
- **Decision & justification:** Declined by student — chose 1A (wrap whole app) and 2A (in-place "Try again" state reset) without giving a reason yet. Justification still owed.
- **Concepts explained:** Why Error Boundary is the single allowed class component (`getDerivedStateFromError` + `componentDidCatch`), why throwing inside `onClick` is not caught (must throw during render via state), and why keeping the trigger state inside the boundary lets "Try again" remount cleanly without re-throwing.
- **TODO:** Student to provide one-line justification for 1A + 2A and implement `ErrorBoundary` + test-trigger button, then verify with `tsc` and `oxlint`.

## 2026-12-09 — Completed Feature 7 (`ErrorBoundary` & `ErrorTestButton`)

- **Did:** Student created the class component `src/components/errorBoundary/ErrorBoundary.tsx` (`getDerivedStateFromError`, `componentDidCatch` with `console.error`, `role="alert"` fallback UI with `"Try again"` reset), created the functional trigger `src/components/errorBoundary/ErrorTestButton.tsx`, and wrapped `<Dashboard />` inside `<ErrorBoundary>` in `src/App.tsx`. Verified `pnpm verify:harness`, `tsc` (0 errors), and `oxlint` (0 errors; 0 warnings on the new files).
- **Options considered:** Presented Feature 8 (testing strategy): mocking network calls with (A) Vitest mocks (`vi.spyOn(globalThis, 'fetch')` / `vi.mock`) vs (B) MSW (Mock Service Worker); criteria: testing user-visible behavior (RTL + `userEvent`) vs implementation details, covering pure utils/state logic, custom hooks, UI states, and Error Boundary fallback, with no real network calls. Reading: `docs/README.md` → Vitest & React Testing Library links.
- **Decision & justification:** Implemented the previously logged 1A + 2A Error Boundary design (one-line justification for 1A + 2A still owed); Feature 8 testing strategy decision awaiting student's choice and justification.
- **Concepts explained:** Verified render-time error trigger inside a functional child component and clean remount recovery on `"Try again"`.
- **TODO:** Record student's one-line justifications for Error Boundary (1A + 2A) and Feature 8 testing strategy; write Vitest + RTL unit tests meeting ≥80% statement coverage (≥50% branch/function/line); run `pnpm format:fix`, commit, push, and deploy.

## 2026-12-09 — Feature 8 decision: Testing strategy (Vitest mocks)

- **Did:** Recorded the student's choice of Vitest mocks for network mocking in Feature 8 and outlined a behavior-focused test plan targeting the coverage thresholds in `vite.config.ts` (statements ≥80%, lines ≥80%, branches ≥50%, functions ≥50%).
- **Options considered:** Network mocking via (A) Vitest mocks (`vi.spyOn(globalThis, 'fetch')` / `vi.mock`) vs (B) MSW (Mock Service Worker); criteria: testing user-visible behavior (RTL + `userEvent`) vs implementation details, zero real network calls, covering utils, API, custom hooks, components, and Error Boundary. Reading: `docs/README.md` → Vitest & React Testing Library links.
- **Decision & justification:** Declined by student — chose Vitest mocks without giving a reason yet. Justification still owed.
- **Concepts explained:** Clarified that Vitest is the test runner used for unit, hook (`renderHook`), and component/integration (RTL + `userEvent`) tests, while Vitest mocks vs MSW only determines how `fetch` is intercepted; noted `console.error` spying for Error Boundary tests and `localStorage.clear()` in `beforeEach`.
- **TODO:** Student to provide one-line justification for Vitest mocks (and Error Boundary 1A + 2A), fix the starter heading in `src/App.test.tsx`, write unit/component/hook tests, verify `pnpm coverage` passes thresholds, then commit, push, and deploy.

## 2026-12-09 — Unit tests & coverage check (6 suites, 82 tests passing)

- **Did:** Student added 6 Vitest + RTL test suites (`src/tests/api.test.ts`, `useLocalStorage.test.ts`, `useLocationStates.test.ts`, `SearchBar.test.tsx`, `WeatherCard.test.tsx`, `SavedLocations.test.tsx` — 82 tests total, all passing with Vitest mocks). Ran `tsc` (0 errors), `oxlint` (0 errors), and `vitest --coverage`: 88.81% statements, 76.74% branches, 97.82% functions, 92.03% lines across the passing suites (`api.ts`, `SearchBar`, `WeatherCard`, `SavedLocations`, `useLocalStorage`, `useLocationStates` at 100% statements/lines). Only starter `src/App.test.tsx` still fails on the old heading text.
- **Options considered:** Completing Feature 8 by updating `src/App.test.tsx` (covering `App` + `Loader`) and adding `ErrorBoundary` / `ErrorTestButton` tests (plus optional `utils` tests for `weatherCode.ts` / `temperature.ts`).
- **Decision & justification:** Continuing with previously logged Vitest mocks choice (one-line justification for Vitest mocks and Error Boundary 1A + 2A still owed).
- **Concepts explained:** Why `pnpm coverage` skips printing the table when `App.test.tsx` fails, and which remaining files (`App.tsx`, `Loader.tsx`, `ErrorBoundary.tsx`, `ErrorTestButton.tsx`, `weatherCode.ts`) still need test coverage.
- **TODO:** Fix/expand `src/App.test.tsx` and add `ErrorBoundary` + `ErrorTestButton` tests; verify full `pnpm coverage` exits 0; record remaining justifications in `CHANGELOG.md`; run `pnpm format:fix`, commit, push, and deploy.

## 2026-12-09 — Completed Feature 8 (Full Vitest + RTL test suite & coverage)

- **Did:** Student added tests for `App` (`src/App.test.tsx`), `ErrorBoundary` (`src/tests/ErrorBoundary.test.tsx`), `ErrorTestButton` (`src/tests/ErrorTestButton.test.tsx`), `Loader` (`src/tests/Loader.test.tsx`), and `weatherIcon` (`src/tests/weatherIcon.test.ts`), alongside the existing 6 test suites (11 test files, 155 tests total — all passing with Vitest mocks and zero real network calls). Fixed one `eslint(no-unsafe-optional-chaining)` lint error on line 78 of `src/tests/ErrorBoundary.test.tsx`. Verified `pnpm coverage` (99.01% statements, 96.63% branches, 100% functions, 100% lines), `tsc` (0 errors), `oxlint` (0 errors), `oxfmt`, `pnpm verify:harness`, and `pnpm build`.
- **Options considered:** Testing strategy using Vitest mocks (`vi.spyOn(globalThis, 'fetch')` / `vi.mock`) vs MSW (Mock Service Worker), asserting user-visible behavior via RTL + `userEvent`.
- **Decision & justification:** Implemented the previously logged Vitest mocks choice; one-line justifications for Vitest mocks, Error Boundary (1A + 2A), and the `useLocalStorage` custom-hook boundary remain owed.
- **Concepts explained:** Why `ReturnType<typeof vi.spyOn>` loses argument types on generic `vi.spyOn` (fixable via `MockInstance<typeof console.error>`), and why `(boundaryCall?.[1] as Error).message` triggers `no-unsafe-optional-chaining` (safe access via `?.message`).
- **TODO:** Optionally record remaining one-line justifications in `CHANGELOG.md`, push branch `functional-components_Dj-Rom`, deploy the app, and open a PR into `functional-components` with the live link.

## 2026-12-09 — Aligned `SavedLocation.id` to `string` & final verification

- **Did:** Student aligned `SavedLocation.id` and `WeatherResponse.id` to `string` (`String(place.id)` in `src/api/api.ts`, `Map<string, AbortController>` and `typeof x?.id === 'string'` in `src/hooks/useLocationStates.ts`, and updated test fixtures in `src/tests/`). Verified `tsc` (0 errors), `oxlint` (0 errors), `oxfmt`, `pnpm coverage` (11 files, 155/155 tests passing; 99.01% statements, 96.63% branches, 100% functions, 100% lines), `pnpm build`, and `pnpm verify:harness`.
- **Options considered:** Final reconciliation of all task decision points before commit and push.
- **Decision & justification:**
  - `useState` vs `useReducer`: Student chose `useState` (justified in earlier entry).
  - `useEffect` fetching & cleanup: Student chose `AbortController` + single `useEffect` in `useLocations` (justified in earlier entry).
  - Custom-hook boundary (`useLocalStorage`): Declined by student — extracted generic `useLocalStorage<T>`, justification still owed.
  - Error Boundary design: Declined by student — chose 1A (wrap whole app) + 2A (in-place `"Try again"` reset), justification still owed.
  - Testing strategy: Declined by student — chose Vitest mocks, justification still owed.
- **Concepts explained:** Why changing `SavedLocation.id` from `number` to `string` flipped `{ id: 'x', name: 'Bad' }` from invalid to valid in `revive` tests (fixed to numeric invalid `id`).
- **TODO:** Deploy to Netlify (`pnpm build` → `dist`) and open a Pull Request from `functional-components_Dj-Rom` into `functional-components` with the live URL.
