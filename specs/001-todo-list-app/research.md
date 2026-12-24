# Research: Simple To-Do List

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-09

All Technical Context items were resolved from the user's stack direction (Vite + React +
TypeScript, localStorage, no backend, no routing, no UI framework), the constitution, and the
clarified spec. No NEEDS CLARIFICATION items remain.

## R1. Build tooling and language

- **Decision**: Vite (React + TypeScript template), React 19, TypeScript 5.x in strict mode,
  Node.js 22 LTS for tooling. Package manager: npm.
- **Rationale**: Mandated by the user; Vite gives a fast dev server and a static production
  build with no server component, matching "no backend API".
- **Alternatives considered**: Next.js / Remix (rejected: bring routing and server concerns
  the user excluded); Create React App (deprecated).

## R2. Runtime validation library for contracts

- **Decision**: Zod for every boundary schema (persisted tasks, config); TypeScript types are
  inferred with `z.infer`.
- **Rationale**: Constitution Principle III requires runtime-validated schemas as the single
  source of truth. Zod is small, dependency-free, ships its own types, and is not a UI
  framework, so it does not conflict with the user's "no third-party UI framework" constraint.
- **Alternatives considered**: Hand-written type guards (rejected: duplicate the type and the
  check, which Principle III forbids); Valibot (viable and smaller, but Zod is the library
  named in the constitution's Technology Constraints — switching would need an amendment).

## R3. State management

- **Decision**: A single pure reducer (`tasksReducer`) driven by `useReducer`, wrapped in a
  `useTasks` hook. Actions form a discriminated union (`add`, `toggle`, `delete`, `restore`,
  `replaceAll`).
- **Rationale**: Pure reducer is trivially unit-testable to 100% branch coverage; no global
  store library is needed for one list.
- **Alternatives considered**: Redux Toolkit / Zustand (rejected: unnecessary dependency for
  this scope); scattered `useState` (rejected: harder to test transitions exhaustively).

## R4. Persistence (load on startup, save on change)

- **Decision**: localStorage key `todo-app.tasks` holds a versioned JSON envelope
  `{ "version": 1, "tasks": Task[] }`. The full envelope is loaded and validated once at
  startup (before React renders) and written after every state change via an effect.
- **Rationale**: Matches the user's direction. A version field allows future migrations and
  lets startup checks reject incompatible data cleanly (FR-012, Principle V). Writing the
  whole list is cheap at ≤500 tasks (well under localStorage's ~5 MB limit: 500 × ~300 B).
- **Alternatives considered**: IndexedDB (rejected: async, more complex, unnecessary for this
  volume); one key per task (rejected: no atomic writes, harder cross-tab sync).

## R5. Cross-tab synchronization (FR-011a)

- **Decision**: Listen for the window `storage` event on the `todo-app.tasks` key. On an event,
  parse `newValue` against the schema and dispatch `replaceAll`. A `null` `newValue` (key
  removed) becomes an empty list. Invalid incoming data moves the app to the
  "saved data unreadable" error screen (fail fast, Principle V). Each tab's filter stays local.
- **Rationale**: The `storage` event is fired by browsers in every *other* same-origin tab when
  localStorage changes, typically within milliseconds, satisfying the 1-second target with no
  extra dependencies. It never fires in the writing tab, so there is no echo loop; writes of an
  identical value fire no event.
- **Alternatives considered**: `BroadcastChannel` (rejected: duplicates the data channel and
  can diverge from what is actually stored); polling (rejected: wasteful and slower).
- **Known limitation**: If two tabs change the list in the same few milliseconds, the later
  write wins. With a single human user this is not practically reachable; documented rather
  than engineered around.

## R6. Undo delete (FR-008a)

- **Decision**: `useUndoDelete` keeps at most one pending deletion `{ task, index }` in memory
  with a 5-second timer. The task is removed from state (and therefore storage) immediately.
  Undo dispatches `restore`, inserting at the original index clamped to the current list length.
  A new delete replaces the pending one. Pending undo is not persisted (lost on reload, per
  spec Assumptions). Undo in one tab propagates to others through normal sync.
- **Rationale**: Simple, deterministic, and testable with fake timers.
- **Alternatives considered**: Soft-delete flag persisted in storage (rejected: complicates the
  data model and filters for a 5-second feature).

## R7. Fail-fast startup checks (Principle V, FR-012, FR-012a)

- **Decision**: `main.tsx` calls `runStartupChecks()` before `createRoot().render()`. It returns
  a discriminated union:
  `{ status: "ok", config, initialTasks } | { status: "error", reason, detail }` where `reason` is
  one of `config-invalid`, `storage-unavailable`, `crypto-unavailable`, `saved-data-invalid`.
  Checks run in order: config schema → localStorage probe (write/read/remove a sentinel key) →
  `crypto.randomUUID` presence → saved data parse. On error, the app renders only
  `StartupErrorScreen` and logs `console.error` with a structured object
  `{ event: "startup-check-failed", reason, detail }`. Only `saved-data-invalid` offers the
  "Start fresh" action (with a confirm dialog) that removes the key and reloads.
- **Rationale**: Directly implements Principle V and the clarified recovery behavior.
- **Alternatives considered**: Lazy checks inside components (rejected: allows partially
  working UI, violating Principle V).

## R8. Configuration

- **Decision**: One config schema validated from `import.meta.env`: `VITE_STORAGE_KEY`
  (optional, non-empty string, default `todo-app.tasks`). No other env vars.
- **Rationale**: Gives the constitution's config check a concrete subject and lets e2e tests
  isolate storage keys, without inventing unneeded configuration.
- **Alternatives considered**: No config at all (rejected: the startup config check would be
  vacuous); more options (rejected: YAGNI).

## R9. Testing stack and 100% coverage

- **Decision**: Vitest with jsdom and `@vitest/coverage-v8` (thresholds 100% statements,
  branches, functions, lines); React Testing Library + `@testing-library/user-event` +
  `@testing-library/jest-dom`; Playwright (Chromium, Firefox, WebKit) for end-to-end tests,
  including a two-page test for cross-tab sync. Fake timers for undo expiry. The only
  coverage exclusion is `src/main.tsx` (bare bootstrap), justified inline.
- **Rationale**: Matches constitution Technology Constraints and Principle IV.
- **Alternatives considered**: Jest (rejected: extra config with Vite; Vitest shares Vite's
  transform pipeline); Cypress (rejected: weaker multi-tab support).

## R10. Linting, formatting, accessibility

- **Decision**: ESLint flat config with `typescript-eslint` `strictTypeChecked` +
  `stylisticTypeChecked`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`; Prettier.
  Styling uses a single plain CSS file (no UI framework, no CSS-in-JS library).
- **Rationale**: Principles I and II; jsx-a11y backs FR-013. Plain CSS honours "no third-party
  UI framework".
- **Alternatives considered**: Tailwind (rejected: user excluded third-party UI frameworks;
  adds build config for a one-screen app).

## R11. Rendering safety (FR-014)

- **Decision**: Titles are rendered only as React text children; `dangerouslySetInnerHTML` is
  banned via ESLint (`react/no-danger`).
- **Rationale**: React escapes text content, so markup-like titles display literally.
