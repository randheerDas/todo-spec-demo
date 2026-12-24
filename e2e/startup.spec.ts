import { expect, test } from "@playwright/test";

const KEY = "todo-app.tasks";

test.describe("fail-fast startup checks", () => {
  test("unreadable saved data shows the error screen; Cancel keeps data", async ({ page }) => {
    await page.addInitScript((key) => {
      if (sessionStorage.getItem("seeded") === null) {
        localStorage.setItem(key, "{bad");
        sessionStorage.setItem("seeded", "1");
      }
    }, KEY);
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Something went wrong" })).toBeVisible();
    await expect(page.getByRole("alert")).toHaveText("Your saved tasks could not be loaded.");
    await expect(page.getByRole("list", { name: "Tasks" })).toHaveCount(0);

    await page.getByRole("button", { name: "Start fresh" }).click();
    await page.getByRole("button", { name: "Cancel" }).click();
    expect(await page.evaluate((key) => localStorage.getItem(key), KEY)).toBe("{bad");
  });

  test("Start fresh with confirmation yields an empty list", async ({ page }) => {
    await page.addInitScript((key) => {
      if (sessionStorage.getItem("seeded") === null) {
        localStorage.setItem(key, "{bad");
        sessionStorage.setItem("seeded", "1");
      }
    }, KEY);
    await page.goto("/");

    await page.getByRole("button", { name: "Start fresh" }).click();
    await page.getByRole("button", { name: "Delete and start fresh" }).click();

    await expect(page.getByRole("heading", { name: "To-Do List" })).toBeVisible();
    await expect(page.getByText("No tasks yet.")).toBeVisible();
  });

  test("blocked storage shows the storage-unavailable screen", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("The operation is insecure.", "SecurityError");
        },
      });
    });
    await page.goto("/");

    await expect(page.getByRole("alert")).toHaveText(
      "Your browser is blocking storage, so tasks cannot be saved.",
    );
    await expect(page.getByRole("button", { name: "Start fresh" })).toHaveCount(0);
  });
});
