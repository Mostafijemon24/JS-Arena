import { selectPracticeHub, selectSession } from "../state/selectors.js";
import { recordActivity } from "../state/actions.js";
import { button } from "../ui/components/button.js";
import { card } from "../ui/components/card.js";
import { sectionHeader } from "../ui/components/chrome.js";
import { badge } from "../ui/components/badge.js";
import { emptyState } from "../ui/components/empty-state.js";
import { selectField } from "../ui/components/fields.js";
import { sessionView } from "../ui/components/session-view.js";
import { h } from "../ui/dom.js";
import { t } from "../content/i18n/index.js";

// Practice modes that read as "review" activity for streaks/XP; everything else
// records as ordinary practice.
const CARD_MODES = ["quick", "weak", "review", "daily", "mixed"];
const TITLE = {
  quick: "practice.quickTitle",
  weak: "practice.weakTitle",
  review: "practice.reviewTitle",
  daily: "practice.dailyTitle",
  mixed: "practice.mixedTitle",
  skill: "practice.skillTitle",
};
const BODY = {
  quick: "practice.quickBody",
  weak: "practice.weakBody",
  review: "practice.reviewBody",
  daily: "practice.dailyBody",
  mixed: "practice.mixedBody",
  skill: "practice.skillBody",
};

// Module-scoped flow: the hub mounts a session on demand without a store
// dispatch (so the quiz runner keeps its own progress), and only records the
// real result when the session finishes.
const flow = { phase: "idle", mode: null, questions: [], chosenSkill: null };
let ctxRef = null;
let rootRef = null;

function activityMode(mode) {
  return mode === "review" ? "review" : "practice";
}

function startSession(mode, skillId) {
  const questions = selectSession(ctxRef.store.getState(), mode === "skill" ? "skill" : mode, { skillId });
  if (questions.length === 0) return;
  flow.phase = "run";
  flow.mode = mode;
  flow.skillId = skillId || null;
  flow.questions = questions;
  paint();
}

function finishSession(result) {
  ctxRef.store.dispatch(recordActivity({
    mode: activityMode(flow.mode),
    answers: result.answers,
  }));
  flow.phase = "idle";
  flow.questions = [];
  // The dispatch re-renders the screen (back to the hub) via the router.
}

function modeCard(section) {
  const { mode, count, available } = section;
  return card({
    children: [
      h("div", { class: "practice-card-head" }, [
        h("h2", {}, t(TITLE[mode])),
        available ? badge({ label: t("practice.questions", { n: count }), tone: "info" }) : null,
      ]),
      h("p", { class: "lede" }, t(BODY[mode])),
      button({
        label: available ? t("practice.start") : t("practice.locked"),
        variant: available ? "primary" : "secondary",
        disabled: !available,
        onclick: available ? () => startSession(mode) : undefined,
      }),
    ],
  });
}

function skillPracticeCard(skillChoices) {
  if (skillChoices.length === 0) return null;
  const value = flow.chosenSkill || skillChoices[0].id;
  const field = selectField({
    id: "practice-skill",
    label: t("practice.chooseSkill"),
    value,
    options: skillChoices.map((s) => ({ value: s.id, label: s.title })),
    onchange: (event) => { flow.chosenSkill = event.target.value; },
  });
  return card({
    children: [
      sectionHeader({ title: t(TITLE.skill) }),
      h("p", { class: "lede" }, t(BODY.skill)),
      field.root,
      button({
        label: t("practice.start"),
        onclick: () => startSession("skill", flow.chosenSkill || value),
      }),
    ],
  });
}

function hubView() {
  const hub = selectPracticeHub(ctxRef.store.getState());
  const anyAvailable = hub.sections.some((s) => s.available) || hub.skillChoices.length > 0;
  if (!anyAvailable) {
    return h("div", { class: "app-content narrow-page" }, [
      h("header", { class: "page-head" }, [
        h("p", { class: "kicker" }, t("practice.kicker")),
        h("h1", {}, t("practice.title")),
      ]),
      card({ children: [emptyState({ title: t("practice.emptyTitle"), body: t("practice.emptyBody") })] }),
    ]);
  }
  return h("div", { class: "app-content narrow-page" }, [
    h("header", { class: "page-head" }, [
      h("p", { class: "kicker" }, t("practice.kicker")),
      h("h1", {}, t("practice.title")),
      h("p", { class: "lede" }, t("practice.subtitle")),
    ]),
    h("div", { class: "practice-grid" }, [
      ...hub.sections.map(modeCard),
      skillPracticeCard(hub.skillChoices),
    ].filter(Boolean)),
  ]);
}

function paint() {
  if (!rootRef) return;
  if (flow.phase === "run") {
    rootRef.replaceChildren(sessionView({
      title: t("practice.sessionTitle"),
      questions: flow.questions,
      mode: "practice",
      onFinish: finishSession,
      onBack: () => { flow.phase = "idle"; flow.questions = []; paint(); },
    }));
    return;
  }
  rootRef.replaceChildren(hubView());
}

export default function render(root, ctx) {
  ctxRef = ctx;
  rootRef = root;
  paint();
}
