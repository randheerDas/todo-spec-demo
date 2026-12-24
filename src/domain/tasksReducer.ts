import type { Task } from "./task";

/**
 * Every change to the task list: replaceAll, add, toggle, delete, and restore.
 * @spec Foundational, US1, US2, US4, FR-001, FR-005, FR-008, FR-008a, FR-011a (Tasks T027, T045, T057, T077)
 */
export type TasksAction =
  | { type: "replaceAll"; tasks: readonly Task[] }
  | { type: "add"; task: Task }
  | { type: "toggle"; id: string }
  | { type: "delete"; id: string }
  | { type: "restore"; task: Task; index: number };

function hasTask(state: readonly Task[], id: string): boolean {
  return state.some((task) => task.id === id);
}

/**
 * Pure reducer for TasksAction; returns the same array when nothing changes.
 * @spec Foundational, US1, US2, US4, FR-001, FR-004, FR-005, FR-008, FR-008a, FR-011a (Tasks T027, T045, T057, T077)
 */
export function tasksReducer(state: readonly Task[], action: TasksAction): readonly Task[] {
  switch (action.type) {
    case "replaceAll":
      return action.tasks;
    case "add":
      return [...state, action.task];
    case "toggle":
      // data-model.md Task.completed: Active <-> Completed
      return hasTask(state, action.id)
        ? state.map((task) =>
            task.id === action.id ? { ...task, completed: !task.completed } : task,
          )
        : state;
    case "delete":
      return hasTask(state, action.id) ? state.filter((task) => task.id !== action.id) : state;
    case "restore": {
      // data-model.md PendingDeletion.index, clamped to the current list length
      if (hasTask(state, action.task.id)) return state;
      const index = Math.min(Math.max(action.index, 0), state.length);
      return [...state.slice(0, index), action.task, ...state.slice(index)];
    }
  }
}
