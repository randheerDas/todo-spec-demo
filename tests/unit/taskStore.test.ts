import { afterEach, describe, expect, it, vi } from "vitest";
import { createTaskStore, type TaskStore } from "../../src/state/taskStore";
import { fakeStorage, makeTask, storedValue } from "../helpers";

const KEY = "todo-app.tasks";
let store: TaskStore | undefined;
let unsubscribe: (() => void) | undefined;

function setup(initialTasks = [makeTask(1)], storage: Storage = window.localStorage) {
  store = createTaskStore({ storage, storageKey: KEY, initialTasks, eventTarget: window });
  const listener = vi.fn();
  unsubscribe = store.subscribe(listener);
  return { store, listener };
}

function fireStorage(newValue: string | null): void {
  window.dispatchEvent(
    new StorageEvent("storage", { key: KEY, newValue, storageArea: window.localStorage }),
  );
}

afterEach(() => {
  unsubscribe?.();
  unsubscribe = undefined;
  store = undefined;
});

describe("createTaskStore (foundation)", () => {
  it("exposes the initial tasks without writing to storage", () => {
    const { store } = setup();
    expect(store.getSnapshot()).toEqual({
      tasks: [makeTask(1)],
      saveError: false,
      syncError: null,
    });
    expect(window.localStorage.getItem(KEY)).toBeNull();
    expect(store.storage).toBe(window.localStorage);
    expect(store.storageKey).toBe(KEY);
  });

  it("persists after a state change and notifies listeners", () => {
    const { store, listener } = setup();
    store.dispatch({ type: "replaceAll", tasks: [makeTask(2)] });
    expect(store.getSnapshot().tasks).toEqual([makeTask(2)]);
    expect(window.localStorage.getItem(KEY)).toBe(storedValue([makeTask(2)]));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("does nothing when an action leaves the state unchanged", () => {
    const { store, listener } = setup();
    const before = store.getSnapshot();
    store.dispatch({ type: "replaceAll", tasks: before.tasks });
    expect(store.getSnapshot()).toBe(before);
    expect(listener).not.toHaveBeenCalled();
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });

  it("flags and logs a failed save, and clears the flag after a later success", () => {
    const logSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    let fail = true;
    const storage = fakeStorage((base) => ({
      setItem: (k, v) => {
        if (fail) throw new Error("QuotaExceededError");
        base.setItem(k, v);
      },
    }));
    const { store } = setup([makeTask(1)], storage);

    store.dispatch({ type: "replaceAll", tasks: [makeTask(2)] });
    expect(store.getSnapshot().saveError).toBe(true);
    expect(store.getSnapshot().tasks).toEqual([makeTask(2)]);
    expect(logSpy).toHaveBeenCalledWith({ event: "save-failed", detail: "QuotaExceededError" });

    fail = false;
    store.dispatch({ type: "replaceAll", tasks: [makeTask(3)] });
    expect(store.getSnapshot().saveError).toBe(false);
  });

  it("replaces tasks from a valid cross-tab event without echoing a write", () => {
    const { store, listener } = setup();
    const setSpy = vi.spyOn(Storage.prototype, "setItem");
    fireStorage(storedValue([makeTask(5)]));
    expect(store.getSnapshot().tasks).toEqual([makeTask(5)]);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(setSpy).not.toHaveBeenCalled();
  });

  it("treats a removed key from another tab as an empty list", () => {
    const { store } = setup();
    fireStorage(null);
    expect(store.getSnapshot().tasks).toEqual([]);
  });

  it("sets syncError and logs when another tab writes invalid data", () => {
    const logSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { store } = setup();
    fireStorage("{bad");
    expect(store.getSnapshot().syncError).toMatch(/JSON/);
    expect(store.getSnapshot().tasks).toEqual([makeTask(1)]);
    expect(logSpy).toHaveBeenCalledWith(expect.objectContaining({ event: "sync-data-invalid" }));
  });

  it("catches up on a change saved by another tab before it started listening", () => {
    window.localStorage.setItem(KEY, storedValue([makeTask(8)]));
    const { store } = setup([makeTask(1)]);
    expect(store.getSnapshot().tasks).toEqual([makeTask(8)]);
  });

  it("does not change state when storage already matches", () => {
    window.localStorage.setItem(KEY, storedValue([makeTask(1)]));
    const { store, listener } = setup([makeTask(1)]);
    expect(store.getSnapshot().tasks).toEqual([makeTask(1)]);
    expect(listener).not.toHaveBeenCalled();
  });

  it("listens to storage only while subscribed", () => {
    const { store } = setup();
    const second = store.subscribe(() => undefined);
    unsubscribe?.();
    fireStorage(storedValue([makeTask(6)]));
    expect(store.getSnapshot().tasks).toEqual([makeTask(6)]);
    second();
    fireStorage(storedValue([makeTask(7)]));
    expect(store.getSnapshot().tasks).toEqual([makeTask(6)]);
    unsubscribe = undefined;
  });
});
