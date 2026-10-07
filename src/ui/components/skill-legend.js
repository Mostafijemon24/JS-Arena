import { h } from "../dom.js";
import { t } from "../../content/i18n/index.js";

const STATUSES = ["available", "in-progress", "completed", "mastered", "needs-review", "locked"];

// A legend that pairs each color with its text label, so state is never
// communicated by color alone.
export function skillLegend() {
  return h("ul", { class: "legend", "aria-label": t("learn.legendLabel") }, STATUSES.map((status) => (
    h("li", { class: "legend-item" }, [
      h("span", { class: `legend-dot is-${status}`, "aria-hidden": "true" }),
      h("span", {}, t(`skillState.${status}`)),
    ])
  )));
}
