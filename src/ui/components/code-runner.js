import { h } from "../dom.js";
import { button } from "./button.js";
import { codeBlock } from "./code-block.js";
import { runCode } from "../../playground/sandbox.js";
import { t } from "../../content/i18n/index.js";

// A code sample with a Run button. Output comes from the sandboxed runner, so
// nothing here can touch the app. The component manages its own small bit of
// local state (running / output) by replacing its output node directly.
export function codeRunner({ code, caption, timeoutMs = 1500 } = {}) {
  const output = h("div", { class: "code-output", role: "status", "aria-live": "polite" }, [
    h("p", { class: "code-output-note" }, t("code.runPrompt")),
  ]);

  let running = false;
  const run = async () => {
    if (running) return;
    running = true;
    runBtn.disabled = true;
    output.replaceChildren(h("p", { class: "code-output-note" }, t("code.running")));
    try {
      const result = await runCode(code, { timeoutMs });
      renderResult(output, result);
    } catch {
      output.replaceChildren(
        h("p", { class: "code-output-line is-error" }, t("code.sandboxFail")),
      );
    } finally {
      running = false;
      runBtn.disabled = false;
    }
  };

  const runBtn = button({ label: t("code.run"), variant: "secondary", onclick: run });

  return h("div", { class: "code-runner" }, [
    codeBlock({ code, caption }),
    h("div", { class: "code-runner-bar" }, [runBtn]),
    output,
  ]);
}

function renderResult(output, result) {
  if (result.timedOut) {
    output.replaceChildren(
      h("p", { class: "code-output-line is-error" }, t("code.timeout")),
    );
    return;
  }
  const lines = [];
  for (const log of result.logs) {
    lines.push(h("p", { class: `code-output-line is-${log.level}` }, log.text === "" ? t("code.empty") : log.text));
  }
  if (result.error) {
    lines.push(h("p", { class: "code-output-line is-error" }, result.error.message || "Error"));
  }
  if (lines.length === 0) {
    lines.push(h("p", { class: "code-output-note" }, t("code.noOutput")));
  }
  output.replaceChildren(...lines);
}
