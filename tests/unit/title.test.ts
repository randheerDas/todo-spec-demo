import { describe, expect, it } from "vitest";
import { MAX_TITLE_LENGTH, titleLength, validateTitle } from "../../src/domain/title";

describe("validateTitle (data-model.md Title input)", () => {
  it("rejects an empty title", () => {
    expect(validateTitle("")).toEqual({ ok: false, error: "empty" });
  });

  it("rejects a whitespace-only title", () => {
    expect(validateTitle("   \t\n ")).toEqual({ ok: false, error: "empty" });
  });

  it("trims leading and trailing whitespace", () => {
    expect(validateTitle("  Call mom  ")).toEqual({ ok: true, title: "Call mom" });
  });

  it("accepts exactly 200 characters", () => {
    expect(validateTitle("a".repeat(MAX_TITLE_LENGTH))).toEqual({
      ok: true,
      title: "a".repeat(200),
    });
  });

  it("rejects 201 characters", () => {
    expect(validateTitle("a".repeat(201))).toEqual({ ok: false, error: "too-long" });
  });

  it("measures length after trimming", () => {
    expect(validateTitle(`  ${"a".repeat(200)}  `).ok).toBe(true);
  });

  it("counts an emoji as one character", () => {
    expect(titleLength("😀")).toBe(1);
    expect(validateTitle("😀".repeat(200)).ok).toBe(true);
    expect(validateTitle("😀".repeat(201))).toEqual({ ok: false, error: "too-long" });
  });
});
