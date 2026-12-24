import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TaskItem } from "../../src/components/TaskItem";
import type { Task } from "../../src/domain/task";
import { makeTask } from "../helpers";

export function renderItem(task: Task = makeTask(1)) {
  const onToggle = vi.fn();
  const onDelete = vi.fn();
  render(
    <ul>
      <TaskItem task={task} onToggle={onToggle} onDelete={onDelete} />
    </ul>,
  );
  return { onToggle, onDelete, item: screen.getByRole("listitem") };
}

describe("TaskItem", () => {
  it("shows the title as plain text", () => {
    renderItem(makeTask(1, { title: "Buy milk" }));
    expect(screen.getByText("Buy milk")).toBeVisible();
  });

  it("renders markup-like titles literally (FR-014)", () => {
    const { item } = renderItem(makeTask(1, { title: "<b>hi</b>" }));
    expect(screen.getByText("<b>hi</b>")).toBeVisible();
    expect(item.querySelector("b")).toBeNull();
  });

  it("marks active rows as not completed", () => {
    const { item } = renderItem();
    expect(item).toHaveAttribute("data-completed", "false");
  });

  it("has a completion checkbox that mirrors the task state", () => {
    const { item } = renderItem(makeTask(1, { title: "Buy milk", completed: true }));
    expect(screen.getByRole("checkbox", { name: 'Mark "Buy milk" as completed' })).toBeChecked();
    expect(item).toHaveAttribute("data-completed", "true");
  });

  it("calls onToggle with the task id", async () => {
    const user = userEvent.setup();
    const { onToggle } = renderItem(makeTask(3, { title: "Walk dog" }));
    const box = screen.getByRole("checkbox", { name: 'Mark "Walk dog" as completed' });
    expect(box).not.toBeChecked();
    await user.click(box);
    expect(onToggle).toHaveBeenCalledWith(makeTask(3).id);
  });

  it("has a delete button that calls onDelete with the task id", async () => {
    const user = userEvent.setup();
    const { onDelete } = renderItem(makeTask(4, { title: "Old task" }));
    await user.click(screen.getByRole("button", { name: 'Delete "Old task"' }));
    expect(onDelete).toHaveBeenCalledWith(makeTask(4).id);
  });
});
