import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "../../src/components/EmptyState";

describe("EmptyState", () => {
  it("shows the All message", () => {
    render(<EmptyState filter="all" />);
    expect(screen.getByText("No tasks yet.")).toBeVisible();
  });

  it("shows the Active message", () => {
    render(<EmptyState filter="active" />);
    expect(screen.getByText("No active tasks.")).toBeVisible();
  });

  it("shows the Completed message", () => {
    render(<EmptyState filter="completed" />);
    expect(screen.getByText("No completed tasks.")).toBeVisible();
  });
});
