import { describe, expect, it, vi } from "vitest";
import { subscribeToStorage } from "../../src/storage/subscribeToStorage";

function fire(init: StorageEventInit): void {
  window.dispatchEvent(new StorageEvent("storage", init));
}

describe("subscribeToStorage", () => {
  const storage = window.localStorage;

  it("calls the handler with newValue for the configured key only", () => {
    const onChange = vi.fn();
    const unsubscribe = subscribeToStorage({ target: window, storage, key: "k", onChange });

    fire({ key: "k", newValue: "v1", storageArea: storage });
    fire({ key: "other", newValue: "x", storageArea: storage });
    fire({ key: "k", newValue: null, storageArea: storage });

    expect(onChange.mock.calls).toEqual([["v1"], [null]]);
    unsubscribe();
  });

  it("treats a cleared storage area (key null) as a removed value", () => {
    const onChange = vi.fn();
    const unsubscribe = subscribeToStorage({ target: window, storage, key: "k", onChange });
    fire({ key: null, storageArea: storage });
    expect(onChange).toHaveBeenCalledWith(null);
    unsubscribe();
  });

  it("ignores events from a different storage area", () => {
    const onChange = vi.fn();
    const unsubscribe = subscribeToStorage({ target: window, storage, key: "k", onChange });
    fire({ key: "k", newValue: "v", storageArea: window.sessionStorage });
    expect(onChange).not.toHaveBeenCalled();
    unsubscribe();
  });

  it("stops calling the handler after unsubscribe", () => {
    const onChange = vi.fn();
    const unsubscribe = subscribeToStorage({ target: window, storage, key: "k", onChange });
    unsubscribe();
    fire({ key: "k", newValue: "v", storageArea: storage });
    expect(onChange).not.toHaveBeenCalled();
  });
});
