import type { Task } from "../domain/task";
import { tasksReducer, type TasksAction } from "../domain/tasksReducer";
import { logEvent } from "../startup/logger";
import { subscribeToStorage } from "../storage/subscribeToStorage";
import { parseStoredValue, saveTasks, serializeTasks } from "../storage/taskStorage";

/**
 * Snapshot components read: the tasks plus save and sync error state.
 * @spec Foundational, FR-011, FR-011a (Tasks T028)
 */
export interface TaskStoreState {
  tasks: readonly Task[];
  /** True when the most recent save failed. */
  saveError: boolean;
  /** Set when another tab wrote data that fails the storage contract. */
  syncError: string | null;
}

/**
 * Subscribable task store, read through useSyncExternalStore.
 * @spec Foundational, FR-011, FR-011a (Tasks T028)
 */
export interface TaskStore {
  readonly storage: Storage;
  readonly storageKey: string;
  getSnapshot: () => TaskStoreState;
  subscribe: (listener: () => void) => () => void;
  /** Applies a local change and saves it (save on change). */
  dispatch: (action: TasksAction) => void;
}

/**
 * Storage, storage key, initial tasks, and event target for createTaskStore.
 * @spec Foundational, FR-011, FR-011a (Tasks T028)
 */
export interface TaskStoreOptions {
  storage: Storage;
  storageKey: string;
  initialTasks: readonly Task[];
  eventTarget: Pick<Window, "addEventListener" | "removeEventListener">;
}

/**
 * Holds the task list, persists every local change, and applies changes made in
 * other tabs (research R4, R5). Remote updates are never written back, so tabs don't echo.
 * @spec Foundational, FR-011, FR-011a, FR-012 (Tasks T028, T088)
 */
export function createTaskStore(options: TaskStoreOptions): TaskStore {
  const { storage, storageKey, eventTarget } = options;
  let state: TaskStoreState = { tasks: options.initialTasks, saveError: false, syncError: null };
  const listeners = new Set<() => void>();
  let stopListening: (() => void) | null = null;

  function setState(next: TaskStoreState): void {
    state = next;
    listeners.forEach((listener) => {
      listener();
    });
  }

  function dispatch(action: TasksAction): void {
    const tasks = tasksReducer(state.tasks, action);
    if (tasks === state.tasks) return;
    const saved = saveTasks(storage, storageKey, tasks);
    if (!saved.ok) logEvent("save-failed", { detail: saved.detail });
    setState({ ...state, tasks, saveError: !saved.ok });
  }

  function applyRemote(newValue: string | null): void {
    const loaded = parseStoredValue(newValue);
    if (loaded.ok) {
      setState({ ...state, tasks: loaded.tasks });
    } else {
      logEvent("sync-data-invalid", { detail: loaded.detail });
      setState({ ...state, syncError: loaded.detail });
    }
  }

  /** Applies a change another tab saved before this store started listening. */
  function catchUp(): void {
    const raw = storage.getItem(storageKey);
    if (raw !== null && raw !== serializeTasks(state.tasks)) applyRemote(raw);
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    if (stopListening === null) {
      stopListening = subscribeToStorage({
        target: eventTarget,
        storage,
        key: storageKey,
        onChange: applyRemote,
      });
      catchUp();
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0 && stopListening !== null) {
        stopListening();
        stopListening = null;
      }
    };
  }

  return { storage, storageKey, getSnapshot: () => state, subscribe, dispatch };
}
