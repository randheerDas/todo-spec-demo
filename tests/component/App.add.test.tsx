import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { testId } from "../helpers";
import { renderApp, savedTasks } from "./renderApp";

describe("App: add tasks (US1)", () => {
  it("starts with the empty state and 0 items left", () => {
    renderApp();
    expect(screen.getByText("No tasks yet.")).toBeVisible();
    expect(screen.getByText("0 items left")).toBeVisible();
  });

  it("adds tasks in order, updates the count, and saves them", async () => {
    const user = userEvent.setup();
    renderApp();
    const input = screen.getByRole("textbox", { name: "Task title" });

    await user.type(input, "Buy milk{Enter}");
    await user.type(input, "  Call mom  {Enter}");

    const items = within(screen.getByRole("list", { name: "Tasks" })).getAllByRole("listitem");
    expect(items.map((item) => item.querySelector(".title")?.textContent)).toEqual([
      "Buy milk",
      "Call mom",
    ]);
    expect(screen.getByText("2 items left")).toBeVisible();
    expect(screen.queryByText("No tasks yet.")).not.toBeInTheDocument();
    expect(savedTasks()).toEqual([
      {
        id: testId(1000),
        title: "Buy milk",
        completed: false,
        createdAt: "2026-12-09T12:00:00.000Z",
      },
      {
        id: testId(1001),
        title: "Call mom",
        completed: false,
        createdAt: "2026-12-09T12:00:00.000Z",
      },
    ]);
  });

  it("does not add blank titles", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.type(screen.getByRole("textbox", { name: "Task title" }), "   {Enter}");
    expect(screen.getByRole("alert")).toHaveTextContent("Task title cannot be empty.");
    expect(screen.getByText("No tasks yet.")).toBeVisible();
    expect(savedTasks()).toBeNull();
  });
});
