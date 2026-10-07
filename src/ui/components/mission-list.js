import { emptyState } from "./empty-state.js";
import { badge } from "./badge.js";
import { meter } from "./meter.js";
import { h } from "../dom.js";
import { t } from "../../content/i18n/index.js";

const KIND_KEY = {
  lesson: "mission.kindLesson",
  quiz: "mission.kindQuiz",
  debug: "mission.kindDebug",
  predict: "mission.kindPredict",
  challenge: "mission.kindChallenge",
  review: "mission.kindReview",
};

// Renders a daily mission's items, or an honest empty state when the day has
// no items yet. Rows call onOpen(item) so the screen owns routing.
export function missionList({ mission, empty, onOpen }) {
  if (!mission || mission.items.length === 0) {
    return emptyState(empty || { title: t("dashboard.missionEmptyTitle") });
  }
  return h("ul", { class: "mission-list" }, mission.items.map((item) => (
    h("li", { class: item.done ? "mission-row is-done" : "mission-row" }, [
      h("button", {
        class: "mission-open",
        type: "button",
        onclick: () => onOpen && onOpen(item),
      }, [
        h("span", { class: "mission-kind" }, KIND_KEY[item.kind] ? t(KIND_KEY[item.kind]) : item.kind),
        badge({ label: item.done ? t("mission.done") : t("mission.xp", { n: item.xp }), tone: item.done ? "good" : "accent" }),
      ]),
      meter({
        value: item.progress,
        min: 0,
        max: item.target,
        label: t("mission.progress", { p: item.progress, t: item.target }),
        tone: item.done ? "good" : "accent",
      }),
    ])
  )));
}
