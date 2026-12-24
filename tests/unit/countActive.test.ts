import { describe, expect, it } from "vitest";
import { countActive } from "../../src/domain/filter";
import { makeTask } from "../helpers";

describe("countActive", () => {
  it("counts tasks that are not completed", () => {
    expect(countActive([])).toBe(0);
    expect(countActive([makeTask(1), makeTask(2, { completed: true }), makeTask(3)])).toBe(2);
  });
});
