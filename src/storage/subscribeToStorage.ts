/**
 * Arguments for subscribeToStorage: event target, storage area, key, and change handler.
 * @spec Foundational, FR-011a (Tasks T025)
 */
export interface StorageSubscription {
  target: Pick<Window, "addEventListener" | "removeEventListener">;
  storage: Storage;
  key: string;
  /** Called with the key's new value; `null` when it was removed or the area was cleared. */
  onChange: (newValue: string | null) => void;
}

/**
 * Listens for changes made to `key` by other tabs. Returns an unsubscribe function.
 * @spec Foundational, FR-011a (Tasks T025)
 */
export function subscribeToStorage({
  target,
  storage,
  key,
  onChange,
}: StorageSubscription): () => void {
  const listener = (event: StorageEvent): void => {
    if (event.storageArea !== storage) return;
    if (event.key === null) onChange(null);
    else if (event.key === key) onChange(event.newValue);
  };
  target.addEventListener("storage", listener);
  return () => {
    target.removeEventListener("storage", listener);
  };
}
