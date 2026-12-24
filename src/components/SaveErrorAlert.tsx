/**
 * Non-blocking alert shown when saving a change to storage fails.
 * @spec Foundational, FR-011 (Tasks T029)
 */
export function SaveErrorAlert({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <p role="alert" className="alert">
      Your changes could not be saved.
    </p>
  );
}
