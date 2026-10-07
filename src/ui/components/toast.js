import { h } from "../dom.js";

const TONES = new Set(["neutral", "good", "bad"]);

export function showToast({ message, tone = "neutral" }) {
  let region = document.getElementById("toasts");
  if (!region) {
    region = h("div", { id: "toasts", class: "toasts", role: "status", "aria-live": "polite" });
    document.body.append(region);
  }
  const safe = TONES.has(tone) ? tone : "neutral";
  const item = h("p", { class: `toast is-${safe}` }, message);
  region.replaceChildren(item);
  window.setTimeout(() => {
    if (item.isConnected) item.remove();
  }, 4200);
  return item;
}
