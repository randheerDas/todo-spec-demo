import { useSyncExternalStore } from "react";
import { createTask, type TaskDeps } from "../domain/task";
import type { ValidTitle } from "../domain/title";
import type { TaskStore, TaskStoreState } from "../state/taskStore";
import { useUndoDelete, type PendingDeletion } from "./useUndoDelete";

/**
 * Task state plus the add, toggle, remove, and undo actions.
 * @spec Foundational, US1, US2, US4, FR-001, FR-005, FR-008, FR-008a (Tasks T028, T047, T058, T079)
 */
export interface UseTasksResult extends TaskStoreState {
  add: (title: ValidTitle) => void;
  toggle: (id: string) => void;
  /** Deletes immediately and opens the 5-second undo window. */
  remove: (id: string) => void;
  /** Restores the pending deletion; returns the restored task's id, or null if none. */
  undo: () => string | null;
  pendingDeletion: PendingDeletion | null;
}

/**
 * Reads the task store and exposes task actions, including delete with undo.
 * @spec Foundational, US1, US2, US4, FR-001, FR-005, FR-008, FR-008a, FR-011, FR-011a (Tasks T028, T047, T058, T079)
 */
export function useTasks(store: TaskStore, deps: TaskDeps): UseTasksResult {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const { pending, hold, take } = useUndoDelete();

  return {
    ...state,
    pendingDeletion: pending,
    add: (title) => {
      store.dispatch({ type: "add", task: createTask(title, deps) });
    },
    toggle: (id) => {
      store.dispatch({ type: "toggle", id });
    },
    remove: (id) => {
      const tasks = store.getSnapshot().tasks;
      const index = tasks.findIndex((task) => task.id === id);
      const task = tasks[index];
      if (task === undefined) return;
      store.dispatch({ type: "delete", id });
      hold({ task, index });
    },
    undo: () => {
      const deletion = take();
      if (deletion === null) return null;
      store.dispatch({ type: "restore", task: deletion.task, index: deletion.index });
      return deletion.task.id;
    },
  };
}
