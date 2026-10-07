import { predicts, predictById, gradePredict } from "../content/predict/index.js";
import { recordActivity } from "../state/actions.js";
import { runCode } from "../playground/sandbox.js";
import { button } from "../ui/components/button.js";
import { card } from "../ui/components/card.js";
import { badge } from "../ui/components/badge.js";
import { codeBlock } from "../ui/components/code-block.js";
import { textField } from "../ui/components/fields.js";
import { h } from "../ui/dom.js";
import { t } from "../content/i18n/index.js";

const PREDICT_TIMEOUT = 2000;

// Flow: read code -> predict output -> run the real sandbox -> compare ->
// explain. Grading is deterministic against the stored expected output; the
// sandbox run shows the authentic result so the learner can trust it.
const flow = {
  items: [],
  index: 0,
  guess: "",
  revealed: false,
  result: null,
  actual: null,
  answers: [],
  done: false,
};
let running = false;
let ctxRef = null;
let rootRef = null;

function reset() {
  flow.items = predicts.map((p) => predictById(p.id));
  flow.index = 0;
  flow.guess = "";
  flow.revealed = false;
  flow.result = null;
  flow.actual = null;
  flow.answers = [];
  flow.done = false;
}

async function check(item) {
  if (running || flow.revealed) return;
  running = true;
  paint();
  let actual = "";
  try {
    const run = await runCode(item.code, { timeoutMs: PREDICT_TIMEOUT });
    actual = run.timedOut ? t("playground.timeout") : run.logs.map((l) => l.text).join("\n");
  } catch {
    actual = t("playground.sandboxFail");
  }
  const correct = gradePredict(item.expected, flow.guess);
  flow.actual = actual;
  flow.result = { correct };
  flow.revealed = true;
  flow.answers.push({ questionId: item.id, correct, xp: item.xp, skillId: item.skillId });
  running = false;
  paint();
}

function nextItem() {
  flow.index += 1;
  flow.guess = "";
  flow.revealed = false;
  flow.result = null;
  flow.actual = null;
  if (flow.index >= flow.items.length) {
    flow.done = true;
    ctxRef.store.dispatch(recordActivity({ mode: "predict", answers: flow.answers }));
    return; // dispatch re-renders -> done view
  }
  paint();
}

function doneView() {
  const correct = flow.answers.filter((a) => a.correct).length;
  return h("div", { class: "app-content narrow-page" }, [
    h("header", { class: "page-head" }, [
      h("p", { class: "kicker" }, t("predict.kicker")),
      h("h1", {}, t("predict.done")),
    ]),
    card({
      children: [
        h("p", { class: "quiz-result-score" }, t("predict.doneBody", { c: correct, t: flow.answers.length })),
        button({ label: t("predict.back"), onclick: () => { reset(); paint(); } }),
      ],
    }),
  ]);
}

function itemView() {
  const item = flow.items[flow.index];
  if (!item) return card({ children: [h("p", { class: "empty-title" }, t("predict.empty"))] });

  // Built up-front so the text field can toggle its disabled state directly on
  // input. We deliberately don't repaint on every keystroke (that would drop
  // focus), so the button reference is updated in place instead.
  const checkBtn = button({
    label: running ? t("predict.checking") : t("predict.check"),
    onclick: () => check(item),
    disabled: flow.guess.trim() === "" || running,
  });

  const field = textField({
    id: "predict-input",
    label: t("predict.promptLabel"),
    value: flow.guess,
    oninput: (event) => {
      flow.guess = event.target.value;
      if (!running) checkBtn.disabled = event.target.value.trim() === "";
    },
    autocapitalize: "off",
    autocomplete: "off",
  });

  const feedback = flow.revealed
    ? h("div", { class: `quiz-feedback is-${flow.result.correct ? "good" : "bad"}`, role: "status" }, [
      h("p", { class: "quiz-feedback-head" }, flow.result.correct ? t("predict.correct") : t("predict.wrong")),
      h("p", { class: "field-label" }, t("predict.yourGuess")),
      codeBlock({ code: flow.guess || "—" }),
      h("p", { class: "field-label" }, t("predict.actualLabel")),
      codeBlock({ code: flow.actual || t("playground.empty") }),
      item.explanation ? h("p", {}, item.explanation) : null,
    ])
    : null;

  return h("div", { class: "app-content narrow-page" }, [
    h("header", { class: "page-head" }, [
      h("p", { class: "kicker" }, t("predict.kicker")),
      h("h1", {}, t("predict.title")),
      h("p", { class: "lede" }, t("predict.subtitle")),
    ]),
    card({
      children: [
        h("div", { class: "quiz-progress-line" }, [
          h("span", { class: "quiz-count" }, t("predict.counter", { i: flow.index + 1, n: flow.items.length })),
          badge({ label: t(`difficulty.beginner`), tone: "violet" }),
        ]),
        h("p", { class: "field-label" }, t("predict.codeLabel")),
        codeBlock({ code: item.code }),
        flow.revealed ? null : field.root,
        h("div", { class: "quiz-controls" }, [
          flow.revealed
            ? button({ label: t("predict.next"), onclick: nextItem })
            : checkBtn,
        ]),
        feedback,
      ],
    }),
  ]);
}

function paint() {
  if (!rootRef) return;
  rootRef.replaceChildren(flow.done ? doneView() : itemView());
}

export default function render(root, ctx) {
  ctxRef = ctx;
  rootRef = root;
  if (flow.items.length === 0) reset();
  paint();
}
