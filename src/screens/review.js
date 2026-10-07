import { selectReviewQueue, selectReviewSession } from "../state/selectors.js";
import { recordActivity, finishReview } from "../state/actions.js";
import { button } from "../ui/components/button.js";
import { card } from "../ui/components/card.js";
import { badge } from "../ui/components/badge.js";
import { emptyState } from "../ui/components/empty-state.js";
import { sessionView } from "../ui/components/session-view.js";
import { h } from "../ui/dom.js";
import { t } from "../content/i18n/index.js";

// Spaced review: shows which skills are due and runs a mixed review session
// over them. Finishing records the activity and reschedules each reviewed skill
// along the interval ladder (via finishReview).
const flow = { phase: "idle", questions: [], dueIds: [] };
let ctxRef = null;
let rootRef = null;

function start() {
  const state = ctxRef.store.getState();
  const questions = selectReviewSession(state);
  if (questions.length === 0) return;
  flow.questions = questions;
  flow.dueIds = selectReviewQueue(state).items.map((i) => i.skillId);
  flow.phase = "run";
  paint();
}

function finish(result) {
  const store = ctxRef.store;
  store.dispatch(recordActivity({ mode: "review", answers: result.answers }));
  // Reschedule each reviewed skill using its own correctness in this session.
  for (const skillId of flow.dueIds) {
    const skillAnswers = result.answers.filter((a) => a.skillId === skillId);
    const score = skillAnswers.length
      ? skillAnswers.filter((a) => a.correct).length / skillAnswers.length
      : result.score;
    store.dispatch(finishReview({ skillId, score }));
  }
  flow.phase = "idle";
  flow.questions = [];
  flow.dueIds = [];
}

function landing() {
  const queue = selectReviewQueue(ctxRef.store.getState());
  if (queue.count === 0) {
    return h("div", { class: "app-content narrow-page" }, [
      h("header", { class: "page-head" }, [
        h("p", { class: "kicker" }, t("review.kicker")),
        h("h1", {}, t("review.title")),
      ]),
      card({ children: [emptyState({ title: t("review.emptyTitle"), body: t("review.emptyBody") })] }),
    ]);
  }
  return h("div", { class: "app-content narrow-page" }, [
    h("header", { class: "page-head" }, [
      h("p", { class: "kicker" }, t("review.kicker")),
      h("h1", {}, t("review.title")),
      h("p", { class: "lede" }, t("review.subtitle")),
    ]),
    card({
      children: [
        h("p", { class: "stat-row" }, t("review.due", { n: queue.count })),
        h("ul", { class: "chip-row" }, queue.items.map((item) => (
          h("li", {}, badge({ label: item.title, tone: "violet" }))
        ))),
        button({ label: t("review.start"), onclick: start }),
      ],
    }),
  ]);
}

function paint() {
  if (!rootRef) return;
  if (flow.phase === "run") {
    rootRef.replaceChildren(sessionView({
      title: t("review.title"),
      questions: flow.questions,
      mode: "practice",
      onFinish: finish,
      onBack: () => { flow.phase = "idle"; flow.questions = []; paint(); },
      backLabel: t("review.back"),
    }));
    return;
  }
  rootRef.replaceChildren(landing());
}

export default function render(root, ctx) {
  ctxRef = ctx;
  rootRef = root;
  paint();
}
