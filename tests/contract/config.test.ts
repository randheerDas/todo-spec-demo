import { describe, expect, it } from "vitest";
import { DEFAULT_STORAGE_KEY, parseConfig } from "../../src/startup/config";

describe("configuration contract (data-model.md AppConfig.storageKey)", () => {
  it("uses the default storage key when VITE_STORAGE_KEY is absent", () => {
    expect(parseConfig({ MODE: "test", DEV: true })).toEqual({
      ok: true,
      config: { storageKey: DEFAULT_STORAGE_KEY },
    });
    expect(DEFAULT_STORAGE_KEY).toBe("todo-app.tasks");
  });

  it("accepts a non-empty VITE_STORAGE_KEY", () => {
    expect(parseConfig({ VITE_STORAGE_KEY: "custom.key" })).toEqual({
      ok: true,
      config: { storageKey: "custom.key" },
    });
  });

  it("rejects an empty VITE_STORAGE_KEY", () => {
    const result = parseConfig({ VITE_STORAGE_KEY: "" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.detail).toContain("VITE_STORAGE_KEY");
  });

  it("rejects a non-string VITE_STORAGE_KEY", () => {
    expect(parseConfig({ VITE_STORAGE_KEY: 42 }).ok).toBe(false);
  });
});
