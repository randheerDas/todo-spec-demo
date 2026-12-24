import type { Task } from "../domain/task";
import { parseStoredValue, probeStorage } from "../storage/taskStorage";
import { parseConfig, type AppConfig } from "./config";
import { describeError } from "./describeError";

/**
 * A failed startup check: which check failed, plus what is needed to report it and recover.
 * @spec Foundational, FR-012, FR-012a (Tasks T026)
 */
export type StartupFailure =
  | {
      status: "error";
      reason: "config-invalid" | "storage-unavailable" | "crypto-unavailable";
      detail: string;
    }
  | {
      status: "error";
      reason: "saved-data-invalid";
      detail: string;
      storage: Storage;
      storageKey: string;
    };

/**
 * Which startup check failed.
 * @spec Foundational, FR-012 (Tasks T026)
 */
export type StartupFailureReason = StartupFailure["reason"];

/**
 * Outcome of runStartupChecks: everything the app needs to start, or the first failure.
 * @spec Foundational, FR-011, FR-012 (Tasks T026)
 */
export type StartupResult =
  | {
      status: "ok";
      config: AppConfig;
      storage: Storage;
      initialTasks: readonly Task[];
      newId: () => string;
    }
  | StartupFailure;

/**
 * Browser dependencies the startup checks use, injected so tests can replace them.
 * @spec Foundational, FR-012 (Tasks T026)
 */
export interface StartupEnv {
  importMetaEnv: Readonly<Record<string, unknown>>;
  /** May throw (e.g. SecurityError when site data is blocked). */
  getStorage: () => Storage | undefined;
  crypto: Partial<Pick<Crypto, "randomUUID">> | undefined;
}

/**
 * Fail-fast checks run before the first render (constitution Principle V, research R7).
 * Order: config → storage → crypto → saved data.
 * @spec Foundational, FR-011, FR-012, FR-012a (Tasks T026)
 */
export function runStartupChecks(env: StartupEnv): StartupResult {
  const configResult = parseConfig(env.importMetaEnv);
  if (!configResult.ok) {
    return { status: "error", reason: "config-invalid", detail: configResult.detail };
  }

  let storage: Storage | undefined;
  try {
    storage = env.getStorage();
  } catch (error) {
    return { status: "error", reason: "storage-unavailable", detail: describeError(error) };
  }
  if (storage === undefined || !probeStorage(storage)) {
    return {
      status: "error",
      reason: "storage-unavailable",
      detail: "localStorage is missing or cannot be written",
    };
  }

  const cryptoApi = env.crypto;
  if (cryptoApi?.randomUUID === undefined) {
    return {
      status: "error",
      reason: "crypto-unavailable",
      detail: "crypto.randomUUID is not available",
    };
  }
  const randomUUID = cryptoApi.randomUUID.bind(cryptoApi);

  const { storageKey } = configResult.config;
  const loaded = parseStoredValue(storage.getItem(storageKey));
  if (!loaded.ok) {
    return {
      status: "error",
      reason: "saved-data-invalid",
      detail: loaded.detail,
      storage,
      storageKey,
    };
  }

  return {
    status: "ok",
    config: configResult.config,
    storage,
    initialTasks: loaded.tasks,
    newId: () => randomUUID(),
  };
}
