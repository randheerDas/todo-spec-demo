import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { makeTask } from "../helpers";
import { renderApp } from "./renderApp";

const mixed = [
  makeTask(1, { title: "Active one" }),
  makeTask(2, { title: "Done one", completed: true }),
  makeTask(3, { title: "Active two" }),
];

function visibleTitles(): (string | null | undefined)[] {
  const list = screen.getByRole("list", { name: "Tasks" });
  return within(list)
    .queryAllByRole("listitem")
    .map((item) => item.querySelector(".title")?.textContent);
}

describe("App: filter tasks (US3)", () => {
  it('selects "All" by default and shows every task', () => {
    renderApp(mixed);
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
    expect(visibleTitles()).toEqual(["Active one", "Done one", "Active two"]);
  });

  it("shows only matching tasks for each filter", async () => {
    const user = userEvent.setup();
    renderApp(mixed);

    await user.click(screen.getByRole("button", { name: "Active" }));
    expect(visibleTitles()).toEqual(["Active one", "Active two"]);
    expect(screen.getByRole("button", { name: "Active" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Completed" }));
    expect(visibleTitles()).toEqual(["Done one"]);

    await user.click(screen.getByRole("button", { name: "All" }));
    expect(visibleTitles()).toEqual(["Active one", "Done one", "Active two"]);
  });

  it("removes a task from the Active view when it is completed", async () => {
    const user = userEvent.setup();
    renderApp(mixed);
    await user.click(screen.getByRole("button", { name: "Active" }));
    await user.click(screen.getByRole("checkbox", { name: 'Mark "Active one" as completed' }));
    expect(visibleTitles()).toEqual(["Active two"]);

    await user.click(screen.getByRole("button", { name: "Completed" }));
    expect(visibleTitles()).toEqual(["Active one", "Done one"]);
  });

  it("shows a filter-specific empty state", async () => {
    const user = userEvent.setup();
    renderApp([makeTask(1, { title: "Only active" })]);
    await user.click(screen.getByRole("button", { name: "Completed" }));
    expect(screen.getByText("No completed tasks.")).toBeVisible();
    expect(screen.queryByText("No tasks yet.")).not.toBeInTheDocument();
  });

  it("replaces the empty state once a matching task exists", async () => {
    const user = userEvent.setup();
    renderApp([makeTask(1, { title: "Only active" })]);
    await user.click(screen.getByRole("button", { name: "Active" }));
    await user.click(screen.getByRole("checkbox", { name: 'Mark "Only active" as completed' }));
    expect(screen.getByText("No active tasks.")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Completed" }));
    expect(visibleTitles()).toEqual(["Only active"]);
    expect(screen.queryByText("No completed tasks.")).not.toBeInTheDocument();
  });

  it("shows the Active empty state when everything is done", async () => {
    const user = userEvent.setup();
    renderApp([makeTask(1, { completed: true })]);
    await user.click(screen.getByRole("button", { name: "Active" }));
    expect(screen.getByText("No active tasks.")).toBeVisible();
  });

  it("counts items left across all tasks regardless of the filter", async () => {
    const user = userEvent.setup();
    renderApp(mixed);
    await user.click(screen.getByRole("button", { name: "Completed" }));
    expect(screen.getByText("2 items left")).toBeVisible();
  });
});
