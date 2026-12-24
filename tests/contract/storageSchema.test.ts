import { describe, expect, it } from "vitest";
import { parseStoredValue, serializeTasks } from "../../src/storage/taskStorage";
import { makeTask, storedValue } from "../helpers";

function rejects(raw: string): void {
  const result = parseStoredValue(raw);
  expect(result.ok).toBe(false);
}

describe("persisted storage contract (contracts/storage-schema.md)", () => {
  describe("accepts", () => {
    it("an absent key as an empty list", () => {
      expect(parseStoredValue(null)).toEqual({ ok: true, tasks: [] });
    });

    it("an empty task list", () => {
      expect(parseStoredValue(storedValue([]))).toEqual({ ok: true, tasks: [] });
    });

    it("a single task", () => {
      const task = makeTask(1);
      expect(parseStoredValue(storedValue([task]))).toEqual({ ok: true, tasks: [task] });
    });

    it("500 tasks in stored order", () => {
      const tasks = Array.from({ length: 500 }, (_, i) => makeTask(i + 1));
      const result = parseStoredValue(storedValue(tasks));
      expect(result).toEqual({ ok: true, tasks });
    });

    it("a 200-character title", () => {
      const task = makeTask(1, { title: "a".repeat(200) });
      expect(parseStoredValue(storedValue([task])).ok).toBe(true);
    });

    it("emoji and markup-like titles", () => {
      const tasks = [
        makeTask(1, { title: "🎉 party" }),
        makeTask(2, { title: "<b>hi</b>" }),
        makeTask(3, { title: "😀".repeat(200) }),
      ];
      expect(parseStoredValue(storedValue(tasks))).toEqual({ ok: true, tasks });
    });

    it("completed tasks", () => {
      const task = makeTask(1, { completed: true });
      expect(parseStoredValue(storedValue([task]))).toEqual({ ok: true, tasks: [task] });
    });
  });

  describe("rejects", () => {
    it("invalid JSON", () => {
      const result = parseStoredValue("{bad");
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.detail).toMatch(/JSON/);
    });

    it("a version other than 1", () => {
      rejects(storedValue([], 2));
      rejects(JSON.stringify({ tasks: [] }));
    });

    it("a non-object envelope", () => {
      rejects("[]");
      rejects("null");
    });

    it("a missing task field", () => {
      const { completed: _omitted, ...rest } = makeTask(1);
      rejects(storedValue([rest]));
    });

    it("extra properties on the envelope or a task", () => {
      rejects(JSON.stringify({ version: 1, tasks: [], extra: true }));
      rejects(storedValue([{ ...makeTask(1), priority: "high" }]));
    });

    it("an empty or untrimmed title", () => {
      rejects(storedValue([makeTask(1, { title: "" })]));
      rejects(storedValue([makeTask(1, { title: "   " })]));
      rejects(storedValue([makeTask(1, { title: " padded " })]));
    });

    it("a 201-character title", () => {
      rejects(storedValue([makeTask(1, { title: "a".repeat(201) })]));
    });

    it("a non-boolean completed flag", () => {
      rejects(storedValue([{ ...makeTask(1), completed: "yes" }]));
    });

    it("a non-UUID id", () => {
      rejects(storedValue([makeTask(1, { id: "task-1" })]));
    });

    it("duplicate ids", () => {
      rejects(storedValue([makeTask(1), makeTask(1, { title: "Other" })]));
    });

    it("an invalid createdAt", () => {
      rejects(storedValue([makeTask(1, { createdAt: "yesterday" })]));
      rejects(storedValue([makeTask(1, { createdAt: "2026-12-09T10:00:00+02:00" })]));
    });
  });

  it("round-trips any valid list", () => {
    const tasks = [makeTask(1), makeTask(2, { completed: true }), makeTask(3, { title: "🎉" })];
    expect(parseStoredValue(serializeTasks(tasks))).toEqual({ ok: true, tasks });
  });

  it("serializes the versioned envelope", () => {
    expect(JSON.parse(serializeTasks([]))).toEqual({ version: 1, tasks: [] });
  });
});
