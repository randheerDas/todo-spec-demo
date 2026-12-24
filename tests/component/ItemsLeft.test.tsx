import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ItemsLeft } from "../../src/components/ItemsLeft";

describe("ItemsLeft", () => {
  it.each([
    [0, "0 items left"],
    [1, "1 item left"],
    [2, "2 items left"],
  ])("shows %i as %s in a status region", (count, text) => {
    render(<ItemsLeft count={count} />);
    expect(screen.getByRole("status")).toHaveTextContent(text);
  });
});
