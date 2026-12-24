import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { UndoNotice } from "../../src/components/UndoNotice";
import { makeTask } from "../helpers";

describe("UndoNotice", () => {
  it("shows Task deleted with an Undo button while a deletion is pending", async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();
    render(<UndoNotice pending={{ task: makeTask(1), index: 0 }} onUndo={onUndo} />);
    expect(screen.getByRole("status", { name: "Task deleted" })).toHaveTextContent("Task deleted");
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledExactlyOnceWith({ task: makeTask(1), index: 0 });
  });

  it("renders only an empty live region when nothing is pending", () => {
    const { container } = render(<UndoNotice pending={null} onUndo={vi.fn()} />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(container.querySelector("[aria-live='polite']")).toBeEmptyDOMElement();
  });
});
