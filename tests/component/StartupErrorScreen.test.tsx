import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StartupErrorScreen } from "../../src/components/StartupErrorScreen";
import type { StartupFailure } from "../../src/startup/runStartupChecks";

const simpleFailures: readonly [StartupFailure, string][] = [
  [
    { status: "error", reason: "config-invalid", detail: "x" },
    "The app is misconfigured and cannot start.",
  ],
  [
    { status: "error", reason: "storage-unavailable", detail: "x" },
    "Your browser is blocking storage, so tasks cannot be saved.",
  ],
  [
    { status: "error", reason: "crypto-unavailable", detail: "x" },
    "Your browser is missing features this app needs.",
  ],
];

function savedDataFailure(): StartupFailure {
  window.localStorage.setItem("todo-app.tasks", "{bad");
  return {
    status: "error",
    reason: "saved-data-invalid",
    detail: "bad json",
    storage: window.localStorage,
    storageKey: "todo-app.tasks",
  };
}

describe("StartupErrorScreen", () => {
  it.each(simpleFailures)("shows the message for %o without Start fresh", (failure, text) => {
    render(<StartupErrorScreen failure={failure} reload={vi.fn()} />);
    expect(screen.getByRole("heading", { level: 1, name: "Something went wrong" })).toBeVisible();
    expect(screen.getByRole("alert")).toHaveTextContent(text);
    expect(screen.queryByRole("button", { name: "Start fresh" })).not.toBeInTheDocument();
  });

  it("offers Start fresh for unreadable saved data", () => {
    render(<StartupErrorScreen failure={savedDataFailure()} reload={vi.fn()} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Your saved tasks could not be loaded.");
    expect(screen.getByRole("button", { name: "Start fresh" })).toBeVisible();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("keeps the saved data when the confirmation is cancelled", async () => {
    const user = userEvent.setup();
    const reload = vi.fn();
    render(<StartupErrorScreen failure={savedDataFailure()} reload={reload} />);

    await user.click(screen.getByRole("button", { name: "Start fresh" }));
    const dialog = screen.getByRole("alertdialog", { name: "Delete saved tasks?" });
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    expect(dialog).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(window.localStorage.getItem("todo-app.tasks")).toBe("{bad");
    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Start fresh" })).toHaveFocus();
  });

  it("clears the saved data and reloads after confirmation", async () => {
    const user = userEvent.setup();
    const reload = vi.fn();
    render(<StartupErrorScreen failure={savedDataFailure()} reload={reload} />);

    await user.click(screen.getByRole("button", { name: "Start fresh" }));
    await user.click(screen.getByRole("button", { name: "Delete and start fresh" }));
    expect(window.localStorage.getItem("todo-app.tasks")).toBeNull();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
