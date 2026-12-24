# Feature Specification: Simple To-Do List

**Feature Branch**: `001-todo-list-app` (no git repository; directory name only)

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "Build a super simple To-Do List React application. Users can add tasks with non-empty titles, mark tasks as completed, filter tasks by status ("All", "Active", "Completed"), and delete tasks. Completed tasks remain visible until deleted. Out of scope: user authentication and multi-user sharing."

## Clarifications

### Session 2026-12-09

- Q: If the user has the to-do list open in two browser tabs at once, what should happen when a task is changed in one tab? → A: The other open tabs update automatically to show the change.
- Q: If the tasks saved in the browser can't be read when the app starts, what should the user be able to do? → A: The error screen offers a "Start fresh" button that clears the damaged data, after a confirmation step.
- Q: When a user types a task title longer than 200 characters, how should the app handle it? → A: Typing past 200 is allowed, a live counter shows the overflow, and submitting is blocked with a message.
- Q: When a user deletes a task, should they be able to undo it? → A: Delete immediately, and show an "Undo" notice for 5 seconds that restores the task to its original position.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Add tasks and see them in a list (Priority: P1)

A user opens the to-do list, types a task title, and submits it. The task appears in the list
immediately as an active (not completed) task. Titles that are empty or contain only whitespace
are rejected with a clear message.

**Why this priority**: Without adding and viewing tasks there is no to-do list; this alone is a
usable MVP for capturing things to do.

**Independent Test**: Open the app, add several tasks, and confirm each appears in the list in
the order added; attempt to add a blank title and confirm it is rejected.

**Acceptance Scenarios**:

1. **Given** an empty list, **When** the user enters "Buy milk" and submits, **Then** a task
   titled "Buy milk" appears in the list as active and the input is cleared.
2. **Given** the input contains only spaces, **When** the user submits, **Then** no task is
   added and the user sees a message that the title cannot be empty.
3. **Given** the user enters "  Call mom  " (leading/trailing spaces), **When** they submit,
   **Then** a task titled "Call mom" is added.
4. **Given** the list has no tasks, **When** the user views it, **Then** an empty-state message
   indicates there are no tasks yet.

---

### User Story 2 - Mark tasks as completed (Priority: P2)

A user marks a task as completed when it is done. The task stays in the list, visually
distinguished as completed. The user can also mark a completed task as active again if it was
marked by mistake.

**Why this priority**: Tracking completion is the core value of a to-do list after capturing
tasks.

**Independent Test**: Add a task, mark it completed, confirm it remains visible and is shown as
completed; toggle it back and confirm it is shown as active.

**Acceptance Scenarios**:

1. **Given** an active task, **When** the user marks it completed, **Then** the task remains in
   the list and is visibly indicated as completed.
2. **Given** a completed task, **When** the user marks it as not completed, **Then** the task is
   shown as active again.
3. **Given** a completed task, **When** time passes or other tasks are changed, **Then** the
   completed task remains visible until the user deletes it.

---

### User Story 3 - Filter tasks by status (Priority: P3)

A user switches between "All", "Active", and "Completed" views to focus on the tasks that
matter right now. The currently selected filter is clearly indicated.

**Why this priority**: Filtering improves focus once the list grows, but the list is usable
without it.

**Independent Test**: With a mix of active and completed tasks, select each filter and confirm
only matching tasks are shown.

**Acceptance Scenarios**:

1. **Given** 2 active and 1 completed task, **When** the user selects "All", **Then** all 3
   tasks are shown.
2. **Given** 2 active and 1 completed task, **When** the user selects "Active", **Then** only
   the 2 active tasks are shown.
3. **Given** 2 active and 1 completed task, **When** the user selects "Completed", **Then** only
   the 1 completed task is shown.
4. **Given** the "Active" filter is selected, **When** the user marks a visible task completed,
   **Then** that task disappears from the current view but still exists under "All" and
   "Completed".
5. **Given** a filter with no matching tasks, **When** the user selects it, **Then** an
   empty-state message specific to that filter is shown.
6. **Given** the app is opened, **When** no filter has been chosen, **Then** "All" is selected
   by default.

