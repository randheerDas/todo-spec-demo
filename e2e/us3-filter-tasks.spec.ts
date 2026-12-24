import { expect, test, type Page } from "@playwright/test";
import { addTask, checkbox, expectTitles } from "./helpers";

function filter(page: Page, name: "All" | "Active" | "Completed") {
  return page.getByRole("group", { name: "Filter tasks" }).getByRole("button", { name });
}

test.describe("US3: filter tasks by status", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await addTask(page, "Alpha");
    await addTask(page, "Bravo");
    await addTask(page, "Charlie");
    await checkbox(page, "Bravo").check();
  });

  test('"All" is selected by default and shows all tasks', async ({ page }) => {
    await expect(filter(page, "All")).toHaveAttribute("aria-pressed", "true");
    await expectTitles(page, ["Alpha", "Bravo", "Charlie"]);
  });

  test('"Active" shows only active tasks', async ({ page }) => {
    await filter(page, "Active").click();
    await expect(filter(page, "Active")).toHaveAttribute("aria-pressed", "true");
    await expectTitles(page, ["Alpha", "Charlie"]);
  });

  test('"Completed" shows only completed tasks', async ({ page }) => {
    await filter(page, "Completed").click();
    await expectTitles(page, ["Bravo"]);
  });

  test("completing a task under Active hides it there but keeps it elsewhere", async ({ page }) => {
    await filter(page, "Active").click();
    // click(), not check(): the row leaves the Active view as soon as it is completed.
    await checkbox(page, "Alpha").click();
    await expectTitles(page, ["Charlie"]);
    await filter(page, "All").click();
    await expectTitles(page, ["Alpha", "Bravo", "Charlie"]);
    await filter(page, "Completed").click();
    await expectTitles(page, ["Alpha", "Bravo"]);
  });

  test("an empty filter shows its own empty-state message", async ({ page }) => {
    await checkbox(page, "Alpha").check();
    await checkbox(page, "Charlie").check();
    await filter(page, "Active").click();
    await expect(page.getByText("No active tasks.")).toBeVisible();
  });

  test('the filter resets to "All" after reload and is independent per tab', async ({
    page,
    context,
  }) => {
    await filter(page, "Completed").click();
    const other = await context.newPage();
    await other.goto("/");
    await expect(filter(other, "All")).toHaveAttribute("aria-pressed", "true");
    await expect(filter(page, "Completed")).toHaveAttribute("aria-pressed", "true");

    await page.reload();
    await expect(filter(page, "All")).toHaveAttribute("aria-pressed", "true");
  });
});
