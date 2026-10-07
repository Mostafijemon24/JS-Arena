import { h } from "../dom.js";

export function openDialog({ title, description, content, actions, onClose }) {
  const previous = document.activeElement;
  const dialog = h("dialog", {
    class: "dialog",
    "aria-labelledby": "dialog-title",
    "aria-describedby": description ? "dialog-desc" : null,
  }, [
    h("form", { class: "dialog-body", method: "dialog" }, [
      h("h2", { id: "dialog-title" }, title),
      description ? h("p", { id: "dialog-desc" }, description) : null,
      content,
      h("div", { class: "dialog-actions" }, actions),
    ]),
  ]);
  dialog.addEventListener("close", () => {
    const value = dialog.returnValue;
    dialog.remove();
    onClose?.(value);
    if (previous instanceof HTMLElement && document.contains(previous)) previous.focus();
  });
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}
