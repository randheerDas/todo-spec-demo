/**
 * Announces how many active tasks remain, e.g. "2 items left".
 * @spec US1, FR-009 (Tasks T050)
 */
export function ItemsLeft({ count }: { count: number }) {
  return (
    <p role="status" className="items-left">
      {count} {count === 1 ? "item" : "items"} left
    </p>
  );
}
