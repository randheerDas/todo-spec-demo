import { z } from "zod";
import { StoredTasksSchema, type StoredTasks, type Task } from "../domain/task";
import { describeError } from "../startup/describeError";

/**
 * Result of parseStoredValue: the saved tasks, or why they are invalid.
 * @spec Foundational, FR-011, FR-012 (Tasks T024)
 */
export type LoadResult = { ok: true; tasks: readonly Task[] } | { ok: false; detail: string };
/**
 * Result of saveTasks: success, or why the write failed.
 * @spec Foundational, FR-011 (Tasks T024)
 */
export type SaveResult = { ok: true } | { ok: false; detail: string };

/**
 * Reads a stored value per contracts/storage-schema.md; never repairs or coerces.
 * @spec Foundational, FR-011, FR-012 (Tasks T024)
 */
export function parseStoredValue(raw: string | null): LoadResult {
  if (raw === null) return { ok: true, tasks: [] };

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (error) {
    return { ok: false, detail: `Saved data is not valid JSON: ${describeError(error)}` };
  }

  const result = StoredTasksSchema.safeParse(json);
  return result.success
    ? { ok: true, tasks: result.data.tasks }
    : { ok: false, detail: z.prettifyError(result.error) };
}

/**
 * Serializes tasks into the version 1 storage envelope.
 * @spec Foundational, FR-011 (Tasks T024)
 */
export function serializeTasks(tasks: readonly Task[]): string {
  const envelope: StoredTasks = { version: 1, tasks: [...tasks] };
  return JSON.stringify(envelope);
}

/**
 * Writes tasks to storage; returns a failure instead of throwing.
 * @spec Foundational, FR-011 (Tasks T024)
 */
export function saveTasks(storage: Storage, key: string, tasks: readonly Task[]): SaveResult {
  try {
    storage.setItem(key, serializeTasks(tasks));
    return { ok: true };
  } catch (error) {
    return { ok: false, detail: describeError(error) };
  }
}

const PROBE_KEY = "todo-app.__probe__";

/**
 * True when storage can write, read back, and remove a value.
 * @spec Foundational, FR-012 (Tasks T024)
 */
export function probeStorage(storage: Storage): boolean {
  try {
    storage.setItem(PROBE_KEY, PROBE_KEY);
    const readBack = storage.getItem(PROBE_KEY);
    storage.removeItem(PROBE_KEY);
    return readBack === PROBE_KEY;
  } catch {
    return false;
  }
}
