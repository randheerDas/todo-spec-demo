import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SaveErrorAlert } from "../../src/components/SaveErrorAlert";

describe("SaveErrorAlert", () => {
  it("renders the alert when visible", () => {
    render(<SaveErrorAlert visible />);
    expect(screen.getByRole("alert")).toHaveTextContent("Your changes could not be saved.");
  });

  it("renders nothing when hidden", () => {
    render(<SaveErrorAlert visible={false} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
