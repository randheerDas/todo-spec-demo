import { act, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { makeTask } from "../helpers";
import { renderApp, STORAGE_KEY } from "./renderApp";

describe("App shell", () => {
  it("renders the heading and the task list", () => {
    renderApp([makeTask(1)]);
    expect(screen.getByRole("heading", { level: 1, name: "To-Do List" })).toBeVisible();
    expect(screen.getByRole("list", { name: "Tasks" })).toBeInTheDocument();
  });

  it("switches to the saved-data error screen when another tab writes invalid data", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { reload } = renderApp([makeTask(1)]);
    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: STORAGE_KEY,
          newValue: "{bad",
          storageArea: localStorage,
        }),
      );
    });
    expect(screen.getByRole("heading", { name: "Something went wrong" })).toBeVisible();
    expect(screen.getByRole("alert")).toHaveTextContent("Your saved tasks could not be loaded.");
    expect(screen.queryByRole("list", { name: "Tasks" })).not.toBeInTheDocument();
    expect(reload).not.toHaveBeenCalled();
  });

  it("shows the save error alert when saving fails", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { store } = renderApp([makeTask(1)]);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    act(() => {
      store.dispatch({ type: "replaceAll", tasks: [makeTask(2)] });
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Your changes could not be saved.");
  });
});
