import type { Task } from "../src/domain/task";

/** Deterministic, schema-valid UUID v4 for test task number `n`. */
export function testId(n: number): string {
  return `00000000-0000-4000-8000-${n.toString().padStart(12, "0")}`;
}

export function makeTask(n: number, overrides: Partial<Task> = {}): Task {
  return {
    id: testId(n),
    title: `Task ${n.toString()}`,
    completed: false,
    createdAt: new Date(Date.UTC(2026, 11, 9, 10, 0, n)).toISOString(),
    ...overrides,
  };
}

export function storedValue(tasks: readonly unknown[], version: unknown = 1): string {
  return JSON.stringify({ version, tasks });
}

/** Deterministic id generator for createTask / App deps. */
export function idSequence(start = 1000): () => string {
  let next = start;
  return () => testId(next++);
}

export const fixedNow = (): Date => new Date("2026-12-09T12:00:00.000Z");

type StorageOps = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/**
 * In-memory Storage for tests. `override` receives the default operations so a test can
 * wrap them (e.g. make setItem throw) while keeping the rest working.
 */
export function fakeStorage(
  override: (base: StorageOps) => Partial<StorageOps> = () => ({}),
): Storage {
  const data = new Map<string, string>();
  const base: StorageOps = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
  return {
    get length() {
      return data.size;
    },
    clear: () => {
      data.clear();
    },
    key: (index) => [...data.keys()][index] ?? null,
    ...base,
    ...override(base),
  };
}

export function failingSetItem(error: unknown): (base: StorageOps) => Partial<StorageOps> {
  return () => ({
    setItem: () => {
      throw error;
    },
  });
}
