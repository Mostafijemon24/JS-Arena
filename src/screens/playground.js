import { runCode } from "../playground/sandbox.js";
import { saveDraft } from "../state/actions.js";
import { projectById } from "../content/projects/index.js";
import { button } from "../ui/components/button.js";
import { card } from "../ui/components/card.js";
import { h } from "../ui/dom.js";
import { t } from "../content/i18n/index.js";

// A real JavaScript playground. The learner edits code and runs it in the
// shared secure sandbox (sandboxed iframe + worker) — nothing here can reach
// the app's DOM, storage, or state. The code is persisted to state.drafts under
// a per-context key, so it survives both in-app navigation and a full reload.
// Output is ephemeral and intentionally never persisted.
const PLAYGROUND_TIMEOUT = 2500;
const DEFAULT_KEY = "playground";
const SAVE_DEBOUNCE = 250;

let running = false;
let outputNode = null;
let runBtn = null;
let saveTimer = null;
let pending = null; // { store, key, code } flushed on debounce / blur / unload
let unloadBound = false;

// The draft key for this screen. The base route is the shared playground; a
// `#/playground/<key>` route gives an isolated context (e.g. per project).
function draftKey(ctx) {
  const key = ctx?.params?.key;
  return typeof key === "string" && key.length > 0 ? key : DEFAULT_KEY;
}

// The code a fresh context should start from. A project context seeds the
// project's starter code; everything else uses the generic starter.
function defaultCode(key) {
  if (key !== DEFAULT_KEY) {
    const project = projectById(key);
    if (project && typeof project.starter === "string" && project.starter.length > 0) {
      return project.starter;
    }
  }
  return t("playground.starter");
}

// Resolve the current draft for a key from persisted state, falling back to the
// context default. Non-string stored values are ignored (defensive).
function currentCode(store, key) {
  const stored = store.getState().drafts?.[key];
  return typeof stored === "string" ? stored : defaultCode(key);
}

function flushDraft() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  if (pending) {
    pending.store.dispatch(saveDraft(pending.key, pending.code));
    pending = null;
  }
}

function queueDraft(store, key, code) {
  pending = { store, key, code };
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(flushDraft, SAVE_DEBOUNCE);
  if (!unloadBound && typeof window !== "undefined") {
    // Register exactly once so a reload/close can't lose the last keystrokes.
    window.addEventListener("beforeunload", flushDraft);
    unloadBound = true;
  }
}

function renderOutput(result) {
  if (!outputNode) return;
  if (result.timedOut) {
    outputNode.replaceChildren(h("p", { class: "code-output-line is-error" }, t("playground.timeout")));
    return;
  }
  const lines = [];
  for (const log of result.logs) {
    lines.push(h("p", { class: `code-output-line is-${log.level}` }, log.text === "" ? t("playground.empty") : log.text));
  }
  if (result.error) {
    lines.push(h("p", { class: "code-output-line is-error" }, result.error.message || "Error"));
  }
  if (lines.length === 0) {
    lines.push(h("p", { class: "code-output-note" }, t("playground.noOutput")));
  }
  outputNode.replaceChildren(...lines);
}

async function run(getCode) {
  if (running) return;
  running = true;
  if (runBtn) runBtn.disabled = true;
  outputNode.replaceChildren(h("p", { class: "code-output-note" }, t("playground.running")));
  try {
    const result = await runCode(getCode(), { timeoutMs: PLAYGROUND_TIMEOUT });
    renderOutput(result);
  } catch {
    outputNode.replaceChildren(h("p", { class: "code-output-line is-error" }, t("playground.sandboxFail")));
  } finally {
    running = false;
    if (runBtn) runBtn.disabled = false;
  }
}

export default function render(root, ctx) {
  const store = ctx.store;
  const key = draftKey(ctx);
  // Any pending draft from a previous context must be committed before we swap.
  flushDraft();

  const editor = h("textarea", {
    id: "playground-editor",
    class: "code-editor",
    spellcheck: "false",
    autocapitalize: "off",
    autocomplete: "off",
    "aria-label": t("playground.editorLabel"),
    rows: "12",
    oninput: (event) => { queueDraft(store, key, event.target.value); },
    onblur: flushDraft,
  });
  editor.value = currentCode(store, key);

  outputNode = h("div", { class: "code-output", role: "status", "aria-live": "polite" }, [
    h("p", { class: "code-output-note" }, t("playground.outputEmpty")),
  ]);

  runBtn = button({ label: t("playground.run"), onclick: () => { flushDraft(); run(() => editor.value); } });

  root.replaceChildren(h("div", { class: "app-content narrow-page" }, [
    h("header", { class: "page-head" }, [
      h("p", { class: "kicker" }, t("playground.kicker")),
      h("h1", {}, t("playground.title")),
      h("p", { class: "lede" }, t("playground.subtitle")),
    ]),
    card({
      children: [
        h("label", { for: "playground-editor", class: "field-label" }, t("playground.editorLabel")),
        editor,
        h("div", { class: "code-runner-bar playground-bar" }, [
          runBtn,
          button({
            label: t("playground.clear"),
            variant: "quiet",
            onclick: () => outputNode.replaceChildren(h("p", { class: "code-output-note" }, t("playground.outputEmpty"))),
          }),
          button({
            label: t("playground.reset"),
            variant: "quiet",
            onclick: () => {
              const starter = defaultCode(key);
              editor.value = starter;
              // Persist the reset immediately so a reload restores the default.
              if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
              pending = null;
              store.dispatch(saveDraft(key, starter));
              outputNode.replaceChildren(h("p", { class: "code-output-note" }, t("playground.outputEmpty")));
              editor.focus();
            },
          }),
        ]),
        h("h2", { class: "field-label" }, t("playground.outputLabel")),
        outputNode,
      ],
    }),
  ]));
}
