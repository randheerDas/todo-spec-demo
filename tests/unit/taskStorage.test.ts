import { describe, expect, it, vi } from "vitest";
import { probeStorage, saveTasks } from "../../src/storage/taskStorage";
import { failingSetItem, fakeStorage, makeTask } from "../helpers";

describe("saveTasks", () => {
  it("writes the serialized envelope under the key", () => {
    const tasks = [makeTask(1)];
    expect(saveTasks(window.localStorage, "k", tasks)).toEqual({ ok: true });
    expect(JSON.parse(window.localStorage.getItem("k") ?? "null")).toEqual({ version: 1, tasks });
  });

  it("reports a failure when setItem throws", () => {
    const storage = fakeStorage(failingSetItem(new Error("QuotaExceededError")));
    expect(saveTasks(storage, "k", [])).toEqual({ ok: false, detail: "QuotaExceededError" });
  });
});

describe("probeStorage", () => {
  it("returns true for working storage and cleans up the probe key", () => {
    const setSpy = vi.spyOn(Storage.prototype, "setItem");
    expect(probeStorage(window.localStorage)).toBe(true);
    expect(setSpy).toHaveBeenCalledTimes(1);
    expect(window.localStorage.length).toBe(0);
  });

  it("returns false when storage throws", () => {
    expect(probeStorage(fakeStorage(failingSetItem(new Error("SecurityError"))))).toBe(false);
  });

  it("returns false when storage does not retain values", () => {
    const forgetful = fakeStorage(() => ({ setItem: () => undefined }));
    expect(probeStorage(forgetful)).toBe(false);
  });
});
