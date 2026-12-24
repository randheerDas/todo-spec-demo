import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TaskForm } from "../../src/components/TaskForm";

function setup() {
  const onAdd = vi.fn();
  const user = userEvent.setup();
  render(<TaskForm onAdd={onAdd} />);
  const input = screen.getByRole("textbox", { name: "Task title" });
  return { onAdd, user, input };
}

describe("TaskForm", () => {
  it("is a form named Add task with an Add button", () => {
    setup();
    expect(screen.getByRole("form", { name: "Add task" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
  });

  it("submits a trimmed title with the Add button, then clears and keeps focus", async () => {
    const { onAdd, user, input } = setup();
    await user.type(input, "  Buy milk ");
    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(onAdd).toHaveBeenCalledWith("Buy milk");
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
  });

  it("submits with Enter", async () => {
    const { onAdd, user, input } = setup();
    await user.type(input, "Call mom{Enter}");
    expect(onAdd).toHaveBeenCalledWith("Call mom");
  });

  it("rejects an empty or whitespace-only title with an alert", async () => {
    const { onAdd, user, input } = setup();
    await user.type(input, "   {Enter}");
    expect(onAdd).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Task title cannot be empty.");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("clears the validation message when the input changes", async () => {
    const { user, input } = setup();
    await user.type(input, "{Enter}");
    expect(screen.getByRole("alert")).toBeInTheDocument();
    await user.type(input, "a");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(input).toHaveAttribute("aria-invalid", "false");
  });

  it("shows a live counter linked to the input", async () => {
    const { user, input } = setup();
    const counter = screen.getByText("0/200");
    expect(counter).toHaveAttribute("data-over-limit", "false");
    expect(input.getAttribute("aria-describedby")).toContain(counter.id);
    await user.type(input, "  abc ");
    expect(screen.getByText("3/200")).toBe(counter);
  });

  it("keeps over-limit text intact, flags the counter, and blocks submit", async () => {
    const { onAdd, user, input } = setup();
    const long = "x".repeat(205);
    await user.click(input);
    await user.paste(long);
    expect(input).toHaveValue(long);
    const counter = screen.getByText("205/200");
    expect(counter).toHaveAttribute("data-over-limit", "true");

    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(onAdd).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Task title must be 200 characters or fewer.",
    );
    expect(input).toHaveValue(long);
    expect(input.getAttribute("aria-describedby")).toContain(screen.getByRole("alert").id);
  });
});
