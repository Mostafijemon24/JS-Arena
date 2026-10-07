import { selectPracticeHub, selectSession } from "../state/selectors.js";
import { recordActivity } from "../state/actions.js";
import { button } from "../ui/components/button.js";
import { card } from "../ui/components/card.js";
import { emptyState } from "../ui/components/empty-state.js";
import { selectField } from "../ui/components/fields.js";
import { sessionView } from "../ui/components/session-view.js";
import { h } from "../ui/dom.js";
import { t } from "../content/i18n/index.js";

// Standalone Quiz engine screen. Either arrives with a skill id (#/quiz/:id,
// e.g. from a skill detail) and auto-starts, or shows a picker (choose a skill
// or a mixed quiz). Uses the shared quiz runner in "quiz" mode and records a
// real activity session when finished.
const flow = { phase: "idle", questions: [], mode: null, chosenSkill: null };
let ctxRef = null;
let rootRef = null;

function start(mode, skillId) {
  const questions = selectSession(ctxRef.store.getState(), mode, { skillId });
  if (questions.length === 0) return;
  flow.phase = "run";
  flow.questions = questions;
  paint();
}

function finish(result) {
  ctxRef.store.dispatch(recordActivity({ mode: "quiz", answers: result.answers }));
  flow.phase = "idle";
  flow.questions = [];
}

function picker() {
  const hub = selectPracticeHub(ctxRef.store.getState());
  const mixed = selectSession(ctxRef.store.getState(), "mixed");
  if (hub.skillChoices.length === 0 && mixed.length === 0) {
    return h("div", { class: "app-content narrow-page" }, [
      h("header", { class: "page-head" }, [
        h("p", { class: "kicker" }, t("quizScreen.title")),
        h("h1", {}, t("quizScreen.title")),
      ]),
      card({ children: [emptyState({ title: t("quizScreen.empty") })] }),
    ]);
  }
  const value = flow.chosenSkill || hub.skillChoices[0]?.id;
  const field = hub.skillChoices.length
    ? selectField({
      id: "quiz-skill",
      label: t("quizScreen.chooseSkill"),
      value,
      options: hub.skillChoices.map((s) => ({ value: s.id, label: s.title })),
      onchange: (event) => { flow.chosenSkill = event.target.value; },
    })
    : null;
  return h("div", { class: "app-content narrow-page" }, [
    h("header", { class: "page-head" }, [
      h("p", { class: "kicker" }, t("quizScreen.title")),
      h("h1", {}, t("quizScreen.title")),
      h("p", { class: "lede" }, t("quizScreen.subtitle")),
    ]),
    card({
      children: [
        field ? field.root : null,
        h("div", { class: "action-row" }, [
          field ? button({ label: t("quizScreen.start"), onclick: () => start("skill", flow.chosenSkill || value) }) : null,
          mixed.length ? button({ label: t("quizScreen.mixed"), variant: "secondary", onclick: () => start("mixed") }) : null,
        ].filter(Boolean)),
      ].filter(Boolean),
    }),
  ]);
}

function paint() {
  if (!rootRef) return;
  if (flow.phase === "run") {
    rootRef.replaceChildren(sessionView({
      title: t("quizScreen.title"),
      questions: flow.questions,
      mode: "quiz",
      onFinish: finish,
      onBack: () => { flow.phase = "idle"; flow.questions = []; paint(); },
      backLabel: t("quizScreen.back"),
    }));
    return;
  }
  rootRef.replaceChildren(picker());
}

export default function render(root, ctx) {
  ctxRef = ctx;
  rootRef = root;
  // Auto-start once when a skill id is supplied via the route. `lastAuto`
  // prevents re-launching after the session finishes (which re-renders here).
  const skillId = ctx.params?.skillId || null;
  if (skillId && flow.phase === "idle" && flow.lastAuto !== skillId) {
    flow.lastAuto = skillId;
    start("skill", skillId);
    return;
  }
  if (!skillId) flow.lastAuto = null;
  paint();
}
