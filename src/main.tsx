/* v8 ignore file -- bare bootstrap: wires browser globals into tested modules (constitution IV) */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./components/App";
import { StartupErrorScreen } from "./components/StartupErrorScreen";
import { logEvent } from "./startup/logger";
import { runStartupChecks } from "./startup/runStartupChecks";
import { createTaskStore } from "./state/taskStore";
import "./styles.css";

const container = document.getElementById("root");
if (container === null) throw new Error("Missing #root element in index.html");
const root = createRoot(container);
const reload = (): void => {
  window.location.reload();
};

const result = runStartupChecks({
  importMetaEnv: import.meta.env,
  getStorage: () => window.localStorage,
  crypto: window.crypto,
});

if (result.status === "error") {
  logEvent("startup-check-failed", { reason: result.reason, detail: result.detail });
  root.render(
    <StrictMode>
      <StartupErrorScreen failure={result} reload={reload} />
    </StrictMode>,
  );
} else {
  const store = createTaskStore({
    storage: result.storage,
    storageKey: result.config.storageKey,
    initialTasks: result.initialTasks,
    eventTarget: window,
  });
  root.render(
    <StrictMode>
      <App store={store} deps={{ newId: result.newId, now: () => new Date() }} reload={reload} />
    </StrictMode>,
  );
}
