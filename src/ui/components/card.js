import { h } from "../dom.js";

export function card({ labelledBy, children, interactive = false }) {
  return h("section", {
    class: interactive ? "card is-interactive" : "card",
    "aria-labelledby": labelledBy,
  }, children);
}
