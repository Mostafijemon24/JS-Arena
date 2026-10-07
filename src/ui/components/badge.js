import { h } from "../dom.js";

const TONES = new Set(["neutral", "accent", "info", "good", "bad", "violet"]);

export function badgeClass(tone = "neutral") {
  return `badge is-${TONES.has(tone) ? tone : "neutral"}`;
}

export function badge({ label, tone = "neutral" }) {
  return h("span", { class: badgeClass(tone) }, label);
}