---

### User Story 4 - Delete tasks (Priority: P3)

A user removes a task they no longer need, whether it is active or completed. A brief "Undo"
option protects against accidental deletions.

**Why this priority**: Deletion keeps the list tidy and is the only way completed tasks leave
the list, but it is not required to capture and complete tasks.

**Independent Test**: Add tasks, delete one active and one completed task, and confirm both are
removed from every filter view.

**Acceptance Scenarios**:

1. **Given** a task in the list, **When** the user deletes it, **Then** it is removed from the
   list and does not appear under any filter.
2. **Given** a completed task, **When** the user deletes it, **Then** it is removed.
3. **Given** the last remaining task, **When** the user deletes it, **Then** the empty-state
   message is shown.
4. **Given** a task was just deleted, **When** the user selects "Undo" within 5 seconds,
   **Then** the task is restored with its original title, completion status, and position.
5. **Given** a task was just deleted, **When** 5 seconds pass without "Undo", **Then** the
   notice disappears and the deletion is permanent.

---

### Edge Cases

- Empty or whitespace-only titles are rejected; no task is created.
- Titles longer than 200 characters (typed or pasted) are kept in the input in full; a live
  character counter shows the overflow, and submitting is blocked with a message stating the
  limit until the title is shortened.
- Duplicate titles are allowed; each is a separate task.
- Titles containing special characters, emoji, or markup-like text are displayed literally as
  typed (never interpreted).
- Rapidly adding many tasks (e.g., 500) keeps the list responsive.
- If previously saved tasks cannot be read (corrupted or incompatible), the user sees an error
  screen explaining their saved list could not be loaded, rather than a broken or partially
  loaded list. The screen offers a "Start fresh" action; only after the user confirms is the
  damaged data cleared and an empty list shown. If the user cancels, nothing is cleared.
- If the browser's local storage is unavailable, the user is clearly informed at startup that
  tasks cannot be saved.
- If the list is open in two or more tabs, a change made in one tab (add, toggle, delete)
  appears in the other open tabs automatically, without a reload; no tab's change is lost.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to add a task by entering a title and submitting it (via a
  button or pressing Enter).
- **FR-002**: System MUST trim leading and trailing whitespace from titles and MUST reject titles
  that are empty after trimming, showing an inline validation message.
- **FR-003**: System MUST NOT truncate input; it MUST show a live character counter (e.g.,
  "205/200") that indicates when the trimmed title exceeds 200 characters, and MUST block
  submission of such titles with an inline validation message stating the limit.
- **FR-004**: Newly added tasks MUST be active (not completed) and MUST appear at the end of the
  list; tasks are displayed in the order they were created.
- **FR-005**: Users MUST be able to toggle any task between active and completed.
- **FR-006**: Completed tasks MUST remain in the list, visually distinguished from active tasks,
  until explicitly deleted.
- **FR-007**: Users MUST be able to filter the list by "All", "Active", or "Completed"; "All" is
  the default, and the selected filter MUST be clearly indicated.
- **FR-008**: Users MUST be able to delete any task, active or completed; the task is removed
  from the list immediately, without a confirmation prompt.
- **FR-008a**: After a deletion, the system MUST show a "Task deleted" notice with an "Undo"
  action for 5 seconds. Undo MUST restore the task with its original title, completion status,
  and position. Only the most recent deletion can be undone: a new deletion replaces the
  previous notice and makes the earlier deletion permanent. The notice MUST be reachable by
  keyboard and announced to assistive technologies.
- **FR-009**: System MUST show a count of active tasks remaining (e.g., "2 items left").
- **FR-010**: System MUST show an empty-state message when the current view has no tasks.
- **FR-011**: System MUST preserve the user's tasks across page reloads and browser restarts on
  the same device and browser.
- **FR-011a**: When the list is open in multiple tabs of the same browser, changes made in one
  tab MUST appear in all other open tabs automatically within 1 second, without a reload; each
  tab's selected filter stays independent.
- **FR-012**: System MUST verify at startup that saved tasks are valid and that saving is
  possible, and MUST show a clear error message instead of a partially working list if either
  check fails.
