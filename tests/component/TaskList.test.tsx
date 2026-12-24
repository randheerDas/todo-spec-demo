import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TaskList } from "../../src/components/TaskList";
import { makeTask } from "../helpers";

function renderList(tasks = [makeTask(1), makeTask(2), makeTask(3)]) {
  return render(<TaskList tasks={tasks} onToggle={vi.fn()} onDelete={vi.fn()} />);
}

describe("TaskList", () => {
  it("renders a list named Tasks with one item per task, in order", () => {
    renderList();
    const list = screen.getByRole("list", { name: "Tasks" });
    const items = within(list).getAllByRole("listitem");
    expect(items.map((item) => item.querySelector(".title")?.textContent)).toEqual([
      "Task 1",
      "Task 2",
      "Task 3",
    ]);
  });

  it("renders an empty list when there are no tasks", () => {
    renderList([]);
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});
