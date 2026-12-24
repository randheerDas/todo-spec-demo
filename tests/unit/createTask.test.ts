import { describe, expect, it } from "vitest";
import { createTask, TaskSchema } from "../../src/domain/task";
import { validateTitle } from "../../src/domain/title";
import { fixedNow, testId } from "../helpers";

describe("createTask", () => {
  it("creates an active, schema-valid task from a validated title", () => {
    const validation = validateTitle("  Buy milk ");
    if (!validation.ok) throw new Error("expected a valid title");

    const task = createTask(validation.title, { newId: () => testId(7), now: fixedNow });

    expect(task).toEqual({
      id: testId(7),
      title: "Buy milk",
      completed: false,
      createdAt: "2026-12-09T12:00:00.000Z",
    });
    expect(TaskSchema.safeParse(task).success).toBe(true);
  });
});