- **FR-012a**: When saved tasks fail validation at startup, the error screen MUST offer a
  "Start fresh" action that requires explicit confirmation before clearing the saved data;
  the system MUST NOT clear or overwrite saved data without that confirmation.
- **FR-013**: All actions (add, toggle, filter, delete) MUST be operable using only a keyboard,
  and controls MUST have accessible names for assistive technologies.
- **FR-014**: Task titles MUST be displayed as plain text exactly as entered (after trimming).

### Key Entities

- **Task**: A single to-do item. Attributes: unique identifier, title (1–200 characters,
  trimmed), completion status (active or completed), creation time (used for ordering).
- **Filter**: The current view selection — one of "All", "Active", or "Completed". Determines
  which tasks are shown; does not change task data.

### Requirements Traceability Matrix

Each row links one acceptance scenario to the functional requirements it verifies. Scenario IDs
use the form `US<story>-AS<scenario>`. For example, `US1-AS2` is User Story 1, Acceptance
Scenario 2.

| User Story                    | Priority | Acceptance Scenario                                              | Functional Requirements |
| ----------------------------- | -------- | ---------------------------------------------------------------- | ----------------------- |
| US1 - Add tasks and see them  | P1       | US1-AS1: "Buy milk" is added as active; input is cleared         | FR-001, FR-004          |
|                               |          | US1-AS2: A whitespace-only title is rejected with a message      | FR-002                  |
|                               |          | US1-AS3: "  Call mom  " is saved as "Call mom"                   | FR-002, FR-014          |
|                               |          | US1-AS4: An empty list shows the empty-state message             | FR-010                  |
| US2 - Mark tasks as completed | P2       | US2-AS1: A completed task stays and looks completed              | FR-005, FR-006          |
|                               |          | US2-AS2: A completed task can be made active again               | FR-005                  |
|                               |          | US2-AS3: A completed task stays visible until deleted            | FR-006                  |
| US3 - Filter tasks by status  | P3       | US3-AS1: "All" shows every task                                  | FR-007                  |
|                               |          | US3-AS2: "Active" shows only active tasks                        | FR-007                  |
|                               |          | US3-AS3: "Completed" shows only completed tasks                  | FR-007                  |
|                               |          | US3-AS4: Completing a task under "Active" hides it there         | FR-005, FR-007          |
|                               |          | US3-AS5: A filter with no matches shows its own empty state      | FR-007, FR-010          |
|                               |          | US3-AS6: "All" is selected by default                            | FR-007                  |
| US4 - Delete tasks            | P3       | US4-AS1: A deleted task is gone from every filter                | FR-008                  |
|                               |          | US4-AS2: A completed task can be deleted                         | FR-008                  |
|                               |          | US4-AS3: Deleting the last task shows the empty state            | FR-008, FR-010          |
|                               |          | US4-AS4: Undo within 5 seconds restores the task in place        | FR-008a                 |
|                               |          | US4-AS5: After 5 seconds the notice goes and the delete is final | FR-008a                 |

These requirements have no acceptance scenario of their own. They are covered by the Edge Cases
and Success Criteria instead:

| Functional Requirement                 | Related User Stories | Where it is specified                                   |
| -------------------------------------- | -------------------- | ------------------------------------------------------- |
| FR-003 (200-character limit)           | US1                  | Edge Cases: titles longer than 200 characters           |
| FR-009 (items-left count)              | US1, US2, US4        | Requirement only                                        |
| FR-011 (persist across reloads)        | All                  | SC-004                                                  |
| FR-011a (sync across tabs)             | All                  | Edge Cases: list open in two or more tabs               |
| FR-012 (startup checks)                | All                  | Edge Cases: saved tasks unreadable; storage unavailable |
| FR-012a ("Start fresh")                | All                  | Edge Cases: saved tasks unreadable                      |
| FR-013 (keyboard and accessible names) | All                  | SC-006                                                  |

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time user can add a task, complete it, and delete it in under 30 seconds
  without instructions.
