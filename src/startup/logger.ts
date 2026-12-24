/**
 * Names of the structured error events the app logs.
 * @spec Foundational, FR-011, FR-012 (Tasks T023)
 */
export type LogEventName = "startup-check-failed" | "save-failed" | "sync-data-invalid";

/**
 * Structured error log (constitution Principle V).
 * @spec Foundational, FR-011, FR-012 (Tasks T023)
 */
export function logEvent(event: LogEventName, fields: Readonly<Record<string, unknown>>): void {
  console.error({ event, ...fields });
}
