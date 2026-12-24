import { describe, expect, it } from "vitest";
import { filterTasks } from "../../src/domain/filter";
import { makeTask } from "../helpers";

const tasks = [
  makeTask(1),
  makeTask(2, { completed: true }),
  makeTask(3),
  makeTask(4, { completed: true }),
];

describe("filterTasks (data-model.md Filter)", () => {
  it("all returns every task in order", () => {
    expect(filterTasks(tasks, "all")).toEqual(tasks);
  });

  it("active returns only incomplete tasks in order", () => {
    expect(filterTasks(tasks, "active")).toEqual([makeTask(1), makeTask(3)]);
  });

  it("completed returns only completed tasks in order", () => {
    expect(filterTasks(tasks, "completed")).toEqual([
      makeTask(2, { completed: true }),
      makeTask(4, { completed: true }),
    ]);
  });
});