- **SC-002**: Added, toggled, and deleted tasks are reflected on screen within 100 milliseconds
  as perceived by the user, with lists of up to 500 tasks.
- **SC-003**: 100% of blank or whitespace-only submissions are rejected with a visible message.
- **SC-004**: 100% of tasks and their completion states are still present after reloading the
  page.
- **SC-005**: Each filter shows exactly the tasks matching its status in 100% of tested
  combinations of active and completed tasks.
- **SC-006**: Every action in the app can be completed using only a keyboard.

## Assumptions

- Single user on a single device and browser; tasks are stored locally on that device and are
  not synchronized elsewhere.
- User authentication and multi-user sharing are out of scope (per the feature description).
- Editing a task's title after creation is out of scope; users can delete and re-add instead.
- Bulk actions (e.g., "clear all completed", "mark all complete"), due dates, priorities,
  categories, and reordering are out of scope.
- Deletion does not require a confirmation prompt; the 5-second undo is the safety net. Undo is
  not available after the page is reloaded or closed.
- The selected filter does not need to be remembered across page reloads; it resets to "All".
- A 200-character title limit is a reasonable default for a simple to-do item.
- The app targets current versions of major desktop and mobile browsers.

## Test & Requirement Traceability

Each row maps one Playwright `test()` block to the user story and functional requirements it
verifies. Every test runs in Chromium, Firefox, and WebKit. "Foundational" and "Cross-cutting
(Polish)" follow the phase names in `tasks.md`: those tests belong to no single user story.

| User Story             | Functional Requirements                         | E2E Test File                    | Test Case Title                                                      |
| ---------------------- | ----------------------------------------------- | -------------------------------- | -------------------------------------------------------------------- |
| Foundational           | FR-012, FR-012a                                 | `e2e/startup.spec.ts`            | unreadable saved data shows the error screen; Cancel keeps data      |
| Foundational           | FR-012a                                         | `e2e/startup.spec.ts`            | Start fresh with confirmation yields an empty list                   |
| Foundational           | FR-012                                          | `e2e/startup.spec.ts`            | blocked storage shows the storage-unavailable screen                 |
| US1                    | FR-010                                          | `e2e/us1-add-tasks.spec.ts`      | shows the empty state on first visit                                 |
| US1                    | FR-001, FR-004, FR-009                          | `e2e/us1-add-tasks.spec.ts`      | adds a task as active and clears the input                           |
| US1                    | FR-002                                          | `e2e/us1-add-tasks.spec.ts`      | rejects a whitespace-only title                                      |
| US1                    | FR-002, FR-014                                  | `e2e/us1-add-tasks.spec.ts`      | trims surrounding spaces                                             |
| US1                    | FR-003                                          | `e2e/us1-add-tasks.spec.ts`      | blocks a pasted 205-character title without truncating it            |
| US1                    | FR-011                                          | `e2e/us1-add-tasks.spec.ts`      | keeps tasks after reload (FR-011)                                    |
| US1                    | FR-011a                                         | `e2e/us1-add-tasks.spec.ts`      | shows added tasks in another open tab (FR-011a)                      |
| US1                    | FR-014                                          | `e2e/us1-add-tasks.spec.ts`      | displays markup-like titles literally (FR-014)                       |
| US2                    | FR-005, FR-006, FR-009                          | `e2e/us2-complete-tasks.spec.ts` | completed tasks stay visible and are marked                          |
| US2                    | FR-005, FR-009                                  | `e2e/us2-complete-tasks.spec.ts` | a completed task can be marked active again                          |
| US2                    | FR-006, FR-011                                  | `e2e/us2-complete-tasks.spec.ts` | completed tasks remain after other changes and a reload              |
| US2                    | FR-005, FR-011a                                 | `e2e/us2-complete-tasks.spec.ts` | completion is reflected in another open tab                          |
| US3                    | FR-007                                          | `e2e/us3-filter-tasks.spec.ts`   | "All" is selected by default and shows all tasks                     |
| US3                    | FR-007                                          | `e2e/us3-filter-tasks.spec.ts`   | "Active" shows only active tasks                                     |
| US3                    | FR-007                                          | `e2e/us3-filter-tasks.spec.ts`   | "Completed" shows only completed tasks                               |
| US3                    | FR-005, FR-007                                  | `e2e/us3-filter-tasks.spec.ts`   | completing a task under Active hides it there but keeps it elsewhere |
| US3                    | FR-007, FR-010                                  | `e2e/us3-filter-tasks.spec.ts`   | an empty filter shows its own empty-state message                    |
| US3                    | FR-007, FR-011a                                 | `e2e/us3-filter-tasks.spec.ts`   | the filter resets to "All" after reload and is independent per tab   |
| US4                    | FR-008                                          | `e2e/us4-delete-tasks.spec.ts`   | deletes an active task from every view                               |
| US4                    | FR-008                                          | `e2e/us4-delete-tasks.spec.ts`   | deletes a completed task                                             |
| US4                    | FR-008, FR-010                                  | `e2e/us4-delete-tasks.spec.ts`   | shows the empty state after the last task is deleted                 |
| US4                    | FR-008a                                         | `e2e/us4-delete-tasks.spec.ts`   | Undo within 5 seconds restores position and state                    |
| US4                    | FR-008a, FR-011                                 | `e2e/us4-delete-tasks.spec.ts`   | the deletion becomes permanent after 5 seconds                       |
| US4                    | FR-008, FR-008a, FR-011a                        | `e2e/us4-delete-tasks.spec.ts`   | deletion and undo are reflected in another open tab                  |
| Cross-cutting (Polish) | FR-001, FR-005, FR-007, FR-008, FR-008a, FR-013 | `e2e/accessibility.spec.ts`      | every action works with the keyboard alone (FR-013, SC-006)          |
| Cross-cutting (Polish) | FR-001, FR-005, FR-008 (SC-002)                 | `e2e/performance.spec.ts`        | toggle, add, and delete each reflect on screen within 100 ms         |
| Cross-cutting (Polish) | FR-011                                          | `e2e/save-error.spec.ts`         | a failed save shows a non-blocking alert and keeps the list usable   |

