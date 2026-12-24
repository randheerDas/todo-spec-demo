import type { Task } from "../domain/task";

/**
 * Callbacks a task row uses to toggle or delete its task.
 * @spec US2, US4, FR-005, FR-008 (Tasks T059, T080)
 */
export interface TaskActions {
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

/**
 * One task row: completion checkbox, plain-text title, and delete button.
 * @spec US1, US2, US4, FR-005, FR-006, FR-008, FR-013, FR-014 (Tasks T049, T059, T080)
 */
export function TaskItem({ task, onToggle, onDelete }: { task: Task } & TaskActions) {
  return (
    <li className="task-item" data-completed={task.completed} data-task-id={task.id}>
      <input
        type="checkbox"
        checked={task.completed}
        aria-label={`Mark "${task.title}" as completed`}
        onChange={() => {
          onToggle(task.id);
        }}
      />
      <span className="title">{task.title}</span>
      <button
        type="button"
        aria-label={`Delete "${task.title}"`}
        onClick={() => {
          onDelete(task.id);
        }}
      >
        Delete
      </button>
    </li>
  );
}
