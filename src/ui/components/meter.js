import { h } from "../dom.js";

const TONES = new Set(["accent", "info", "good", "bad", "violet"]);

export function meterScale(value, min = 0, max = 1) {
  const span = Math.max(1, max - min);
  return Math.max(0, Math.min(100, ((value - min) / span) * 100));
}

export function meter({ value, min = 0, max, label, tone = "accent" }) {
  const pct = meterScale(value, min, max);
  const safe = TONES.has(tone) ? tone : "accent";
  return h("div", {
    class: `meter is-${safe}`,
    role: "meter",
    "aria-label": label,
    "aria-valuemin": String(min),
    "aria-valuemax": String(max),
    "aria-valuenow": String(value),
    "aria-valuetext": label,
  }, [
    h("span", { class: "meter-fill", style: { width: `${pct}%` } }),
  ]);
}
