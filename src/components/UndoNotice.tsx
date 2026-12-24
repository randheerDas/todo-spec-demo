import type { PendingDeletion } from "../hooks/useUndoDelete";

interface Props {
  pending: PendingDeletion | null;
  /** Receives the deletion being undone, which is always the one on display. */
  onUndo: (deletion: PendingDeletion) => void;
}

/**
 * The polite live region is always mounted so the notice is announced when it appears.
 * @spec US4, FR-008a, FR-013 (Tasks T081, T087)
 */
export function UndoNotice({ pending, onUndo }: Props) {
  return (
    <div aria-live="polite">
      {pending !== null && (
        <div role="status" aria-label="Task deleted" className="undo-notice">
          <span>Task deleted</span>
          <button
            type="button"
            onClick={() => {
              onUndo(pending);
            }}
          >
            Undo
          </button>
        </div>
      )}
    </div>
  );
}
