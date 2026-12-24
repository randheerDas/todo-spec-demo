import { expect, test, type Locator, type Page } from "@playwright/test";
import { checkbox, deleteButton, expectTitles } from "./helpers";

/** Presses Tab until `target` has focus (keyboard only; fails after 30 presses). */
async function tabTo(page: Page, target: Locator, key: string): Promise<void> {
  for (let i = 0; i < 30; i++) {
    if (await target.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press(key);
  }
  throw new Error("Could not reach the element with the keyboard");
}

test("every action works with the keyboard alone (FR-013, SC-006)", async ({
  page,
  browserName,
}) => {
  // WebKit only moves focus to buttons and checkboxes with Alt+Tab (macOS convention).
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
  await page.goto("/");

  const input = page.getByRole("textbox", { name: "Task title" });
  await tabTo(page, input, tab);
  await page.keyboard.type("Alpha");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Bravo");
  await page.keyboard.press("Enter");
  await expectTitles(page, ["Alpha", "Bravo"]);

  await tabTo(page, checkbox(page, "Alpha"), tab);
  await page.keyboard.press("Space");
  await expect(checkbox(page, "Alpha")).toBeChecked();

  const completed = page.getByRole("button", { name: "Completed" });
  await tabTo(page, completed, tab);
  await page.keyboard.press("Enter");
  await expectTitles(page, ["Alpha"]);

  const all = page.getByRole("button", { name: "All" });
  await tabTo(page, all, tab);
  await page.keyboard.press("Enter");
  await expectTitles(page, ["Alpha", "Bravo"]);

  await tabTo(page, deleteButton(page, "Bravo"), tab);
  await page.keyboard.press("Enter");
  await expectTitles(page, ["Alpha"]);
  await expect(checkbox(page, "Alpha")).toBeFocused();

  await tabTo(page, page.getByRole("button", { name: "Undo" }), tab);
  await page.keyboard.press("Enter");
  await expectTitles(page, ["Alpha", "Bravo"]);
  await expect(checkbox(page, "Bravo")).toBeFocused();
});
