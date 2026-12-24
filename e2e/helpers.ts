import { expect, type Page } from "@playwright/test";

export const KEY = "todo-app.tasks";

export async function addTask(page: Page, title: string): Promise<void> {
  const input = page.getByRole("textbox", { name: "Task title" });
  await input.fill(title);
  await input.press("Enter");
}

export async function expectTitles(page: Page, titles: readonly string[]): Promise<void> {
  await expect(page.getByRole("list", { name: "Tasks" }).getByRole("listitem")).toHaveText(
    titles.map((t) => new RegExp(escapeRegExp(t))),
  );
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function checkbox(page: Page, title: string) {
  return page.getByRole("checkbox", { name: `Mark "${title}" as completed` });
}

export function deleteButton(page: Page, title: string) {
  return page.getByRole("button", { name: `Delete "${title}"` });
}
