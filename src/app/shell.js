import { primaryNav } from "./routes.js";
import { selectLearner } from "../state/selectors.js";
import { updateSettings } from "../state/actions.js";
import { button } from "../ui/components/button.js";
import { confirmReset } from "../ui/components/confirm-reset.js";
import { kicker } from "../ui/components/chrome.js";
import { levelIndicator, streakIndicator } from "../ui/components/indicators.js";
import { h } from "../ui/dom.js";
import { icon } from "../ui/icons.js";
import { t } from "../content/i18n/index.js";

function themeLabel(theme) {
  return theme === "light" ? t("shell.themeDark") : t("shell.themeLight");
}

export function renderShell(state, route, ctx) {
  const learner = selectLearner(state);
  const onboarding = route.id === "onboarding";
  const resolved = document.documentElement.dataset.theme === "light" ? "light" : "dark";
  const nextTheme = resolved === "light" ? "dark" : "light";

  const nav = h("nav", {
    class: "primary-nav",
    "aria-label": t("nav.primary"),
    hidden: onboarding,
  }, primaryNav.map((item) => h("a", {
    class: route.id === item.id ? "nav-link is-active" : "nav-link",
    href: item.href,
    "aria-current": route.id === item.id ? "page" : null,
  }, [
    icon(item.icon),
    h("span", {}, t(`nav.${item.id}`)),
  ])));

  const main = h("main", { id: "main", class: "app-main", tabindex: "-1" });
  const shell = h("div", { class: onboarding ? "app-shell is-onboarding" : "app-shell" }, [
    h("a", { class: "skip-link", href: "#main" }, t("common.skipToContent")),
    h("header", { class: "topbar" }, [
      h("a", { class: "brand", href: onboarding ? "#/onboarding" : "#/" }, [
        h("span", { class: "brand-mark", "aria-hidden": "true" }, "JS"),
        h("span", { class: "brand-name" }, "JS Arena"),
      ]),
      h("div", { class: "topbar-meta" }, [
        onboarding ? null : streakIndicator(learner.streakLabel),
        onboarding ? null : levelIndicator(learner.level),
        button({
          id: "theme-toggle",
          label: themeLabel(resolved),
          ariaLabel: t("shell.themeUse", { mode: themeLabel(resolved) }),
          variant: "quiet",
          pill: true,
          pressed: resolved === "light" ? "true" : "false",
          onclick: () => ctx.store.dispatch(updateSettings({ theme: nextTheme })),
        }),
      ]),
    ]),
    h("div", { class: "app-frame" }, [nav, main]),
  ]);

  ctx.root.replaceChildren(shell);
  return main;
}

export function renderStorageError(root, onReset) {
  root.replaceChildren(h("div", { class: "app-shell is-onboarding" }, [
    h("main", { id: "main", class: "app-main", tabindex: "-1" }, [
      h("div", { class: "app-content narrow" }, [
        h("section", { class: "card" }, [
          kicker("JS Arena"),
          h("h1", {}, t("shell.storageTitle")),
          h("p", { class: "lede" }, t("shell.storageBody")),
          button({
            label: t("shell.storageReset"),
            variant: "danger",
            onclick: () => confirmReset(onReset),
          }),
        ]),
      ]),
    ]),
  ]));
}

