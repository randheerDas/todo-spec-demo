import { expect, test } from "@playwright/test";
import { addTask, checkbox } from "./helpers";

test.describe("US2: mark tasks as completed", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await addTask(page, "Buy milk");
    await addTask(page, "Call mom");
  });

  test("completed tasks stay visible and are marked", async ({ page }) => {
    await checkbox(page, "Buy milk").check();
    await expect(checkbox(page, "Buy milk")).toBeChecked();
    const row = page.getByRole("listitem").filter({ hasText: "Buy milk" });
    await expect(row).toHaveAttribute("data-completed", "true");
    await expect(page.getByText("1 item left")).toBeVisible();
  });

  test("a completed task can be marked active again", async ({ page }) => {
    await checkbox(page, "Buy milk").check();
    await checkbox(page, "Buy milk").uncheck();
    await expect(checkbox(page, "Buy milk")).not.toBeChecked();
    await expect(page.getByText("2 items left")).toBeVisible();
  });

  test("completed tasks remain after other changes and a reload", async ({ page }) => {
    await checkbox(page, "Buy milk").check();
    await addTask(page, "Walk dog");
    await checkbox(page, "Call mom").check();
    await page.reload();
    await expect(checkbox(page, "Buy milk")).toBeChecked();
    await expect(checkbox(page, "Call mom")).toBeChecked();
    await expect(checkbox(page, "Walk dog")).not.toBeChecked();
  });

  test("completion is reflected in another open tab", async ({ page, context }) => {
    const other = await context.newPage();
    await other.goto("/");
    await expect(checkbox(other, "Buy milk")).not.toBeChecked();
    await checkbox(page, "Buy milk").check();
    await expect(checkbox(other, "Buy milk")).toBeChecked();
  });
});
