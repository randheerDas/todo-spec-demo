---

description: "Task list for the Simple To-Do List feature"
---

# Tasks: Simple To-Do List

**Input**: Design documents from `/specs/001-todo-list-app/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: INCLUDED. Constitution Principle IV requires test-first development and 100% coverage
(unit, component, contract, e2e). Within each phase, write the test tasks first and confirm they
FAIL before starting the matching implementation tasks.

**Organization**: Tasks are grouped by user story so each story can be implemented and tested on
its own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story the task belongs to (US1–US4)
- Paths are relative to the repository root (single frontend project, per plan.md)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and tooling that enforces the constitution's quality gates

- [X] T001 Scaffold the Vite React + TypeScript project at the repo root (`package.json`, `index.html`, `src/`), install runtime deps `react`, `react-dom`, `zod` and dev deps `vitest`, `@vitest/coverage-v8`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `@playwright/test`, `eslint`, `typescript-eslint`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`, `prettier`; remove the template's demo files from `src/`
- [X] T002 Configure `tsconfig.json` and `tsconfig.node.json` with `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `noUnusedLocals`, `noUnusedParameters` (constitution Principle II), including `src/`, `tests/`, `e2e/`
- [X] T003 [P] Configure ESLint flat config in `eslint.config.js` with `typescript-eslint` `strictTypeChecked` + `stylisticTypeChecked`, react-hooks, jsx-a11y, and `react/no-danger` as an error (research R10, R11); zero-warning mode
- [X] T004 [P] Add Prettier config in `.prettierrc` and `.prettierignore`
- [X] T005 Configure Vitest in `vite.config.ts`: jsdom environment, setup file `tests/setup.ts` (imports jest-dom matchers, clears localStorage after each test), V8 coverage over `src/**` excluding `src/main.tsx`, thresholds 100% for statements/branches/functions/lines (research R9)
- [X] T006 [P] Configure Playwright in `playwright.config.ts`: projects for Chromium, Firefox, WebKit; `webServer` runs `npm run dev`; tests in `e2e/`
- [X] T007 Add npm scripts in `package.json`: `dev`, `build`, `preview`, `typecheck` (`tsc --noEmit`), `lint` (ESLint + `prettier --check`), `test`, `test:cov`, `test:e2e`, matching the gate order in `specs/001-todo-list-app/quickstart.md`
- [X] T008 [P] Create base layout and theme in `src/styles.css` (plain CSS; visible focus outlines; strike-through for `[data-completed="true"]`; over-limit style for `[data-over-limit="true"]`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Task contract, persistence, cross-tab sync, fail-fast startup and the app shell that
every story builds on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Tests for Foundational ⚠️ (write first, must fail)

- [X] T009 [P] Contract tests for the persisted format in `tests/contract/storageSchema.test.ts` covering every accept/reject/round-trip case listed in `specs/001-todo-list-app/contracts/storage-schema.md` (fields per data-model.md `Task.id`, `Task.title`, `Task.completed`, `Task.createdAt`)
- [X] T010 [P] Contract tests for configuration in `tests/contract/config.test.ts`: default when `VITE_STORAGE_KEY` is absent, accepts a non-empty string, rejects empty/non-string (data-model.md `AppConfig.storageKey`)
- [X] T011 [P] Unit tests in `tests/unit/taskStorage.test.ts` for `parseStoredValue` (null → empty list; invalid JSON, wrong version, duplicate ids → `ok: false`), `serializeTasks`, `saveTasks` (success and `setItem` throwing), and `probeStorage` (works / throws)
- [X] T012 [P] Unit tests in `tests/unit/subscribeToStorage.test.ts`: handler called only for the configured key, receives `newValue` (including `null`), unsubscribe removes the listener
- [X] T013 [P] Unit tests in `tests/unit/runStartupChecks.test.ts` for every outcome of data-model.md `StartupResult` (ok with absent key, ok with stored tasks, `config-invalid`, `storage-unavailable` when storage is undefined or the probe throws, `crypto-unavailable`, `saved-data-invalid`), asserting check order and that `storageKey` is returned for `saved-data-invalid`
- [X] T014 [P] Unit tests in `tests/unit/logger.test.ts`: `logEvent` calls `console.error` with `{ event, ...fields }`
- [X] T015 [P] Unit tests in `tests/unit/tasksReducer.test.ts` for the `replaceAll` action (returns the given list; unknown action types are impossible by type)
- [X] T016 [P] Hook tests in `tests/unit/useTasks.test.ts` for the foundation behavior: no write on initial mount; writes after a state change; `saveError` true when `saveTasks` fails (and `save-failed` logged); a valid cross-tab `storage` event replaces tasks without echoing a write; `null` value → empty list; invalid value → `syncError` set; listener removed on unmount
- [X] T017 [P] Component tests in `tests/component/StartupErrorScreen.test.tsx`: heading and reason-specific alert text for all four reasons per `contracts/ui-contract.md`; "Start fresh" shown only for `saved-data-invalid`; confirm dialog (`alertdialog`) Cancel keeps data; confirm removes the storage key and calls the injected `reload`
- [X] T018 [P] Component tests in `tests/component/SaveErrorAlert.test.tsx`: renders the `alert` "Your changes could not be saved." only when `visible`
- [X] T019 [P] Component tests in `tests/component/App.shell.test.tsx`: renders heading "To-Do List" and an empty `list` "Tasks"; switches to `StartupErrorScreen` (`saved-data-invalid`) when `syncError` occurs; shows `SaveErrorAlert` when saving fails
- [X] T020 [P] E2E tests in `e2e/startup.spec.ts`: invalid stored JSON shows the error screen, Cancel keeps data, "Start fresh" + confirm yields an empty list; a context with storage blocked shows the storage-unavailable message (quickstart scenarios 10–11)

### Implementation for Foundational

- [X] T021 Implement `TaskSchema` and `StoredTasksSchema` (strict objects, `version: 1`, unique-id refinement) and inferred `Task`/`StoredTasks` types in `src/domain/task.ts`, per data-model.md `Task.id`, `Task.title`, `Task.completed`, `Task.createdAt` and `contracts/storage-schema.md`
- [X] T022 [P] Implement `parseConfig` with Zod in `src/startup/config.ts` per data-model.md `AppConfig.storageKey`
- [X] T023 [P] Implement `logEvent` structured logger in `src/startup/logger.ts`
- [X] T024 Implement `parseStoredValue`, `serializeTasks`, `saveTasks`, `probeStorage` in `src/storage/taskStorage.ts` per `contracts/module-interfaces.md` (depends on T021)
- [X] T025 [P] Implement `subscribeToStorage(target, key, handler)` returning an unsubscribe function in `src/storage/subscribeToStorage.ts`
- [X] T026 Implement `runStartupChecks` in `src/startup/runStartupChecks.ts` returning data-model.md `StartupResult` with checks in order config → storage probe → `crypto.randomUUID` → saved data (research R7; depends on T022, T024)
- [X] T027 Implement `tasksReducer` with the `TasksAction` union containing `replaceAll` in `src/domain/tasksReducer.ts` (later stories add actions)
- [X] T028 Implement `useTasks` foundation in `src/hooks/useTasks.ts`: `useReducer(tasksReducer, initialTasks)`, persist-on-change effect skipping the first render and sync-originated updates, `saveError` + `save-failed` log, cross-tab subscription → `replaceAll`, invalid incoming data → `syncError` (research R4, R5; depends on T024, T025, T027)
- [X] T029 [P] Implement `SaveErrorAlert` in `src/components/SaveErrorAlert.tsx`
- [X] T030 [P] Implement `StartupErrorScreen` in `src/components/StartupErrorScreen.tsx` with reason messages, "Start fresh" confirm `alertdialog`, injected `storage`, `storageKey`, `reload` per `contracts/ui-contract.md`
- [X] T031 Implement the `App` shell in `src/components/App.tsx`: props `initialTasks`, `config`, `storage`, `deps` (`newId`, `now`, `reload`); heading, empty task list region, `SaveErrorAlert`, and fallback to `StartupErrorScreen` on `syncError` (depends on T028–T030)
- [X] T032 Implement bootstrap in `src/main.tsx`: call `runStartupChecks({ importMetaEnv: import.meta.env, storage, crypto })` guarded by try/catch for storage access; on error log `startup-check-failed` and render only `StartupErrorScreen`; on ok render `App`; import `styles.css`; add a justified coverage-ignore comment (depends on T026, T031)

**Checkpoint**: The app boots, validates config/storage/saved data, shows the right error screen on
failure, and renders an empty list shell. All Phase 2 tests pass.

---

## Phase 3: User Story 1 - Add tasks and see them in a list (Priority: P1) 🎯 MVP

**Goal**: Users add tasks with valid titles and see them listed in creation order, persisted across
reloads and visible in other open tabs.

**Independent Test**: Add several tasks and confirm order; blank and over-200 titles are blocked;
reload keeps tasks; a second tab shows new tasks within 1 s (quickstart scenarios 1–3, 8, 9, 13).

### Tests for User Story 1 ⚠️ (write first, must fail)

- [X] T033 [P] [US1] Unit tests in `tests/unit/title.test.ts` for `validateTitle` covering every row of data-model.md "Title input" (empty, whitespace-only, trimming, exactly 200, 201, emoji counted as characters)
- [X] T034 [P] [US1] Unit tests in `tests/unit/createTask.test.ts` using injected `newId`/`now`: produces an active task with the given trimmed title and ISO `createdAt` that passes `TaskSchema`
- [X] T035 [P] [US1] Add `add` action tests to `tests/unit/tasksReducer.test.ts` (appends to the end, does not mutate input)
- [X] T036 [P] [US1] Unit tests in `tests/unit/countActive.test.ts` for `countActive`
- [X] T037 [P] [US1] Add `add` tests to `tests/unit/useTasks.test.ts` (new task persisted to storage)
- [X] T038 [P] [US1] Component tests in `tests/component/TaskForm.test.tsx`: submit via button and Enter; input cleared and focused after success; empty and too-long `alert` messages; live counter "`n`/200" with `data-over-limit` and `aria-describedby`; raw text never truncated; message cleared on change
- [X] T039 [P] [US1] Component tests in `tests/component/TaskList.test.tsx` and `tests/component/TaskItem.test.tsx`: `list` "Tasks" with one `listitem` per task in order; markup-like titles rendered literally (FR-014)
- [X] T040 [P] [US1] Component tests in `tests/component/ItemsLeft.test.tsx` ("1 item left" / "`n` items left", `status` role) and `tests/component/EmptyState.test.tsx` ("No tasks yet." for `all`)
- [X] T041 [P] [US1] Integration test in `tests/component/App.add.test.tsx`: add tasks through the UI, list and items-left update, tasks written to storage
- [X] T042 [P] [US1] E2E tests in `e2e/us1-add-tasks.spec.ts`: acceptance scenarios 1–4, 205-character paste blocked, reload persistence (FR-011), second page in the same context sees added task within 1 s (FR-011a), `<b>hi</b>` shown literally

### Implementation for User Story 1

- [X] T043 [P] [US1] Implement `MAX_TITLE_LENGTH`, branded `ValidTitle`, and `validateTitle` in `src/domain/title.ts` per data-model.md "Title input" and data-model.md `Task.title` (reuse the title rule from `TaskSchema` rather than duplicating it)
- [X] T044 [US1] Implement `createTask(title, { newId, now })` in `src/domain/task.ts` setting data-model.md `Task.id`, `Task.completed` (`false`), and `Task.createdAt` (depends on T043)
- [X] T045 [US1] Add the `add` action to `tasksReducer` in `src/domain/tasksReducer.ts`
- [X] T046 [P] [US1] Implement `countActive` in `src/domain/filter.ts`
- [X] T047 [US1] Add `add(title: ValidTitle)` to `useTasks` in `src/hooks/useTasks.ts` (depends on T044, T045)
- [X] T048 [P] [US1] Implement `TaskForm` in `src/components/TaskForm.tsx` (form "Add task", textbox "Task title", counter, "Add" button, validation `alert`) per `contracts/ui-contract.md`
- [X] T049 [P] [US1] Implement `TaskItem` (title as plain text, `data-completed` attribute) in `src/components/TaskItem.tsx` and `TaskList` in `src/components/TaskList.tsx`
- [X] T050 [P] [US1] Implement `ItemsLeft` in `src/components/ItemsLeft.tsx` and `EmptyState` in `src/components/EmptyState.tsx` (accepts a data-model.md `Filter` value; `all` message for now)
- [X] T051 [US1] Wire `TaskForm`, `TaskList`, `ItemsLeft`, `EmptyState` into `src/components/App.tsx` (depends on T047–T050)

**Checkpoint**: MVP — users can add and view tasks; persistence and cross-tab sync work for adds.

---

## Phase 4: User Story 2 - Mark tasks as completed (Priority: P2)

**Goal**: Users toggle tasks between active and completed; completed tasks stay visible.

**Independent Test**: Add a task, mark it completed, confirm it stays and is shown completed and the
count drops; toggle back (quickstart scenario 4).

### Tests for User Story 2 ⚠️ (write first, must fail)

- [X] T052 [P] [US2] Add `toggle` action tests to `tests/unit/tasksReducer.test.ts` (flips only the matching task; unknown id leaves state unchanged)
- [X] T053 [P] [US2] Add `toggle` tests to `tests/unit/useTasks.test.ts` (persisted after toggle)
- [X] T054 [P] [US2] Add checkbox tests to `tests/component/TaskItem.test.tsx`: `checkbox` named `Mark "<title>" as completed`, checked state mirrors `completed`, toggling calls `onToggle`, `data-completed` set
- [X] T055 [P] [US2] Integration test in `tests/component/App.toggle.test.tsx`: toggling updates row state and items-left; completed task remains listed
- [X] T056 [P] [US2] E2E tests in `e2e/us2-complete-tasks.spec.ts`: acceptance scenarios 1–3, persisted after reload, toggle reflected in a second page

### Implementation for User Story 2

- [X] T057 [US2] Add the `toggle` action to `tasksReducer` in `src/domain/tasksReducer.ts` (data-model.md `Task.completed` transition)
- [X] T058 [US2] Add `toggle(id)` to `useTasks` in `src/hooks/useTasks.ts`
- [X] T059 [US2] Add the completion `checkbox` and `onToggle` prop to `src/components/TaskItem.tsx` and pass it through `src/components/TaskList.tsx`
- [X] T060 [US2] Wire `toggle` into `src/components/App.tsx`

**Checkpoint**: Stories 1 and 2 both work independently.

---

## Phase 5: User Story 3 - Filter tasks by status (Priority: P3)

**Goal**: Users view All, Active, or Completed tasks; the selected filter is indicated.

**Independent Test**: With mixed tasks, each filter shows exactly the matching tasks, with
filter-specific empty states (quickstart scenario 5).

### Tests for User Story 3 ⚠️ (write first, must fail)

- [X] T061 [P] [US3] Unit tests in `tests/unit/filterTasks.test.ts` for `filterTasks` across all three values of data-model.md `Filter`, preserving order
- [X] T062 [P] [US3] Component tests in `tests/component/FilterBar.test.tsx`: `group` "Filter tasks", three buttons with `aria-pressed`, `onChange` called with the filter value
- [X] T063 [P] [US3] Add filter-specific messages to `tests/component/EmptyState.test.tsx` ("No active tasks.", "No completed tasks.")
- [X] T064 [P] [US3] Integration test in `tests/component/App.filter.test.tsx`: default "All"; each filter shows matching tasks; completing a task under "Active" removes it from view; items-left ignores the filter
- [X] T065 [P] [US3] E2E tests in `e2e/us3-filter-tasks.spec.ts`: acceptance scenarios 1–6; filter resets to "All" after reload; filters are independent per tab

### Implementation for User Story 3

- [X] T066 [US3] Implement the `Filter` type and `filterTasks` in `src/domain/filter.ts` per data-model.md `Filter`
- [X] T067 [P] [US3] Implement `FilterBar` in `src/components/FilterBar.tsx` per `contracts/ui-contract.md`
- [X] T068 [P] [US3] Add the `active` and `completed` messages to `src/components/EmptyState.tsx`
- [X] T069 [US3] Add per-tab filter state (default `all`, not persisted) and `FilterBar` to `src/components/App.tsx`, rendering `filterTasks` output (depends on T066–T068)

**Checkpoint**: Stories 1–3 work independently.

---

## Phase 6: User Story 4 - Delete tasks (Priority: P3)

**Goal**: Users delete any task immediately, with a 5-second Undo that restores it in place.

**Independent Test**: Delete an active and a completed task; both disappear from every filter; Undo
within 5 s restores position and state; after 5 s deletion is permanent (quickstart scenarios 6–7).

### Tests for User Story 4 ⚠️ (write first, must fail)

- [X] T070 [P] [US4] Add `delete` and `restore` action tests to `tests/unit/tasksReducer.test.ts` (restore inserts at index, clamps to list length, ignores an id already present)
- [X] T071 [P] [US4] Unit tests in `tests/unit/useUndoDelete.test.ts` with fake timers: holds one data-model.md `PendingDeletion.task` and `PendingDeletion.index`; clears after 5000 ms; a new deletion replaces the old one; `undo` returns the pending item and clears it; timer cleared on unmount
- [X] T072 [P] [US4] Add `remove`/`undo` tests to `tests/unit/useTasks.test.ts` (removed task deleted from storage; undo restores and persists; undo after expiry does nothing)
- [X] T073 [P] [US4] Add delete-button tests to `tests/component/TaskItem.test.tsx` (`button` named `Delete "<title>"` calls `onDelete`)
- [X] T074 [P] [US4] Component tests in `tests/component/UndoNotice.test.tsx`: `status` "Task deleted" with "Undo" button; hidden when no pending deletion
- [X] T075 [P] [US4] Integration test in `tests/component/App.delete.test.tsx`: delete active and completed tasks; empty state after last delete; Undo restores position/state and focuses the restored row; focus moves to next/previous row or the title input after delete
- [X] T076 [P] [US4] E2E tests in `e2e/us4-delete-tasks.spec.ts`: acceptance scenarios 1–5, deletion permanent after reload, deletion and undo reflected in a second page

### Implementation for User Story 4

- [X] T077 [US4] Add `delete` and `restore` actions to `tasksReducer` in `src/domain/tasksReducer.ts` (clamp per data-model.md `PendingDeletion.index`)
- [X] T078 [P] [US4] Implement `useUndoDelete` in `src/hooks/useUndoDelete.ts` (5 s timer, single pending item per data-model.md `PendingDeletion.task` and `PendingDeletion.index`)
- [X] T079 [US4] Add `remove`, `undo`, and `pendingDeletion` to `useTasks` in `src/hooks/useTasks.ts` (depends on T077, T078)
- [X] T080 [P] [US4] Add the delete button and `onDelete` prop to `src/components/TaskItem.tsx` and pass it through `src/components/TaskList.tsx`
- [X] T081 [P] [US4] Implement `UndoNotice` in `src/components/UndoNotice.tsx` per `contracts/ui-contract.md`
- [X] T082 [US4] Wire delete, `UndoNotice`, and focus management into `src/components/App.tsx` (depends on T079–T081)

**Checkpoint**: All four stories are complete and independently testable.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Cross-story quality, accessibility, performance, and gate verification

- [X] T083 [P] E2E keyboard-only journey in `e2e/accessibility.spec.ts` covering add, toggle, filter, delete, and undo without a mouse (FR-013, SC-006)
- [X] T084 [P] E2E performance check in `e2e/performance.spec.ts`: seed 500 tasks in storage, assert add/toggle/delete reflect on screen within 100 ms (SC-002)
- [X] T085 [P] E2E save-failure check in `e2e/save-error.spec.ts`: make `localStorage.setItem` throw after load and assert the "Your changes could not be saved." alert
- [X] T086 Review all components against Principle I size limits (functions ≤50 lines, components ≤200 lines) and split anything over, in `src/components/`
- [X] T087 Run `npm run typecheck`, `npm run lint`, `npm run test:cov` and fix every error, warning, or coverage gap until all thresholds are 100%
- [X] T088 Run `npm run test:e2e` and `npm run build`; fix failures
- [X] T089 Walk through every manual scenario in `specs/001-todo-list-app/quickstart.md` and record the results

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Setup; BLOCKS all user stories
- **User Stories (Phases 3–6)**: Depend on Foundational
- **Polish (Phase 7)**: Depends on all user stories

### User Story Dependencies

- **US1 (P1)**: Starts after Foundational; no story dependencies
- **US2 (P2)**: Needs a task to toggle, so its UI and e2e tests rely on US1's add flow (`TaskForm`, `TaskItem`, `TaskList`). Reducer/hook work (T052, T053, T057, T058) can start right after Foundational
- **US3 (P3)**: Integration and e2e tests need US1 (add) and US2 (toggle) to create mixed states. `filterTasks`, `FilterBar`, `EmptyState` messages can start after Foundational
- **US4 (P3)**: UI and e2e tests rely on US1 (add) and, for completed-task deletion, US2. Reducer and `useUndoDelete` work can start after Foundational

### Shared-file ordering

These files are extended by several stories; edits to each run in story order (US1 → US2 → US3 → US4):
`src/domain/tasksReducer.ts`, `src/hooks/useTasks.ts`, `src/components/App.tsx`,
`src/components/TaskItem.tsx`, `src/components/TaskList.tsx`, `src/domain/filter.ts`,
`src/components/EmptyState.tsx`, and their test files.

### Within Each Phase

- Tests are written first and must FAIL before implementation
- Domain → storage/startup → hooks → components → App wiring
- Run the phase's tests (and coverage) at each checkpoint

---

## Parallel Examples

### Foundational

```text
Tests together:  T009, T010, T011, T012, T013, T014, T015, T016, T017, T018, T019, T020
Then:            T021 → (T022, T023, T025 in parallel) → T024 → T026, T027 → T028
Components:      T029, T030 in parallel → T031 → T032
```

### User Story 1

```text
Tests together:  T033–T042
Implementation:  T043, T046, T048, T049, T050 in parallel → T044 → T045 → T047 → T051
```

### User Story 2

```text
Tests together:  T052–T056
Implementation:  T057 → T058 → T059 → T060
```

### User Story 3

```text
Tests together:  T061–T065
Implementation:  T066, T067, T068 in parallel → T069
```

### User Story 4

```text
Tests together:  T070–T076
Implementation:  T077, T078, T080, T081 in parallel → T079 → T082
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 Setup → Phase 2 Foundational
2. Phase 3 (US1): add and view tasks with persistence and cross-tab sync
3. **STOP and VALIDATE** with quickstart scenarios 1–3, 8, 9, 13 and all quality gates

### Incremental Delivery

1. Setup + Foundational → app boots with fail-fast checks
2. + US1 → MVP demo
3. + US2 → completion tracking
4. + US3 → filtering
5. + US4 → delete with undo
6. Polish → accessibility, performance, and full gate pass

Every increment MUST keep 100% coverage and pass all gates before moving on (constitution
Principle IV).

---

## Notes

- [P] tasks touch different files and have no dependencies on incomplete tasks
- Inject `storage`, `newId`, `now`, `reload`, and timers everywhere to keep tests deterministic
- No `any`, `!`, `@ts-ignore`, or unchecked `as`; coverage ignores only in `src/main.tsx`
- This folder is not a git repository; if one is initialized, commit after each checkpoint
