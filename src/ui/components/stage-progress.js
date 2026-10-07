import { h } from "../dom.js";
import { t } from "../../content/i18n/index.js";

export function stageLabel(id) {
  const key = `stage.${id}`;
  const translated = t(key);
  return translated === key ? id : translated;
}

// A horizontal stage indicator plus a real progress bar. "done" and "active"
// are passed in from persisted state, so it never overstates progress.
export function stageProgress({ order, completed, active }) {
  const done = new Set(completed || []);
  const total = order.length;
  const pct = total === 0 ? 0 : Math.round((done.size / total) * 100);

  const chips = order.map((id) => {
    const state = id === active ? "active" : done.has(id) ? "done" : "upcoming";
    return h("li", {
      class: `stage-chip is-${state}`,
      "aria-current": id === active ? "step" : undefined,
    }, [
      h("span", { class: "stage-chip-dot", "aria-hidden": "true" }, done.has(id) ? "✓" : ""),
      h("span", { class: "stage-chip-label" }, stageLabel(id)),
    ]);
  });

  return h("div", { class: "stage-progress" }, [
    h("div", {
      class: "stage-bar",
      role: "progressbar",
      "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-valuenow": String(pct),
      "aria-label": t("lesson.progressAria", { n: pct }),
    }, [h("span", { class: "stage-bar-fill", style: { width: `${pct}%` } })]),
    h("ol", { class: "stage-chips" }, chips),
  ]);
}
