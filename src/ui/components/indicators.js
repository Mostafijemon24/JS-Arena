import { h } from "../dom.js";
import { meter } from "./meter.js";
import { t } from "../../content/i18n/index.js";

export function streakIndicator(label) {
  return h("p", { class: "chip" }, label);
}

export function levelIndicator({ level, name }) {
  return h("p", {
    class: "chip",
    "aria-label": t("level.aria", { name, n: level }),
  }, t("level.short", { n: level }));
}

export function statChip({ label, value }) {
  return h("div", { class: "stat-chip" }, [
    h("span", { class: "stat-chip-label" }, label),
    h("span", { class: "stat-chip-value" }, value),
  ]);
}

export function xpIndicator({ value, min, max, label, detail, tone = "accent" }) {
  return h("div", {}, [
    h("p", { class: "meter-copy" }, [
      h("span", {}, detail),
      h("span", {}, label),
    ]),
    meter({ value, min, max, label, tone }),
  ]);
}
