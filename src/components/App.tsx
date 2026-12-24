import { useRef, useState } from "react";
import { countActive, filterTasks, type Filter } from "../domain/filter";
import type { TaskDeps } from "../domain/task";
import { useFocusRequest } from "../hooks/useFocusRequest";
import { useTasks } from "../hooks/useTasks";
import type { PendingDeletion } from "../hooks/useUndoDelete";
import type { TaskStore } from "../state/taskStore";
import { EmptyState } from "./EmptyState";
import { FilterBar } from "./FilterBar";
import { ItemsLeft } from "./ItemsLeft";
import { SaveErrorAlert } from "./SaveErrorAlert";
import { StartupErrorScreen } from "./StartupErrorScreen";
import { TaskForm } from "./TaskForm";
import { TaskList } from "./TaskList";
import { UndoNotice } from "./UndoNotice";

interface Props {
  store: TaskStore;
  deps: TaskDeps;
  reload: () => void;
}

/**
 * Root component: task form, filter bar, task list, items-left count, and undo notice.
 * @spec Foundational, US1, US2, US3, US4, FR-001, FR-005, FR-007, FR-008, FR-008a, FR-009, FR-010, FR-012, FR-013 (Tasks T031, T051, T060, T069, T082, T087)
 */
export function App({ store, deps, reload }: Props) {
  const { tasks, saveError, syncError, pendingDeletion, add, toggle, remove, undo } = useTasks(
    store,
    deps,
  );
  // Per tab, not persisted (data-model.md Filter).
  const [filter, setFilter] = useState<Filter>("all");
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestFocus = useFocusRequest(listRef, inputRef);
  const visibleTasks = filterTasks(tasks, filter);

  if (syncError !== null) {
    return (
      <StartupErrorScreen
        failure={{
          status: "error",
          reason: "saved-data-invalid",
          detail: syncError,
          storage: store.storage,
          storageKey: store.storageKey,
        }}
        reload={reload}
      />
    );
  }

  function handleDelete(id: string): void {
    const index = visibleTasks.findIndex((task) => task.id === id);
    const neighbor = visibleTasks[index + 1] ?? visibleTasks[index - 1];
    remove(id);
    requestFocus(neighbor === undefined ? { kind: "input" } : { kind: "task", id: neighbor.id });
  }

  function handleUndo(deletion: PendingDeletion): void {
    undo();
    // Falls back to the title input if the restored row is hidden by the current filter.
    requestFocus({ kind: "task", id: deletion.task.id });
  }

  return (
    <main className="app">
      <div className="card">
        <h1>To-Do List</h1>
        <SaveErrorAlert visible={saveError} />
        <TaskForm onAdd={add} inputRef={inputRef} />
        <FilterBar value={filter} onChange={setFilter} />
        <TaskList
          tasks={visibleTasks}
          onToggle={toggle}
          onDelete={handleDelete}
          listRef={listRef}
        />
        {visibleTasks.length === 0 && <EmptyState filter={filter} />}
        <ItemsLeft count={countActive(tasks)} />
      </div>
      <UndoNotice pending={pendingDeletion} onUndo={handleUndo} />
    </main>
  );
}
