import { h } from "../dom.js";

export function tabs({ label, items, selected, onSelect }) {
  return h("div", { class: "tabs", role: "tablist", "aria-label": label }, items.map((item, index) => (
    h("button", {
      class: "tab",
      type: "button",
      role: "tab",
      id: `tab-${item.id}`,
      "aria-selected": selected === item.id ? "true" : "false",
      "aria-controls": `panel-${item.id}`,
      tabindex: selected === item.id ? "0" : "-1",
      onclick: () => onSelect(item.id),
      onkeydown: (event) => moveTab(event, items, index, onSelect),
    }, item.label)
  )));
}

function moveTab(event, items, index, onSelect) {
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  event.preventDefault();
  const delta = event.key === "ArrowRight" ? 1 : -1;
  const next = items[(index + delta + items.length) % items.length];
  onSelect(next.id);
}

export function tabPanel({ id, labelledBy, children }) {
  return h("div", {
    class: "tab-panel",
    role: "tabpanel",
    id: `panel-${id}`,
    "aria-labelledby": labelledBy,
  }, children);
}
