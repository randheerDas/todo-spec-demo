# Implementation Plan: Simple To-Do List

**Branch**: `001-todo-list-app` | **Date**: 2026-12-09 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-todo-list-app/spec.md`

## Summary

A single-screen, client-only to-do list: add tasks (trimmed, 1–200 characters, live counter),
toggle completion, filter All/Active/Completed, delete with a 5-second undo, and keep open tabs
in sync. Built with Vite + React + TypeScript (strict), no backend, no routing, no UI framework.
Tasks persist in localStorage as a versioned, Zod-validated envelope: loaded and validated by
fail-fast startup checks before React renders, saved after every change, and synced across tabs
through the browser `storage` event. All logic lives in pure, dependency-injected modules so the
suite can reach 100% coverage deterministically.

## Technical Context

**Language/Version**: TypeScript 5.x (strict), React 19, Node.js 22 LTS for tooling

**Primary Dependencies**: Vite, React, React DOM, Zod (runtime contracts). Dev: Vitest,
@vitest/coverage-v8, jsdom, React Testing Library, user-event, jest-dom, Playwright,
ESLint (typescript-eslint, react-hooks, jsx-a11y, react), Prettier

**Storage**: Browser localStorage, key `todo-app.tasks` (configurable via `VITE_STORAGE_KEY`),
versioned JSON envelope — see [contracts/storage-schema.md](./contracts/storage-schema.md)

**Testing**: Vitest (unit, contract, component with RTL) at 100% coverage; Playwright e2e on
Chromium, Firefox, WebKit, including a two-tab sync test

**Target Platform**: Current desktop and mobile versions of Chrome, Firefox, Safari, Edge;
deployed as static files

**Project Type**: Single-page web application (frontend only)

**Performance Goals**: UI updates within 100 ms for lists up to 500 tasks (SC-002); cross-tab
updates within 1 s (FR-011a)

**Constraints**: No backend API, no routing, no third-party UI framework, plain CSS; offline
capable after load (no network calls); keyboard-operable and screen-reader friendly (FR-013)

**Scale/Scope**: One user, one screen, ≤500 tasks, ~15 source modules

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Pre-research | Post-design |
|-----------|------|--------------|-------------|
| I. Code Quality | ESLint strict + Prettier, zero warnings; small single-purpose components; logic in pure functions/hooks | ✅ Planned | ✅ Reducer, validation, filtering, storage, startup are pure modules; components are thin |
| II. Strict Typing | `strict` + `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, etc.; no `any`/`!`/`@ts-ignore`; discriminated unions | ✅ Planned | ✅ All results/actions/states are discriminated unions ([module-interfaces](./contracts/module-interfaces.md)); branded `ValidTitle` |
| III. Contract-First | Schemas before code; types inferred; boundaries parsed; contract tests | ✅ Planned | ✅ Storage, config, UI and module contracts written in `contracts/`; Zod is single source of truth; contract test list defined |
| IV. 100% Coverage | 100% thresholds in CI; unit + component + contract + e2e; deterministic | ✅ Planned | ✅ `storage`, `crypto`, clock, id injected; fake timers for undo; only `src/main.tsx` excluded (justified) |
| V. Fail-Fast Startup | Config, browser APIs, persisted data checked before render; dedicated error screen; structured log | ✅ Planned | ✅ `runStartupChecks` returns union before `createRoot`; 4 failure reasons with error screen; invalid cross-tab data also fails fast |
| Tech constraints | Vite, Vitest, RTL, Playwright, Zod, ESLint; deps justified; accessible | ✅ | ✅ Only runtime deps: react, react-dom, zod — all ship types |
| Workflow gates | typecheck → lint → test+coverage → e2e → build | ✅ | ✅ Scripts defined in [quickstart.md](./quickstart.md) |

**Result**: PASS — no violations; Complexity Tracking not needed.

## Project Structure

### Documentation (this feature)

