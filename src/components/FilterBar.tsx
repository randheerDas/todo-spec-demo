import { FILTERS, type Filter } from "../domain/filter";

const LABELS: Readonly<Record<Filter, string>> = {
  all: "All",
  active: "Active",
  completed: "Completed",
};

interface Props {
  value: Filter;
  onChange: (filter: Filter) => void;
}

/**
 * All / Active / Completed toggle buttons; the selected one has aria-pressed.
 * @spec US3, FR-007, FR-013 (Tasks T067)
 */
export function FilterBar({ value, onChange }: Props) {
  return (
    <div role="group" aria-label="Filter tasks" className="filters">
      {FILTERS.map((filter) => (
        <button
          key={filter}
          type="button"
          aria-pressed={filter === value}
          onClick={() => {
            onChange(filter);
          }}
        >
          {LABELS[filter]}
        </button>
      ))}
    </div>
  );
}
