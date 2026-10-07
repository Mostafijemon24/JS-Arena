import { challenges, challengeById, gradeDebug } from "../content/debug/index.js";
import { recordActivity } from "../state/actions.js";
import { runCode } from "../playground/sandbox.js";
import { button } from "../ui/components/button.js";
import { card } from "../ui/components/card.js";
import { badge } from "../ui/components/badge.js";
import { codeBlock } from "../ui/components/code-block.js";
import { breadcrumbs } from "../ui/components/chrome.js";
import { h } from "../ui/dom.js";
import { t } from "../content/i18n/index.js";

const DEBUG_TIMEOUT = 2000;

// Per-challenge working state kept across re-renders (so recording a solve
// doesn't wipe the learner's editor or feedback).
const work = { id: null, code: "", result: null, hints: 0, showSolution: false };
let running = false;
const recorded = new Set();
let ctxRef = null;
let rootRef = null;
let outputNode = null;

function solvedIds(state) {
  const set = new Set();
  for (const attempt of state.attempts || []) {
    if (attempt && attempt.mode === "debug" && attempt.correct && attempt.contentId) set.add(attempt.contentId);
  }
  return set;
}

function listView() {
  const solved = solvedIds(ctxRef.store.getState());
  return h("div", { class: "app-content narrow-page" }, [
    h("header", { class: "page-head" }, [
      h("p", { class: "kicker" }, t("debug.kicker")),
      h("h1", {}, t("debug.title")),
      h("p", { class: "lede" }, t("debug.subtitle")),
    ]),
    h("ul", { class: "challenge-list" }, challenges.map((raw) => {
      const c = challengeById(raw.id);
      const isSolved = solved.has(raw.id);
      return h("li", {}, [
        h("a", { class: "challenge-row", href: `#/debug/${encodeURIComponent(raw.id)}` }, [
          h("div", { class: "challenge-row-main" }, [
            h("span", { class: "challenge-row-title" }, c.title),
            badge({ label: t(`difficulty.${raw.difficulty}`), tone: "neutral" }),
          ]),
          isSolved ? badge({ label: t("debug.doneBadge"), tone: "good" }) : null,
        ]),
      ]);
    })),
  ]);
}

function renderOutput(result) {
  if (!outputNode) return;
  const lines = [];
  if (result.timedOut) {
    lines.push(h("p", { class: "code-output-line is-error" }, t("playground.timeout")));
  } else {
    for (const log of result.logs) {
      lines.push(h("p", { class: `code-output-line is-${log.level}` }, log.text === "" ? t("playground.empty") : log.text));
    }
    if (result.error) lines.push(h("p", { class: "code-output-line is-error" }, result.error.message || "Error"));
    if (lines.length === 0) lines.push(h("p", { class: "code-output-note" }, t("playground.noOutput")));
  }
  outputNode.replaceChildren(...lines);
}

async function runAndCheck(challenge) {
  if (running) return;
  running = true;
  paint();
  let result;
  try {
    result = await runCode(work.code, { timeoutMs: DEBUG_TIMEOUT });
  } catch {
    result = { logs: [], error: { message: t("playground.sandboxFail") }, timedOut: false };
  }
  const correct = !result.timedOut && !result.error && gradeDebug(challenge.expected, result.logs);
  work.result = { correct, run: result };
  running = false;
  if (correct && !recorded.has(challenge.id)) {
    recorded.add(challenge.id);
    ctxRef.store.dispatch(recordActivity({
      mode: "debug",
      answers: [{ questionId: challenge.id, correct: true, xp: challenge.xp, skillId: challenge.skillId }],
    }));
    // dispatch re-renders; paint happens there too.
  } else {
    paint();
  }
}

function challengeView(id) {
  const challenge = challengeById(id);
  if (!challenge) {
    return h("div", { class: "app-content narrow-page" }, [
      breadcrumbs([{ label: t("nav.debug"), href: "#/debug" }, { label: t("debug.title") }]),
      card({ children: [h("p", { class: "empty-title" }, t("debug.empty"))] }),
    ]);
  }

  const editor = h("textarea", {
    id: "debug-editor",
    class: "code-editor",
    spellcheck: "false",
    autocapitalize: "off",
    autocomplete: "off",
    "aria-label": challenge.title,
    rows: "8",
    oninput: (event) => { work.code = event.target.value; },
  });
  editor.value = work.code;

  outputNode = h("div", { class: "code-output", role: "status", "aria-live": "polite" }, [
    h("p", { class: "code-output-note" }, t("debug.expectedLabel") + ": " + challenge.expected.join(" / ")),
  ]);
  if (work.result) renderOutput(work.result.run);

  const feedback = work.result
    ? h("p", {
      class: `quiz-feedback is-${work.result.correct ? "good" : "bad"}`,
      role: "status",
    }, work.result.correct ? t("debug.success") : t("debug.fail"))
    : null;

  const hintNodes = [];
  for (let i = 0; i < work.hints && i < challenge.hints.length; i += 1) {
    hintNodes.push(h("p", { class: "quiz-hint", role: "note" }, challenge.hints[i]));
  }

  return h("div", { class: "app-content narrow-page lesson-page" }, [
    breadcrumbs([{ label: t("nav.debug"), href: "#/debug" }, { label: challenge.title }]),
    card({
      children: [
        h("div", { class: "practice-card-head" }, [
          h("h1", {}, challenge.title),
          badge({ label: t(`difficulty.${challenge.difficulty}`), tone: "neutral" }),
        ]),
        h("p", { class: "lede" }, challenge.task),
        h("p", { class: "field-label" }, t("debug.expectedLabel")),
        codeBlock({ code: challenge.expected.join("\n") }),
        h("label", { for: "debug-editor", class: "field-label" }, t("debug.taskLabel")),
        editor,
        h("div", { class: "code-runner-bar" }, [
          button({ label: running ? t("debug.running") : t("debug.run"), onclick: () => runAndCheck(challenge), disabled: running }),
          work.hints < challenge.hints.length
            ? button({ label: t("debug.hint"), variant: "quiet", onclick: () => { work.hints += 1; paint(); } })
            : null,
          button({ label: t("debug.showSolution"), variant: "quiet", onclick: () => { work.showSolution = true; paint(); } }),
          button({ label: t("debug.reset"), variant: "quiet", onclick: () => { work.code = challenge.broken; work.result = null; paint(); } }),
        ].filter(Boolean)),
        feedback,
        ...hintNodes,
        h("h2", { class: "field-label" }, t("debug.yourOutput")),
        outputNode,
        work.showSolution
          ? h("div", {}, [
            h("p", { class: "field-label" }, t("debug.solutionLabel")),
            codeBlock({ code: challenge.solution }),
            h("p", { class: "lede" }, challenge.explanation),
          ])
          : h("p", { class: "code-output-note" }, t("debug.solutionNote")),
      ],
    }),
  ]);
}

function paint() {
  if (!rootRef) return;
  const id = ctxRef.params?.id || null;
  if (id) rootRef.replaceChildren(challengeView(id));
  else rootRef.replaceChildren(listView());
}

export default function render(root, ctx) {
  ctxRef = ctx;
  rootRef = root;
  const id = ctx.params?.id || null;
  if (id && work.id !== id) {
    // New challenge: reset the working state to its broken starting code.
    const challenge = challengeById(id);
    work.id = id;
    work.code = challenge ? challenge.broken : "";
    work.result = null;
    work.hints = 0;
    work.showSolution = false;
  }
  paint();
}
