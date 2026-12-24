import { act, fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { makeTask } from "../helpers";
import { renderApp, savedTasks } from "./renderApp";

const three = [
  makeTask(1, { title: "Alpha" }),
  makeTask(2, { title: "Bravo", completed: true }),
  makeTask(3, { title: "Charlie" }),
];

function titles(): (string | null | undefined)[] {
  return within(screen.getByRole("list", { name: "Tasks" }))
    .queryAllByRole("listitem")
    .map((item) => item.querySelector(".title")?.textContent);
}

function box(title: string): HTMLElement {
  return screen.getByRole("checkbox", { name: `Mark "${title}" as completed` });
}

// Real timers with user-event: Testing Library's async wrapper waits on setTimeout(0), which
// deadlocks under Vitest fake timers. The expiry test below fakes timers and uses fireEvent.
function setupUser() {
  return userEvent.setup();
}

afterEach(() => {
  vi.useRealTimers();
});

describe("App: delete tasks with undo (US4)", () => {
  it("deletes an active task immediately and saves", async () => {
    const user = setupUser();
    renderApp(three);
    await user.click(screen.getByRole("button", { name: 'Delete "Alpha"' }));
    expect(titles()).toEqual(["Bravo", "Charlie"]);
    expect(savedTasks()).toEqual([three[1], three[2]]);
    expect(screen.getByRole("status", { name: "Task deleted" })).toBeVisible();
  });

  it("deletes a completed task", async () => {
    const user = setupUser();
    renderApp(three);
    await user.click(screen.getByRole("button", { name: 'Delete "Bravo"' }));
    expect(titles()).toEqual(["Alpha", "Charlie"]);
  });

  it("shows the empty state after deleting the last task", async () => {
    const user = setupUser();
    renderApp([makeTask(1, { title: "Only" })]);
    await user.click(screen.getByRole("button", { name: 'Delete "Only"' }));
    expect(screen.getByText("No tasks yet.")).toBeVisible();
    expect(screen.getByRole("textbox", { name: "Task title" })).toHaveFocus();
  });

  it("restores the task in place with its state when Undo is used", async () => {
    const user = setupUser();
    renderApp(three);
    await user.click(screen.getByRole("button", { name: 'Delete "Bravo"' }));
    await user.click(screen.getByRole("button", { name: "Undo" }));

    expect(titles()).toEqual(["Alpha", "Bravo", "Charlie"]);
    expect(box("Bravo")).toBeChecked();
    expect(box("Bravo")).toHaveFocus();
    expect(savedTasks()).toEqual(three);
    expect(screen.queryByRole("status", { name: "Task deleted" })).not.toBeInTheDocument();
  });

  it("makes the deletion permanent after 5 seconds", () => {
    vi.useFakeTimers();
    renderApp(three);
    fireEvent.click(screen.getByRole("button", { name: 'Delete "Alpha"' }));
    act(() => {
      vi.advanceTimersByTime(4999);
    });
    expect(screen.getByRole("button", { name: "Undo" })).toBeVisible();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByRole("button", { name: "Undo" })).not.toBeInTheDocument();
    expect(titles()).toEqual(["Bravo", "Charlie"]);
  });

  it("moves focus to the next row, else the previous row", async () => {
    const user = setupUser();
    renderApp(three);
    await user.click(screen.getByRole("button", { name: 'Delete "Alpha"' }));
    expect(box("Bravo")).toHaveFocus();

    await user.click(screen.getByRole("button", { name: 'Delete "Charlie"' }));
    expect(box("Bravo")).toHaveFocus();
  });

  it("uses the visible (filtered) list to pick the focus target", async () => {
    const user = setupUser();
    renderApp(three);
    await user.click(screen.getByRole("button", { name: "Active" }));
    await user.click(screen.getByRole("button", { name: 'Delete "Alpha"' }));
    expect(box("Charlie")).toHaveFocus();
  });

  it("focuses the title input when the restored task is hidden by the filter", async () => {
    const user = setupUser();
    renderApp(three);
    await user.click(screen.getByRole("button", { name: 'Delete "Bravo"' }));
    await user.click(screen.getByRole("button", { name: "Active" }));
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByRole("textbox", { name: "Task title" })).toHaveFocus();
  });
});
