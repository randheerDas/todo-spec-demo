import { describe, expect, it, vi } from "vitest";
import { logEvent } from "../../src/startup/logger";

describe("logEvent", () => {
  it("writes a structured object to console.error", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    logEvent("save-failed", { detail: "quota" });
    expect(spy).toHaveBeenCalledWith({ event: "save-failed", detail: "quota" });
  });
});
