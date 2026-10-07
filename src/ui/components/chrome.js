import { h } from "../dom.js";

export function kicker(text) {
  return h("p", { class: "kicker" }, text);
}

export function sectionHeader({ id, kicker: label, title, level = 2 }) {
  return h("div", { class: "section-head" }, [
    label ? h("p", { class: "kicker" }, label) : null,
    h(`h${level}`, { id }, title),
  ]);
}

export function breadcrumbs(items) {
  return h("ol", { class: "crumbs" }, items.map((item) => (
    h("li", {}, [
      item.href
        ? h("a", { href: item.href }, item.label)
        : h("span", { "aria-current": "page" }, item.label),
    ])
  )));
}
