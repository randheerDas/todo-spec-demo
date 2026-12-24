import { expect, test } from "@playwright/test";
import { addTask, expectTitles } from "./helpers";

test.describe("US1: add tasks and see them in a list", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("shows the empty state on first visit", async ({ page }) => {
    await expect(page.getByText("No tasks yet.")).toBeVisible();
  });

  test("adds a task as active and clears the input", async ({ page }) => {
    await addTask(page, "Buy milk");
    await expectTitles(page, ["Buy milk"]);
    await expect(page.getByRole("textbox", { name: "Task title" })).toHaveValue("");
    await expect(page.getByText("1 item left")).toBeVisible();
  });

  test("rejects a whitespace-only title", async ({ page }) => {
    await addTask(page, "   ");
    await expect(page.getByRole("alert")).toHaveText("Task title cannot be empty.");
    await expect(page.getByText("No tasks yet.")).toBeVisible();
  });

  test("trims surrounding spaces", async ({ page }) => {
    await addTask(page, "  Call mom  ");
    await expectTitles(page, ["Call mom"]);
  });

  test("blocks a pasted 205-character title without truncating it", async ({ page }) => {
    const long = "x".repeat(205);
    const input = page.getByRole("textbox", { name: "Task title" });
    await input.fill(long);
    await expect(page.getByText("205/200")).toHaveAttribute("data-over-limit", "true");
    await page.getByRole("button", { name: "Add" }).click();
    await expect(page.getByRole("alert")).toHaveText("Task title must be 200 characters or fewer.");
    await expect(input).toHaveValue(long);
    await expect(page.getByText("No tasks yet.")).toBeVisible();
  });

  test("keeps tasks after reload (FR-011)", async ({ page }) => {
    await addTask(page, "First");
    await addTask(page, "Second");
    await page.reload();
    await expectTitles(page, ["First", "Second"]);
  });

  test("shows added tasks in another open tab (FR-011a)", async ({ page, context }) => {
    const other = await context.newPage();
    await other.goto("/");
    await expect(other.getByText("No tasks yet.")).toBeVisible();
    await addTask(page, "From tab one");
    await expectTitles(other, ["From tab one"]);
  });

  test("displays markup-like titles literally (FR-014)", async ({ page }) => {
    await addTask(page, "<b>hi</b>");
    await expect(page.getByText("<b>hi</b>")).toBeVisible();
  });
});
