import { z } from "zod";

/**
 * localStorage key used when VITE_STORAGE_KEY is not set.
 * @spec Foundational, FR-011 (Tasks T022)
 */
export const DEFAULT_STORAGE_KEY = "todo-app.tasks";

/** data-model.md AppConfig.storageKey, read from VITE_STORAGE_KEY. */
const EnvSchema = z
  .object({ VITE_STORAGE_KEY: z.string().min(1).optional() })
  .transform((env) => ({ storageKey: env.VITE_STORAGE_KEY ?? DEFAULT_STORAGE_KEY }));

/**
 * Validated app configuration.
 * @spec Foundational, FR-012 (Tasks T022)
 */
export type AppConfig = z.output<typeof EnvSchema>;

/**
 * Result of parseConfig: the config, or why it is invalid.
 * @spec Foundational, FR-012 (Tasks T022)
 */
export type ConfigResult = { ok: true; config: AppConfig } | { ok: false; detail: string };

/**
 * Validates environment variables into an AppConfig without throwing.
 * @spec Foundational, FR-011, FR-012 (Tasks T022)
 */
export function parseConfig(env: Readonly<Record<string, unknown>>): ConfigResult {
  const result = EnvSchema.safeParse(env);
  return result.success
    ? { ok: true, config: result.data }
    : { ok: false, detail: z.prettifyError(result.error) };
}
