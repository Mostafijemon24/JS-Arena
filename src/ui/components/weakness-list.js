import { emptyState } from "./empty-state.js";
import { meter } from "./meter.js";
import { h } from "../dom.js";
import { t } from "../../content/i18n/index.js";

// Renders ranked weak skills, or an honest empty state when there is not yet
// enough practice history. `label(skillId)` maps an id to a readable title;
// onPractice(skillId) owns the route into targeted practice.
export function weaknessList({ weaknesses, empty, label, onPractice }) {
  if (!Array.isArray(weaknesses) || weaknesses.length === 0) {
    return emptyState(empty || { title: t("dashboard.weakEmptyTitle") });
  }
  const title = typeof label === "function" ? label : (id) => id;
  return h("ul", { class: "weakness-list" }, weaknesses.map((item) => (
    h("li", { class: "weakness-row" }, [
      h("button", {
        class: "weakness-open",
        type: "button",
        onclick: () => onPractice && onPractice(item.skillId),
      }, [
        h("span", { class: "weakness-name" }, title(item.skillId)),
        h("span", { class: "weakness-score" }, `${Math.round(item.score)}%`),
      ]),
      meter({
        value: item.score,
        min: 0,
        max: 100,
        label: t("learn.scoreAria", { n: Math.round(item.score) }),
        tone: "bad",
      }),
    ])
  )));
}
