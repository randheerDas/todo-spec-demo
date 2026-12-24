# Contract: Internal Module Interfaces

Public TypeScript signatures of shared modules (Principle III). Types are inferred from the Zod
schemas in [../data-model.md](../data-model.md) wherever a schema exists.

> **Revision 2026-12-10 (implementation)**: persistence and cross-tab sync moved from the
> `useTasks` hook into a framework-free `taskStore` read through `useSyncExternalStore`, which avoids
> state updates inside effects and makes save-on-change synchronous and testable. Startup now
> returns the validated `storage` and an `newId` generator; the canonical title rule lives in
> `title.ts`; focus handling moved to `useFocusRequest`. Behavior is unchanged from the spec.

```ts
// src/domain/title.ts
export const MAX_TITLE_LENGTH = 200;
export function titleLength(text: string): number;             // code points; emoji = 1
export const TitleSchema: z.ZodType<string>;                    // trimmed, 1–200 characters
export type ValidTitle = string & z.$brand<"ValidTitle">;       // only produced by validateTitle
export type TitleError = "empty" | "too-long";
export type TitleValidation = { ok: true; title: ValidTitle } | { ok: false; error: TitleError };
export function validateTitle(raw: string): TitleValidation;

// src/domain/task.ts
export const TaskSchema;            // strict { id: uuid, title: TitleSchema, completed, createdAt: ISO Z }
export const StoredTasksSchema;     // strict { version: 1, tasks: Task[] with unique ids }
export type Task; export type StoredTasks;
export interface TaskDeps { newId: () => string; now: () => Date }
export function createTask(title: ValidTitle, deps: TaskDeps): Task;

// src/domain/filter.ts
export type Filter = "all" | "active" | "completed";
export const FILTERS: readonly Filter[];
export function filterTasks(tasks: readonly Task[], filter: Filter): readonly Task[];
export function countActive(tasks: readonly Task[]): number;

// src/domain/tasksReducer.ts  (returns the same array when nothing changes)
export type TasksAction =
  | { type: "replaceAll"; tasks: readonly Task[] }
  | { type: "add"; task: Task }
  | { type: "toggle"; id: string }
  | { type: "delete"; id: string }
  | { type: "restore"; task: Task; index: number };
export function tasksReducer(state: readonly Task[], action: TasksAction): readonly Task[];

// src/storage/taskStorage.ts
export type LoadResult = { ok: true; tasks: readonly Task[] } | { ok: false; detail: string };
export type SaveResult = { ok: true } | { ok: false; detail: string };
export function parseStoredValue(raw: string | null): LoadResult;
export function serializeTasks(tasks: readonly Task[]): string;
export function saveTasks(storage: Storage, key: string, tasks: readonly Task[]): SaveResult;
export function probeStorage(storage: Storage): boolean;

// src/storage/subscribeToStorage.ts
export function subscribeToStorage(args: {
  target: Pick<Window, "addEventListener" | "removeEventListener">;
  storage: Storage;                     // events from other storage areas are ignored
  key: string;
  onChange: (newValue: string | null) => void;   // null = key removed or area cleared
}): () => void;

// src/state/taskStore.ts
export interface TaskStoreState { tasks: readonly Task[]; saveError: boolean; syncError: string | null }
export interface TaskStore {
  readonly storage: Storage;
  readonly storageKey: string;
  getSnapshot(): TaskStoreState;
  subscribe(listener: () => void): () => void;   // first subscriber starts storage sync + catch-up
  dispatch(action: TasksAction): void;            // applies, saves, notifies (save on change)
}
export function createTaskStore(options: {
  storage: Storage; storageKey: string; initialTasks: readonly Task[];
  eventTarget: Pick<Window, "addEventListener" | "removeEventListener">;
}): TaskStore;

// src/startup/config.ts
export const DEFAULT_STORAGE_KEY = "todo-app.tasks";
export type AppConfig = { storageKey: string };
export function parseConfig(env: Readonly<Record<string, unknown>>):
  { ok: true; config: AppConfig } | { ok: false; detail: string };

// src/startup/logger.ts
export type LogEventName = "startup-check-failed" | "save-failed" | "sync-data-invalid";
export function logEvent(event: LogEventName, fields: Readonly<Record<string, unknown>>): void;

// src/startup/runStartupChecks.ts
export type StartupFailure =
  | { status: "error"; reason: "config-invalid" | "storage-unavailable" | "crypto-unavailable"; detail: string }
  | { status: "error"; reason: "saved-data-invalid"; detail: string; storage: Storage; storageKey: string };
export type StartupResult =
  | { status: "ok"; config: AppConfig; storage: Storage; initialTasks: readonly Task[]; newId: () => string }
  | StartupFailure;
export interface StartupEnv {
  importMetaEnv: Readonly<Record<string, unknown>>;
  getStorage: () => Storage | undefined;          // may throw (blocked site data)
  crypto: Partial<Pick<Crypto, "randomUUID">> | undefined;
}
export function runStartupChecks(env: StartupEnv): StartupResult;

// src/hooks/useUndoDelete.ts
export const UNDO_TIMEOUT_MS = 5000;
export interface PendingDeletion { task: Task; index: number }
export function useUndoDelete(): {
  pending: PendingDeletion | null;
  hold(deletion: PendingDeletion): void;          // replaces any earlier pending deletion
  take(): PendingDeletion | null;                 // returns and clears
};

// src/hooks/useTasks.ts
export function useTasks(store: TaskStore, deps: TaskDeps): TaskStoreState & {
  add(title: ValidTitle): void;
  toggle(id: string): void;
  remove(id: string): void;                       // deletes now, opens the undo window
  undo(): string | null;                          // restored task id, or null if none pending
  pendingDeletion: PendingDeletion | null;
};

// src/hooks/useFocusRequest.ts
export type FocusTarget = { kind: "task"; id: string } | { kind: "input" };
export function useFocusRequest(
  listRef: RefObject<HTMLUListElement | null>,
  inputRef: RefObject<HTMLInputElement | null>,
): (target: FocusTarget) => void;                 // missing row falls back to the input
```

Browser globals (`localStorage`, `crypto`, the clock, `location.reload`) are injected at
`src/main.tsx`, the only file excluded from coverage.
