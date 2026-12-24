import { useEffect, useRef, type RefObject } from "react";

/**
 * Where focus should go after the next render: a task row's checkbox, or the title input.
 * @spec US4, FR-013 (Tasks T082)
 */
export type FocusTarget = { kind: "task"; id: string } | { kind: "input" };

function findCheckbox(list: HTMLElement | null, id: string): HTMLInputElement | null {
  return (
    list?.querySelector<HTMLInputElement>(`[data-task-id="${id}"] input[type="checkbox"]`) ?? null
  );
}

/**
 * Moves focus after a list change (contracts/ui-contract.md): to the requested row,
 * or to the title input when that row is not rendered.
 * @spec US4, FR-008a, FR-013 (Tasks T082)
 */
export function useFocusRequest(
  listRef: RefObject<HTMLUListElement | null>,
  inputRef: RefObject<HTMLInputElement | null>,
): (target: FocusTarget) => void {
  const request = useRef<FocusTarget | null>(null);

  useEffect(() => {
    const target = request.current;
    if (target === null) return;
    request.current = null;
    const row = target.kind === "task" ? findCheckbox(listRef.current, target.id) : null;
    (row ?? inputRef.current)?.focus();
  });

  return (target) => {
    request.current = target;
  };
}
