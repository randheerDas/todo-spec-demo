import type { Task } from "./task";

/**
 * data-model.md Filter; per tab, default "all", not persisted.
 * @spec US3, FR-007 (Tasks T066)
 */
export type Filter = "all" | "active" | "completed";

/**
 * Every filter, in the order the filter bar shows them.
 * @spec US3, FR-007 (Tasks T066)
 */
export const FILTERS: readonly Filter[] = ["all", "active", "completed"];

/**
 * Returns the tasks that match the filter, keeping their order.
 * @spec US3, FR-007 (Tasks T066)
 */
export function filterTasks(tasks: readonly Task[], filter: Filter): readonly Task[] {
  switch (filter) {
    case "all":
      return tasks;
    case "active":
      return tasks.filter((task) => !task.completed);
    case "completed":
      return tasks.filter((task) => task.completed);
  }
}

/**
 * Counts tasks that are not completed, for the items-left count.
 * @spec US1, FR-009 (Tasks T046)
 */
export function countActive(tasks: readonly Task[]): number {
  return tasks.filter((task) => !task.completed).length;
}
