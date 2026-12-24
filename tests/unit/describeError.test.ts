import { describe, expect, it } from "vitest";
import { describeError } from "../../src/startup/describeError";

describe("describeError", () => {
  it("uses the message of an Error", () => {
    expect(describeError(new TypeError("boom"))).toBe("boom");
  });

  it("stringifies anything else", () => {
    expect(describeError("plain")).toBe("plain");
    expect(describeError(42)).toBe("42");
  });
});
