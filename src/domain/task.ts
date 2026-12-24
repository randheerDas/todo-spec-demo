import { z } from "zod";
import { TitleSchema, type ValidTitle } from "./title";

/**
 * data-model.md Task: id, title, completed, createdAt.
 * @spec Foundational, FR-011, FR-012 (Tasks T021)
 */
export const TaskSchema = z.strictObject({
  id: z.uuid(),
  title: TitleSchema,
  completed: z.boolean(),
  createdAt: z.iso.datetime(),
});

/**
 * A validated task, as stored and displayed.
 * @spec Foundational, FR-004, FR-011 (Tasks T021)
 */
export type Task = z.infer<typeof TaskSchema>;

/**
 * contracts/storage-schema.md envelope, version 1.
 * @spec Foundational, FR-011, FR-012 (Tasks T021, T087)
 */
export const StoredTasksSchema = z.strictObject({
  version: z.literal(1),
  tasks: z
    .array(TaskSchema)
    .refine((tasks) => new Set(tasks.map((t) => t.id)).size === tasks.length, {
      error: "Task ids must be unique",
    }),
});

/**
 * The versioned envelope written to localStorage.
 * @spec Foundational, FR-011 (Tasks T021)
 */
export type StoredTasks = z.infer<typeof StoredTasksSchema>;

/**
 * Injected id and clock sources, so task creation is deterministic in tests.
 * @spec US1, FR-001 (Tasks T044)
 */
export interface TaskDeps {
  newId: () => string;
  now: () => Date;
}

/**
 * New tasks are always active (data-model.md Task.completed = false).
 * @spec US1, FR-001, FR-004 (Tasks T044)
 */
export function createTask(title: ValidTitle, deps: TaskDeps): Task {
  return { id: deps.newId(), title, completed: false, createdAt: deps.now().toISOString() };
}
