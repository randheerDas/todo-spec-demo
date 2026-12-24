/**
 * Turns any thrown value into a readable message for logs and error screens.
 * @spec Foundational, FR-012 (Tasks T024, T026)
 */
export function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