```text
specs/001-todo-list-app/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   ├── storage-schema.md     # Persisted localStorage format
│   ├── ui-contract.md        # Accessible roles/names used by tests
│   └── module-interfaces.md  # Public TypeScript signatures
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 output (/speckit-tasks — not created here)
```

### Source Code (repository root)

```text
index.html
package.json
tsconfig.json / tsconfig.node.json
vite.config.ts            # includes Vitest config + coverage thresholds (100%)
playwright.config.ts
eslint.config.js
.prettierrc

src/
├── main.tsx                     # Bootstrap: runStartupChecks → render App or StartupErrorScreen
├── styles.css
├── domain/
│   ├── task.ts                  # Zod schemas (Task, StoredTasks), createTask
│   ├── title.ts                 # validateTitle, MAX_TITLE_LENGTH, ValidTitle brand
│   ├── filter.ts                # Filter type, filterTasks, countActive
│   └── tasksReducer.ts          # Pure reducer + TasksAction union
├── storage/
│   ├── taskStorage.ts           # parseStoredValue, serializeTasks, saveTasks, probeStorage
│   └── subscribeToStorage.ts    # storage-event listener for a key
├── startup/
│   ├── config.ts                # Config schema from import.meta.env
│   ├── runStartupChecks.ts      # Ordered fail-fast checks → StartupResult
│   └── logger.ts                # Structured console.error wrapper
├── hooks/
│   ├── useTasks.ts              # reducer + persist-on-change + cross-tab sync + undo
│   └── useUndoDelete.ts         # single pending deletion with 5 s timer
└── components/
    ├── App.tsx
    ├── TaskForm.tsx             # input, live counter, validation alert
    ├── FilterBar.tsx
    ├── TaskList.tsx
    ├── TaskItem.tsx
    ├── ItemsLeft.tsx
    ├── EmptyState.tsx
    ├── UndoNotice.tsx
    ├── SaveErrorAlert.tsx
    └── StartupErrorScreen.tsx   # reason messages + Start fresh confirm dialog

tests/
├── unit/                        # domain, storage, startup, hooks
├── contract/                    # storage-schema & config contract tests
└── component/                   # RTL tests per component + App integration

e2e/                             # Playwright specs per user story, multi-tab, startup errors
```

**Structure Decision**: Single frontend project at the repository root (no backend per user
direction). Code is layered `domain` → `storage`/`startup` → `hooks` → `components`; lower layers
never import from higher ones, keeping the pure core independently testable.

## Key Design Decisions

Details and alternatives are in [research.md](./research.md).

1. **Load on startup**: `main.tsx` runs `runStartupChecks({ importMetaEnv, storage, crypto })`
   before rendering. `ok` → `<App initialTasks config />`; `error` → `<StartupErrorScreen>` and a
   structured log. Never both.
2. **Save on change**: `useTasks` writes the serialized envelope in an effect whenever `tasks`
   changes (skipping the initial mount, and skipping writes caused by a cross-tab
   `replaceAll`). A failed write shows `SaveErrorAlert` and logs `save-failed`.
3. **Cross-tab sync**: `subscribeToStorage(key, handler)` → parsed value → `replaceAll`; invalid
   data → `syncError` → App renders the `saved-data-invalid` error screen.
4. **Undo**: `useUndoDelete` holds one `{ task, index }` for 5 s; `restore` reinserts at the
   clamped index; the timer is cleared on unmount.
5. **IDs and time**: `crypto.randomUUID()` and `new Date()` are injected for deterministic tests.

## Risks

| Risk | Mitigation |
|------|------------|
| Simultaneous writes from two tabs (last write wins) | Single human user makes it practically unreachable; documented in research R5 |
| Storage quota exceeded | Write failure surfaced via alert + log; 500 tasks ≈ 150 KB, far below quotas |
| 100% branch coverage on effects/timers | Dependency injection + fake timers; logic kept out of JSX |
| Safari private mode / blocked storage | Startup probe detects it and shows the storage-unavailable screen |

## Complexity Tracking

No constitution violations; nothing to justify.
