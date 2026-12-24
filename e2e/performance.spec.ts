import { expect, test, type Page } from "@playwright/test";
import { KEY } from "./helpers";

const TASK_COUNT = 500;
const BUDGET_MS = 100;

function seed(): string {
  const tasks = Array.from({ length: TASK_COUNT }, (_, i) => ({
    id: idFor(i + 1),
    title: `Task ${(i + 1).toString()}`,
    completed: i % 2 === 1,
    createdAt: new Date(Date.UTC(2026, 11, 9, 10, 0, 0, i)).toISOString(),
  }));
  return JSON.stringify({ version: 1, tasks });
}

function idFor(n: number): string {
  return `00000000-0000-4000-8000-${n.toString().padStart(12, "0")}`;
}

type Action = { kind: "click"; selector: string } | { kind: "submit"; selector: string };
type Done =
  | { kind: "attr"; selector: string; attr: string; value: string }
  | { kind: "count"; selector: string; count: number }
  | { kind: "absent"; selector: string };

/** Performs `action` in the page, waits for the next frame, and reports elapsed ms and `done`. */
async function timeInPage(page: Page, action: Action, done: Done) {
  return page.evaluate(
    async ([a, d]) => {
      const start = performance.now();
      const target = document.querySelector(a.selector);
      if (a.kind === "click" && target instanceof HTMLElement) target.click();
      if (a.kind === "submit" && target instanceof HTMLFormElement) target.requestSubmit();
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
      const ms = performance.now() - start;
      let ok: boolean;
      if (d.kind === "attr")
        ok = document.querySelector(d.selector)?.getAttribute(d.attr) === d.value;
      else if (d.kind === "count") ok = document.querySelectorAll(d.selector).length === d.count;
      else ok = document.querySelector(d.selector) === null;
      return { ms, ok };
    },
    [action, done] as const,
  );
}

test.describe(`responsiveness with ${TASK_COUNT.toString()} tasks (SC-002)`, () => {
  test.beforeEach(async ({ page }) => {
    const value = seed();
    await page.addInitScript(
      ([key, stored]) => {
        if (sessionStorage.getItem("seeded") === null) {
          localStorage.setItem(key, stored);
          sessionStorage.setItem("seeded", "1");
        }
      },
      [KEY, value] as const,
    );
    await page.goto("/");
    await expect(page.getByRole("list", { name: "Tasks" }).getByRole("listitem")).toHaveCount(
      TASK_COUNT,
    );
  });

  test("toggle, add, and delete each reflect on screen within 100 ms", async ({ page }) => {
    const row1 = `[data-task-id="${idFor(1)}"]`;
    const toggle = await timeInPage(
      page,
      { kind: "click", selector: `${row1} input[type="checkbox"]` },
      { kind: "attr", selector: row1, attr: "data-completed", value: "true" },
    );
    expect(toggle.ok).toBe(true);
    expect(toggle.ms).toBeLessThan(BUDGET_MS);

    await page.getByRole("textbox", { name: "Task title" }).fill("One more");
    const add = await timeInPage(
      page,
      { kind: "submit", selector: 'form[aria-label="Add task"]' },
      { kind: "count", selector: 'ul[aria-label="Tasks"] > li', count: TASK_COUNT + 1 },
    );
    expect(add.ok).toBe(true);
    expect(add.ms).toBeLessThan(BUDGET_MS);

    const row2 = `[data-task-id="${idFor(2)}"]`;
    const remove = await timeInPage(
      page,
      { kind: "click", selector: `${row2} button` },
      { kind: "absent", selector: row2 },
    );
    expect(remove.ok).toBe(true);
    expect(remove.ms).toBeLessThan(BUDGET_MS);
  });
});
