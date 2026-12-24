import { expect, test } from "@playwright/test";
import { addTask, checkbox, deleteButton, expectTitles } from "./helpers";

test.describe("US4: delete tasks", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await addTask(page, "Alpha");
    await addTask(page, "Bravo");
    await addTask(page, "Charlie");
    await checkbox(page, "Bravo").check();
  });

  test("deletes an active task from every view", async ({ page }) => {
    await deleteButton(page, "Alpha").click();
    await expectTitles(page, ["Bravo", "Charlie"]);
    await page.getByRole("button", { name: "Active" }).click();
    await expectTitles(page, ["Charlie"]);
  });

  test("deletes a completed task", async ({ page }) => {
    await deleteButton(page, "Bravo").click();
    await page.getByRole("button", { name: "Completed" }).click();
    await expect(page.getByText("No completed tasks.")).toBeVisible();
  });

  test("shows the empty state after the last task is deleted", async ({ page }) => {
    await deleteButton(page, "Alpha").click();
    await deleteButton(page, "Bravo").click();
    await deleteButton(page, "Charlie").click();
    await expect(page.getByText("No tasks yet.")).toBeVisible();
  });

  test("Undo within 5 seconds restores position and state", async ({ page }) => {
    await deleteButton(page, "Bravo").click();
    await expect(page.getByRole("status", { name: "Task deleted" })).toBeVisible();
    await page.getByRole("button", { name: "Undo" }).click();
    await expectTitles(page, ["Alpha", "Bravo", "Charlie"]);
    await expect(checkbox(page, "Bravo")).toBeChecked();
  });

  test("the deletion becomes permanent after 5 seconds", async ({ page }) => {
    await page.clock.install();
    await deleteButton(page, "Alpha").click();
    await expect(page.getByRole("button", { name: "Undo" })).toBeVisible();
    await page.clock.runFor(5000);
    await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);
    await page.reload();
    await expectTitles(page, ["Bravo", "Charlie"]);
  });

  test("deletion and undo are reflected in another open tab", async ({ page, context }) => {
    const other = await context.newPage();
    await other.goto("/");
    await expectTitles(other, ["Alpha", "Bravo", "Charlie"]);

    await deleteButton(page, "Alpha").click();
    await expectTitles(other, ["Bravo", "Charlie"]);

    await page.getByRole("button", { name: "Undo" }).click();
    await expectTitles(other, ["Alpha", "Bravo", "Charlie"]);
  });
});
