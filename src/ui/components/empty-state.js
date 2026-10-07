import { button } from "./button.js";
import { h } from "../dom.js";
import { t } from "../../content/i18n/index.js";

export function emptyState({ title, body }) {
  return h("div", { class: "empty" }, [
    h("p", { class: "empty-title" }, title),
    body ? h("p", { class: "empty-body" }, body) : null,
  ]);
}

export function errorState({ title, body, onRetry }) {
  return h("div", { class: "empty is-error", role: "alert" }, [
    h("p", { class: "empty-title" }, title),
    body ? h("p", { class: "empty-body" }, body) : null,
    onRetry
      ? button({ label: t("common.tryAgain"), variant: "secondary", onclick: onRetry })
      : null,
  ]);
}

export function loadingState({ label = "Loading…" } = {}) {
  return h("p", { class: "boot", role: "status" }, label);
}

export function skeleton({ rows = 3 } = {}) {
  return h("div", { class: "skeleton", role: "status", "aria-label": t("common.loading") }, (
    Array.from({ length: rows }, (_, index) => (
      h("span", { class: index === 0 ? "skeleton-bar is-short" : "skeleton-bar" })
    ))
  ));
}
