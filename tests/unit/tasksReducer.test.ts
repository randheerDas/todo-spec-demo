import { describe, expect, it } from "vitest";
import { tasksReducer } from "../../src/domain/tasksReducer";
import { makeTask } from "../helpers";

describe("tasksReducer", () => {
  describe("replaceAll", () => {
    it("returns the given list", () => {
      const next = [makeTask(2), makeTask(3)];
      expect(tasksReducer([makeTask(1)], { type: "replaceAll", tasks: next })).toBe(next);
    });
  });

  describe("add", () => {
    it("appends the task to the end without mutating the input", () => {
      const state = Object.freeze([makeTask(1)]);
      const next = tasksReducer(state, { type: "add", task: makeTask(2) });
      expect(next).toEqual([makeTask(1), makeTask(2)]);
      expect(state).toEqual([makeTask(1)]);
    });
  });

  describe("toggle", () => {
    it("flips only the matching task", () => {
      const state = [makeTask(1), makeTask(2)];
      const next = tasksReducer(state, { type: "toggle", id: makeTask(2).id });
      expect(next).toEqual([makeTask(1), makeTask(2, { completed: true })]);
      expect(tasksReducer(next, { type: "toggle", id: makeTask(2).id })).toEqual(state);
    });

    it("returns the same state for an unknown id", () => {
      const state = [makeTask(1)];
      expect(tasksReducer(state, { type: "toggle", id: makeTask(9).id })).toBe(state);
    });
  });

  describe("delete", () => {
    it("removes only the matching task", () => {
      const state = [makeTask(1), makeTask(2), makeTask(3)];
      expect(tasksReducer(state, { type: "delete", id: makeTask(2).id })).toEqual([
        makeTask(1),
        makeTask(3),
      ]);
    });

    it("returns the same state for an unknown id", () => {
      const state = [makeTask(1)];
      expect(tasksReducer(state, { type: "delete", id: makeTask(9).id })).toBe(state);
    });
  });

  describe("restore", () => {
    const state = [makeTask(1), makeTask(3)];

    it("inserts the task at its original index", () => {
      expect(tasksReducer(state, { type: "restore", task: makeTask(2), index: 1 })).toEqual([
        makeTask(1),
        makeTask(2),
        makeTask(3),
      ]);
    });

    it("clamps the index to the current list length", () => {
      expect(tasksReducer(state, { type: "restore", task: makeTask(9), index: 10 })).toEqual([
        makeTask(1),
        makeTask(3),
        makeTask(9),
      ]);
      expect(tasksReducer(state, { type: "restore", task: makeTask(9), index: -4 })).toEqual([
        makeTask(9),
        makeTask(1),
        makeTask(3),
      ]);
    });

    it("ignores a task whose id is already present", () => {
      expect(tasksReducer(state, { type: "restore", task: makeTask(1), index: 0 })).toBe(state);
    });
  });
});
