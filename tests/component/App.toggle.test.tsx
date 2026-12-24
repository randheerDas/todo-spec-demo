import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { makeTask } from "../helpers";
import { renderApp, savedTasks } from "./renderApp";

describe("App: mark tasks completed (US2)", () => {
  it("toggles completion, keeps the task visible, updates the count, and saves", async () => {
    const user = userEvent.setup();
    renderApp([makeTask(1, { title: "Buy milk" }), makeTask(2, { title: "Call mom" })]);
    expect(screen.getByText("2 items left")).toBeVisible();

    const box = screen.getByRole("checkbox", { name: 'Mark "Buy milk" as completed' });
    await user.click(box);

    expect(box).toBeChecked();
    expect(screen.getByText("Buy milk")).toBeVisible();
    expect(screen.getByText("Buy milk").closest("li")).toHaveAttribute("data-completed", "true");
    expect(screen.getByText("1 item left")).toBeVisible();
    expect(savedTasks()).toEqual([
      makeTask(1, { title: "Buy milk", completed: true }),
      makeTask(2, { title: "Call mom" }),
    ]);

    await user.click(box);
    expect(box).not.toBeChecked();
    expect(screen.getByText("2 items left")).toBeVisible();
  });
});
