import { badge } from "./badge.js";
import { meter } from "./meter.js";
import { h } from "../dom.js";
import { t } from "../../content/i18n/index.js";

// Tone for each skill state. The label is resolved from i18n so the state is
// readable without relying on color alone.
const STATE_TONE = {
  locked: "neutral",
  available: "accent",
  "in-progress": "info",
  completed: "good",
  mastered: "good",
  "needs-review": "bad",
};

export function skillStateMeta(status) {
  const safe = STATE_TONE[status] ? status : "locked";
  return { label: t(`skillState.${safe}`), tone: STATE_TONE[safe] };
}

export function difficultyLabel(value) {
  const key = `difficulty.${value}`;
  const translated = t(key);
  return translated === key ? value : translated;
}

function nodeBody(skill) {
  const showScore = skill.status !== "locked" && skill.score > 0;
  return [
    h("p", { class: "skill-node-summary" }, skill.summary),
    h("p", { class: "skill-node-meta" }, [
      h("span", { class: "skill-node-diff" }, difficultyLabel(skill.difficulty)),
      h("span", { "aria-hidden": "true" }, "·"),
      h("span", {}, t("learn.minutes", { n: skill.estMinutes })),
    ]),
    showScore
      ? meter({
        value: skill.score,
        min: 0,
        max: 100,
        label: t("learn.scoreAria", { n: Math.round(skill.score) }),
        tone: skill.isWeak ? "bad" : "good",
      })
      : null,
  ];
}

function nodeHead(skill, meta) {
  return h("div", { class: "skill-node-head" }, [
    h("span", { class: "skill-node-title" }, skill.title),
    h("span", { class: "skill-node-badges" }, [
      badge({ label: meta.label, tone: meta.tone }),
      skill.isWeak ? badge({ label: t("learn.weak"), tone: "bad" }) : null,
    ]),
  ]);
}

// Locked nodes render as a static region (not a link) and expose the lock plus
// the unmet prerequisites to assistive tech. Unlocked nodes are links into the
// skill detail route.
export function skillNode(skill, { href } = {}) {
  const meta = skillStateMeta(skill.status);
  if (skill.status === "locked") {
    const reason = skill.missing && skill.missing.length
      ? t("learn.lockedWithList", { list: skill.missing.join(", ") })
      : t("learn.locked");
    return h("div", {
      class: "skill-node is-locked",
      "aria-disabled": "true",
    }, [
      nodeHead(skill, meta),
      ...nodeBody(skill),
      h("p", { class: "skill-node-lock" }, reason),
    ]);
  }
  return h("a", {
    class: `skill-node is-${skill.status}`,
    href,
    "aria-label": t("learn.nodeAria", { title: skill.title, state: meta.label }),
  }, [nodeHead(skill, meta), ...nodeBody(skill)]);
}
