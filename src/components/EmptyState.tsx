import type { Filter } from "../domain/filter";

const MESSAGES: Readonly<Record<Filter, string>> = {
  all: "No tasks yet.",
  active: "No active tasks.",
  completed: "No completed tasks.",
};

/**
 * Shows the empty-state message for the current filter.
 * @spec US1, US3, FR-010 (Tasks T050, T068)
 */
export function EmptyState({ filter }: { filter: Filter }) {
  return <p className="empty">{MESSAGES[filter]}</p>;
}
