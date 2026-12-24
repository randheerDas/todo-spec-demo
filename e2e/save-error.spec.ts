import { expect, test } from "@playwright/test";
import { addTask, expectTitles } from "./helpers";

test("a failed save shows a non-blocking alert and keeps the list usable", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("No tasks yet.")).toBeVisible();

  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("The quota has been exceeded.", "QuotaExceededError");
    };
  });
  await addTask(page, "Unsaved task");

  await expect(page.getByRole("alert")).toHaveText("Your changes could not be saved.");
  await expectTitles(page, ["Unsaved task"]);
});