### Source Code Traceability

Each row maps one file in `src/` to the user stories, functional requirements, and `tasks.md`
task IDs that created or changed it. "Setup" and "Foundational" are `tasks.md` phases, not user
stories. T087 is the lint and coverage pass, and T088 is the end-to-end test pass. Both changed
source files to fix problems they found.

| Source File (`src/...`)                 | Key Exports / Components                                                                                         | User Story                       | Functional Requirements                                                 | Task IDs                           |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------- | ---------------------------------- |
| `src/components/App.tsx`                | `App`                                                                                                            | Foundational, US1, US2, US3, US4 | FR-001, FR-005, FR-007, FR-008, FR-008a, FR-009, FR-010, FR-012, FR-013 | T031, T051, T060, T069, T082, T087 |
| `src/components/EmptyState.tsx`         | `EmptyState`                                                                                                     | US1, US3                         | FR-010                                                                  | T050, T068                         |
| `src/components/FilterBar.tsx`          | `FilterBar`                                                                                                      | US3                              | FR-007, FR-013                                                          | T067                               |
| `src/components/ItemsLeft.tsx`          | `ItemsLeft`                                                                                                      | US1                              | FR-009                                                                  | T050                               |
| `src/components/SaveErrorAlert.tsx`     | `SaveErrorAlert`                                                                                                 | Foundational                     | FR-011                                                                  | T029                               |
| `src/components/StartupErrorScreen.tsx` | `StartupErrorScreen`                                                                                             | Foundational                     | FR-012, FR-012a                                                         | T030                               |
| `src/components/TaskForm.tsx`           | `TaskForm`                                                                                                       | US1                              | FR-001, FR-002, FR-003, FR-013                                          | T048, T087                         |
| `src/components/TaskItem.tsx`           | `TaskItem`, `TaskActions`                                                                                        | US1, US2, US4                    | FR-005, FR-006, FR-008, FR-013, FR-014                                  | T049, T059, T080                   |
| `src/components/TaskList.tsx`           | `TaskList`                                                                                                       | US1, US2, US4                    | FR-004, FR-005, FR-008                                                  | T049, T059, T080                   |
| `src/components/UndoNotice.tsx`         | `UndoNotice`                                                                                                     | US4                              | FR-008a, FR-013                                                         | T081, T087                         |
| `src/domain/filter.ts`                  | `Filter`, `FILTERS`, `filterTasks`, `countActive`                                                                | US1, US3                         | FR-007, FR-009                                                          | T046, T066                         |
| `src/domain/task.ts`                    | `TaskSchema`, `Task`, `StoredTasksSchema`, `StoredTasks`, `TaskDeps`, `createTask`                               | Foundational, US1                | FR-004, FR-011, FR-012                                                  | T021, T044, T087                   |
| `src/domain/tasksReducer.ts`            | `TasksAction`, `tasksReducer`                                                                                    | Foundational, US1, US2, US4      | FR-004, FR-005, FR-008, FR-008a, FR-011a                                | T027, T045, T057, T077             |
| `src/domain/title.ts`                   | `MAX_TITLE_LENGTH`, `titleLength`, `TitleSchema`, `ValidTitle`, `TitleError`, `TitleValidation`, `validateTitle` | US1                              | FR-002, FR-003, FR-014                                                  | T043, T087                         |
| `src/hooks/useFocusRequest.ts` †        | `FocusTarget`, `useFocusRequest`                                                                                 | US4                              | FR-008a, FR-013                                                         | T082                               |
| `src/hooks/useTasks.ts`                 | `UseTasksResult`, `useTasks`                                                                                     | Foundational, US1, US2, US4      | FR-001, FR-005, FR-008, FR-008a, FR-011, FR-011a                        | T028, T047, T058, T079             |
| `src/hooks/useUndoDelete.ts`            | `UNDO_TIMEOUT_MS`, `PendingDeletion`, `UndoDelete`, `useUndoDelete`                                              | US4                              | FR-008a                                                                 | T078                               |
| `src/main.tsx`                          | None (bootstrap entry point)                                                                                     | Foundational                     | FR-012                                                                  | T001, T032                         |
| `src/startup/config.ts`                 | `DEFAULT_STORAGE_KEY`, `AppConfig`, `ConfigResult`, `parseConfig`                                                | Foundational                     | FR-011, FR-012                                                          | T022                               |
| `src/startup/describeError.ts` †        | `describeError`                                                                                                  | Foundational                     | FR-012                                                                  | T024, T026                         |
| `src/startup/logger.ts`                 | `LogEventName`, `logEvent`                                                                                       | Foundational                     | FR-011, FR-012                                                          | T023                               |
| `src/startup/runStartupChecks.ts`       | `StartupFailure`, `StartupFailureReason`, `StartupResult`, `StartupEnv`, `runStartupChecks`                      | Foundational                     | FR-011, FR-012                                                          | T026                               |
| `src/state/taskStore.ts` †              | `TaskStoreState`, `TaskStore`, `TaskStoreOptions`, `createTaskStore`                                             | Foundational                     | FR-011, FR-011a, FR-012                                                 | T028, T088                         |
| `src/storage/subscribeToStorage.ts`     | `StorageSubscription`, `subscribeToStorage`                                                                      | Foundational                     | FR-011a                                                                 | T025                               |
| `src/storage/taskStorage.ts`            | `LoadResult`, `SaveResult`, `parseStoredValue`, `serializeTasks`, `saveTasks`, `probeStorage`                    | Foundational                     | FR-011, FR-012                                                          | T024                               |
| `src/styles.css`                        | None (stylesheet)                                                                                                | Setup                            | FR-003, FR-006, FR-013                                                  | T008                               |

† Not named in `tasks.md`. These files were split out while doing the listed tasks, as recorded in
`contracts/module-interfaces.md`. `state/taskStore.ts` holds the saving and cross-tab sync that
T028 planned to put in `useTasks`. T088 added its catch-up read of storage. `describeError.ts`
is a shared error-message helper used by the storage and startup code. `useFocusRequest.ts` is
the focus handling for T082.
