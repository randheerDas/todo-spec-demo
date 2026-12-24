import type { RefObject } from "react";
import type { Task } from "../domain/task";
import { TaskItem, type TaskActions } from "./TaskItem";

interface Props extends TaskActions {
  tasks: readonly Task[];
  listRef?: RefObject<HTMLUListElement | null>;
}

/**
 * Renders tasks in creation order as a list of TaskItem rows.
 * @spec US1, US2, US4, FR-004, FR-005, FR-008 (Tasks T049, T059, T080)
 */
export function TaskList({ tasks, onToggle, onDelete, listRef }: Props) {
  return (
    <ul ref={listRef} aria-label="Tasks" className="task-list">
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onToggle={onToggle} onDelete={onDelete} />
      ))}
    </ul>
  );
}
