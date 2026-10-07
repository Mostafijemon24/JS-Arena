import { h } from "../dom.js";

export function textField({
  id,
  label,
  value = "",
  error = "",
  oninput,
  onkeydown,
  maxlength,
  autocomplete,
  autocapitalize,
}) {
  const input = h("input", {
    id,
    class: error ? "input is-invalid" : "input",
    value,
    maxlength,
    autocomplete,
    autocapitalize,
    "aria-invalid": error ? "true" : null,
    "aria-describedby": error ? `${id}-error` : null,
    oninput,
    onkeydown,
  });
  const root = h("div", { class: "field" }, [
    h("label", { for: id }, label),
    input,
    error ? h("p", { id: `${id}-error`, class: "field-error", role: "alert" }, error) : null,
  ]);
  return { root, input };
}

export function selectField({ id, label, value, options, onchange }) {
  const select = h("select", { id, class: "select", onchange }, options.map((option) => (
    h("option", { value: option.value, selected: option.value === value }, option.label)
  )));
  if (value != null) select.value = value;
  const root = h("div", { class: "field" }, [
    h("label", { for: id }, label),
    select,
  ]);
  return { root, select };
}

export function toggleField({ id, label, checked, onchange }) {
  return h("div", { class: "switch" }, [
    h("label", { id: `${id}-label`, for: id }, label),
    h("button", {
      id,
      class: "switch-control",
      type: "button",
      role: "switch",
      // A <label for> does not reliably name a <button> for screen readers, so
      // name the switch explicitly from the same label text.
      "aria-labelledby": `${id}-label`,
      "aria-checked": checked ? "true" : "false",
      onclick: () => onchange(!checked),
    }, [h("span", { class: "switch-thumb" })]),
  ]);
}
