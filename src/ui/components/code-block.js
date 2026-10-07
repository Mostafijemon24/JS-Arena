import { h } from "../dom.js";

// Renders code as plain, escaped text. We never use innerHTML, so the h()
// helper's text nodes keep user- and content-provided code safe to display.
export function codeBlock({ code, caption, label } = {}) {
  const pre = h("pre", { class: "code-block", tabindex: "0" }, [
    h("code", {}, String(code == null ? "" : code)),
  ]);
  if (!caption) return pre;
  return h("figure", { class: "code-figure" }, [
    h("figcaption", { class: "code-caption" }, caption),
    pre,
    label ? h("span", { class: "sr-only" }, label) : null,
  ]);
}
