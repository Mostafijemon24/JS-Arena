import { interviewQuestions, interviewQuestionsByIds, rawInterviewQuestionById } from "../content/interview/index.js";
import { recordActivity } from "../state/actions.js";
import { selectInterviewStats } from "../state/selectors.js";
import { button } from "../ui/components/button.js";
import { card } from "../ui/components/card.js";
import { sectionHeader } from "../ui/components/chrome.js";
import { sessionView } from "../ui/components/session-view.js";
import { h } from "../ui/dom.js";
import { t } from "../content/i18n/index.js";

// Timed interview session over the concept/output/code question bank. Uses the
// shared quiz runner; adds timing and a weak-concept breakdown, and records a
// real "interview" activity session on finish.
const flow = { phase: "idle", questions: [], start: 0, result: null, timeMs: 0 };
let ctxRef = null;
let rootRef = null;

function startInterview() {
  flow.questions = interviewQuestionsByIds(interviewQuestions.map((q) => q.id));
  flow.start = Date.now();
  flow.phase = "run";
  paint();
}

function finish(result) {
  flow.timeMs = Date.now() - flow.start;
  flow.result = result;
  flow.phase = "result";
  ctxRef.store.dispatch(recordActivity({ mode: "interview", answers: result.answers, timeMs: flow.timeMs }));
  // dispatch re-renders -> result view
}

function weakConcepts(result) {
  const seen = new Set();
  const list = [];
  for (const answer of result.answers) {
    if (answer.correct) continue;
    const raw = rawInterviewQuestionById(answer.questionId);
    const concept = raw?.concept;
    if (concept && !seen.has(concept)) {
      seen.add(concept);
      list.push(concept);
    }
  }
  return list;
}

function landing() {
  const stats = selectInterviewStats(ctxRef.store.getState());
  return h("div", { class: "app-content narrow-page" }, [
    h("header", { class: "page-head" }, [
      h("p", { class: "kicker" }, t("interview.kicker")),
      h("h1", {}, t("interview.title")),
      h("p", { class: "lede" }, t("interview.subtitle")),
    ]),
    card({
      children: [
        h("p", { class: "lede" }, t("interview.questionsNote", { n: interviewQuestions.length })),
        stats.attempts > 0
          ? h("p", { class: "stat-row" }, t("interview.bestLine", { n: Math.round((stats.best || 0) * 100) }))
          : h("p", { class: "code-output-note" }, t("interview.noAttempts")),
        button({ label: t("interview.start"), onclick: startInterview }),
      ],
    }),
  ]);
}

function resultView() {
  const result = flow.result;
  const pct = result.total ? Math.round((result.correct / result.total) * 100) : 0;
  const seconds = Math.max(1, Math.round(flow.timeMs / 1000));
  const weak = weakConcepts(result);
  return h("div", { class: "app-content narrow-page" }, [
    h("header", { class: "page-head" }, [
      sectionHeader({ id: "iv-result", kicker: t("interview.kicker"), title: t("interview.resultTitle"), level: 1 }),
    ]),
    card({
      children: [
        h("p", { class: "quiz-result-score" }, t("interview.scoreLine", { c: result.correct, t: result.total, n: pct })),
        h("p", { class: "stat-row" }, t("interview.timeLine", { s: seconds })),
        h("h2", { class: "field-label" }, t("interview.weakTitle")),
        weak.length === 0
          ? h("p", { class: "code-output-note" }, t("interview.weakNone"))
          : h("ul", { class: "concept-list" }, weak.map((c) => h("li", {}, c))),
        h("div", { class: "action-row" }, [
          button({ label: t("interview.retry"), onclick: startInterview }),
          button({ label: t("interview.back"), variant: "secondary", onclick: () => { flow.phase = "idle"; paint(); } }),
        ]),
      ],
    }),
  ]);
}

function paint() {
  if (!rootRef) return;
  if (flow.phase === "run") {
    rootRef.replaceChildren(sessionView({
      title: t("interview.title"),
      questions: flow.questions,
      mode: "quiz",
      onFinish: finish,
      onBack: () => { flow.phase = "idle"; paint(); },
      backLabel: t("interview.back"),
    }));
    return;
  }
  if (flow.phase === "result" && flow.result) {
    rootRef.replaceChildren(resultView());
    return;
  }
  rootRef.replaceChildren(landing());
}

export default function render(root, ctx) {
  ctxRef = ctx;
  rootRef = root;
  paint();
}
