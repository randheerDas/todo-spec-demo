import { useCallback, useEffect, useState } from "react";
import type { Task } from "../domain/task";

/**
 * How long the Undo notice stays open after a deletion, in milliseconds.
 * @spec US4, FR-008a (Tasks T078)
 */
export const UNDO_TIMEOUT_MS = 5000;

/**
 * data-model.md PendingDeletion: in memory only, at most one at a time.
 * @spec US4, FR-008a (Tasks T077, T078)
 */
export interface PendingDeletion {
  task: Task;
  index: number;
}

/**
 * Holds the most recent deletion until it is undone or the undo window closes.
 * @spec US4, FR-008a (Tasks T078)
 */
export interface UndoDelete {
  pending: PendingDeletion | null;
  /** Starts (or restarts) the undo window for a new deletion, replacing any earlier one. */
  hold: (deletion: PendingDeletion) => void;
  /** Returns the pending deletion, if any, and closes the window. */
  take: () => PendingDeletion | null;
}

/**
 * Tracks one pending deletion and closes its undo window after UNDO_TIMEOUT_MS.
 * @spec US4, FR-008a (Tasks T078)
 */
export function useUndoDelete(): UndoDelete {
  const [pending, setPending] = useState<PendingDeletion | null>(null);

  useEffect(() => {
    if (pending === null) return;
    const timer = setTimeout(() => {
      setPending(null);
    }, UNDO_TIMEOUT_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [pending]);

  const hold = useCallback((deletion: PendingDeletion) => {
    setPending(deletion);
  }, []);

  const take = useCallback(() => {
    setPending(null);
    return pending;
  }, [pending]);

  return { pending, hold, take };
}
