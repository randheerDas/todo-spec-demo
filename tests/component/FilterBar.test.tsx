import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FilterBar } from "../../src/components/FilterBar";

describe("FilterBar", () => {
  it("renders three filter buttons in a group, with the selected one pressed", () => {
    render(<FilterBar value="active" onChange={vi.fn()} />);
    const group = screen.getByRole("group", { name: "Filter tasks" });
    const buttons = within(group).getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["All", "Active", "Completed"]);
    expect(screen.getByRole("button", { name: "Active" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "false");
  });

  it("calls onChange with the chosen filter", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FilterBar value="all" onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Completed" }));
    expect(onChange).toHaveBeenCalledWith("completed");
  });
});
