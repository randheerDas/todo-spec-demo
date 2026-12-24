import { describe, expect, it, vi } from "vitest";
import { runStartupChecks, type StartupEnv } from "../../src/startup/runStartupChecks";
import { failingSetItem, fakeStorage, makeTask, storedValue, testId } from "../helpers";

const UUID_99: `${string}-${string}-${string}-${string}-${string}` =
  "00000000-0000-4000-8000-000000000099";

function env(overrides: Partial<StartupEnv> = {}): StartupEnv {
  return {
    importMetaEnv: {},
    getStorage: () => window.localStorage,
    crypto: { randomUUID: () => UUID_99 },
    ...overrides,
  };
}

describe("runStartupChecks", () => {
  it("is ok with an empty list when nothing is saved", () => {
    const result = runStartupChecks(env());
    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.initialTasks).toEqual([]);
      expect(result.config).toEqual({ storageKey: "todo-app.tasks" });
      expect(result.storage).toBe(window.localStorage);
      expect(result.newId()).toBe(testId(99));
    }
  });

  it("loads saved tasks from the configured key", () => {
    const tasks = [makeTask(1), makeTask(2, { completed: true })];
    window.localStorage.setItem("custom", storedValue(tasks));
    const result = runStartupChecks(env({ importMetaEnv: { VITE_STORAGE_KEY: "custom" } }));
    expect(result).toMatchObject({ status: "ok", initialTasks: tasks });
  });

  it("fails with config-invalid first, before touching storage", () => {
    const getStorage = vi.fn(() => window.localStorage);
    const result = runStartupChecks(env({ importMetaEnv: { VITE_STORAGE_KEY: "" }, getStorage }));
    expect(result).toMatchObject({ status: "error", reason: "config-invalid" });
    expect(getStorage).not.toHaveBeenCalled();
  });

  it("fails with storage-unavailable when accessing storage throws", () => {
    const result = runStartupChecks(
      env({
        getStorage: () => {
          throw new Error("SecurityError: access denied");
        },
      }),
    );
    expect(result).toEqual({
      status: "error",
      reason: "storage-unavailable",
      detail: "SecurityError: access denied",
    });
  });

  it("fails with storage-unavailable when storage is missing", () => {
    const result = runStartupChecks(env({ getStorage: () => undefined }));
    expect(result).toMatchObject({ status: "error", reason: "storage-unavailable" });
  });

  it("fails with storage-unavailable when the write probe fails", () => {
    const broken = fakeStorage(failingSetItem(new Error("QuotaExceededError")));
    const result = runStartupChecks(env({ getStorage: () => broken }));
    expect(result).toMatchObject({ status: "error", reason: "storage-unavailable" });
  });

  it("fails with crypto-unavailable when randomUUID is missing", () => {
    expect(runStartupChecks(env({ crypto: {} }))).toMatchObject({
      status: "error",
      reason: "crypto-unavailable",
    });
    expect(runStartupChecks(env({ crypto: undefined }))).toMatchObject({
      status: "error",
      reason: "crypto-unavailable",
    });
  });

  it("checks crypto before reading saved data", () => {
    window.localStorage.setItem("todo-app.tasks", "{bad");
    expect(runStartupChecks(env({ crypto: {} }))).toMatchObject({ reason: "crypto-unavailable" });
  });

  it("fails with saved-data-invalid and returns the key and storage for recovery", () => {
    window.localStorage.setItem("todo-app.tasks", "{bad");
    const result = runStartupChecks(env());
    expect(result).toMatchObject({
      status: "error",
      reason: "saved-data-invalid",
      storageKey: "todo-app.tasks",
      storage: window.localStorage,
    });
  });
});
