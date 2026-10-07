import { button } from "./button.js";
import { openDialog } from "./dialog.js";
import { textField } from "./fields.js";
import { t } from "../../content/i18n/index.js";

export function confirmReset(onReset) {
  const field = textField({
    id: "reset-confirm",
    label: t("reset.confirmLabel"),
    autocomplete: "off",
  });
  const confirm = button({
    label: t("reset.reset"),
    variant: "danger",
    type: "submit",
    value: "confirm",
    disabled: true,
  });
  field.input.addEventListener("input", () => {
    confirm.disabled = field.input.value !== "RESET";
  });
  openDialog({
    title: t("reset.title"),
    description: t("reset.body"),
    content: field.root,
    actions: [
      button({ label: t("reset.cancel"), variant: "secondary", type: "submit", value: "cancel" }),
      confirm,
    ],
    onClose(value) {
      if (value === "confirm" && field.input.value === "RESET") onReset();
    },
  });
  field.input.focus();
}
