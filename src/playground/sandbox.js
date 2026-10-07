// Parent-side runner for learner code. Owns a single hidden, sandboxed iframe
// (sandbox="allow-scripts", no allow-same-origin) that loads sandbox.html. Code
// runs in a Worker inside that frame, so it can never reach this app's DOM,
// storage, or state. Communication is postMessage with a per-run id; messages
// whose id does not match the active run are ignored.

import { t } from "../content/i18n/index.js";

let frame = null;
let ready = null;
let seq = 0;

const DEFAULT_TIMEOUT = 1000;
const MAX_TIMEOUT = 3000;

function sandboxUrl() {
  return new URL("./sandbox.html", document.baseURI).href;
}

function ensureFrame() {
  if (ready) return ready;
  frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-scripts");
  frame.setAttribute("aria-hidden", "true");
  frame.setAttribute("title", "Code sandbox");
  frame.tabIndex = -1;
  Object.assign(frame.style, {
    position: "absolute",
    width: "0",
    height: "0",
    border: "0",
    left: "-9999px",
    top: "0",
  });
  ready = new Promise((resolve, reject) => {
    frame.addEventListener("load", () => resolve(frame), { once: true });
    frame.addEventListener("error", () => reject(new Error("sandbox failed to load")), { once: true });
    frame.src = sandboxUrl();
    document.body.appendChild(frame);
  });
  return ready;
}

// Runs source and resolves with { logs, error, timedOut }. Never rejects for
// learner errors; it rejects only if the sandbox frame itself cannot load.
export async function runCode(source, { timeoutMs = DEFAULT_TIMEOUT } = {}) {
  await ensureFrame();
  const id = `run-${++seq}`;
  const safeTimeout = Math.min(Math.max(Number(timeoutMs) || DEFAULT_TIMEOUT, 1), MAX_TIMEOUT);
  const logs = [];

  return new Promise((resolve) => {
    let settled = false;

    function onMessage(event) {
      // Only trust messages coming from our own sandbox frame. Anything else
      // (other frames, extensions, stray postMessages) is ignored.
      if (frame && event.source !== frame.contentWindow) return;
      const data = event.data || {};
      if (data.id !== id) return; // ignore unrelated / stale runs
      if (data.type === "console") {
        logs.push({ level: data.level || "log", text: (data.args || []).join(" ") });
      } else if (data.type === "result") {
        finish({ logs, error: null, timedOut: false });
      } else if (data.type === "error") {
        finish({ logs, error: { message: data.message, stack: data.stack }, timedOut: false });
      } else if (data.type === "timeout") {
        finish({ logs, error: null, timedOut: true });
      }
    }

    function finish(result) {
      if (settled) return;
      settled = true;
      clearTimeout(guard);
      window.removeEventListener("message", onMessage);
      resolve(result);
    }

    // Safety net in case the frame never answers (should not happen).
    const guard = setTimeout(() => {
      finish({ logs, error: null, timedOut: true });
    }, safeTimeout + 500);

    window.addEventListener("message", onMessage);
    frame.contentWindow.postMessage(
      { type: "run", id, source, timeoutMs: safeTimeout, truncatedLabel: t("playground.outputTruncated") },
      "*",
    );
  });
}

// Exposed for tests/teardown.
export function _reset() {
  if (frame && frame.parentNode) frame.parentNode.removeChild(frame);
  frame = null;
  ready = null;
}
