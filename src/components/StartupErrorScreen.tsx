import { useEffect, useId, useRef, useState } from "react";
import type { StartupFailure, StartupFailureReason } from "../startup/runStartupChecks";

const MESSAGES: Readonly<Record<StartupFailureReason, string>> = {
  "config-invalid": "The app is misconfigured and cannot start.",
  "storage-unavailable": "Your browser is blocking storage, so tasks cannot be saved.",
  "crypto-unavailable": "Your browser is missing features this app needs.",
  "saved-data-invalid": "Your saved tasks could not be loaded.",
};

interface Props {
  failure: StartupFailure;
  reload: () => void;
}

/**
 * Error screen for failed startup checks, with a confirmed "Start fresh" for unreadable data.
 * @spec Foundational, FR-012, FR-012a (Tasks T030)
 */
export function StartupErrorScreen({ failure, reload }: Props) {
  return (
    <main className="app">
      <div className="card">
        <h1>Something went wrong</h1>
        <p role="alert">{MESSAGES[failure.reason]}</p>
        {failure.reason === "saved-data-invalid" && (
          <StartFresh
            onConfirm={() => {
              failure.storage.removeItem(failure.storageKey);
              reload();
            }}
          />
        )}
      </div>
    </main>
  );
}

function StartFresh({ onConfirm }: { onConfirm: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const titleId = useId();
  const startRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const wasConfirming = useRef(false);

  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
    else if (wasConfirming.current) startRef.current?.focus();
    wasConfirming.current = confirming;
  }, [confirming]);

  if (!confirming) {
    return (
      <button
        ref={startRef}
        type="button"
        onClick={() => {
          setConfirming(true);
        }}
      >
        Start fresh
      </button>
    );
  }

  return (
    <div role="alertdialog" aria-modal="false" aria-labelledby={titleId} className="dialog">
      <h2 id={titleId}>Delete saved tasks?</h2>
      <p>Your saved tasks will be permanently deleted and you will start with an empty list.</p>
      <div className="dialog-actions">
        <button type="button" className="primary" onClick={onConfirm}>
          Delete and start fresh
        </button>
        <button
          ref={cancelRef}
          type="button"
          onClick={() => {
            setConfirming(false);
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
