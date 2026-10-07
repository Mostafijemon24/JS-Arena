import { h } from "../dom.js";
import { icon } from "../icons.js";

const VARIANTS = new Set(["primary", "secondary", "quiet", "danger"]);

export function buttonClass({ variant = "primary", pill = false, block = false } = {}) {
  const safe = VARIANTS.has(variant) ? variant : "primary";
  return ["btn", `btn-${safe}`, pill ? "is-pill" : "", block ? "is-block" : ""].filter(Boolean).join(" ");
}

export function button({
  label,
  variant = "primary",
  type = "button",
  disabled = false,
  onclick,
  id,
  pill = false,
  block = false,
  pressed,
  href,
  value,
  ariaLabel,
}) {
  const attrs = {
    class: buttonClass({ variant, pill, block }),
    id,
    onclick,
    disabled,
    value,
    "aria-label": ariaLabel,
  };
  if (pressed != null) attrs["aria-pressed"] = pressed;
  if (href) return h("a", { ...attrs, href }, label);
  return h("button", { ...attrs, type }, label);
}

export function iconButton({ label, name = "home", onclick, pressed, id }) {
  if (!label) throw new Error("Icon button needs an accessible name");
  return h("button", {
    class: "icon-btn",
    type: "button",
    id,
    "aria-label": label,
    "data-tooltip": label,
    "aria-pressed": pressed,
    onclick,
  }, [icon(name)]);
}
