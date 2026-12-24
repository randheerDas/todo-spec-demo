import { render } from "@testing-library/react";
import { vi } from "vitest";
import { App } from "../../src/components/App";
import type { Task } from "../../src/domain/task";
import { createTaskStore } from "../../src/state/taskStore";
import { fixedNow, idSequence } from "../helpers";

export const STORAGE_KEY = "todo-app.tasks";

export function renderApp(initialTasks: readonly Task[] = [], storage: Storage = localStorage) {
  const store = createTaskStore({
    storage,
    storageKey: STORAGE_KEY,
    initialTasks,
    eventTarget: window,
  });
  const reload = vi.fn();
  const view = render(
    <App store={store} deps={{ newId: idSequence(), now: fixedNow }} reload={reload} />,
  );
  return { ...view, store, reload };
}

export function savedTasks(): unknown {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw === null ? null : (JSON.parse(raw) as { tasks: unknown }).tasks;
}
