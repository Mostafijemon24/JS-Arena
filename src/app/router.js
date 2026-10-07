import { guardPath, matchRoute, parseHash } from "./routes.js";
import { renderShell } from "./shell.js";
import { errorState, skeleton } from "../ui/components/empty-state.js";
import { h } from "../ui/dom.js";
import { resetOnboardingDraft } from "../screens/onboarding.js";
import { setLocale, t } from "../content/i18n/index.js";

let focusMain = false;

// Localized browser-tab titles, keyed by the route's English title. In-page UI
// is fully Bangla; this keeps the tab title Bangla-first too. Unmapped titles
// fall back to the route's English string.
const TITLE_KEYS = {
  Welcome: "pageTitle.onboarding",
  Learn: "pageTitle.learn",
  Skill: "pageTitle.skill",
  Lesson: "pageTitle.lesson",
  Practice: "pageTitle.practice",
  Quiz: "pageTitle.quiz",
  Playground: "pageTitle.playground",
  "Debug Lab": "pageTitle.debug",
  "Predict Output": "pageTitle.predict",
  Review: "pageTitle.review",
  Projects: "pageTitle.projects",
  Interview: "pageTitle.interview",
  Progress: "pageTitle.progress",
  Profile: "pageTitle.profile",
  "Not found": "pageTitle.notFound",
};

export function requestMainFocus() {
  focusMain = true;
}

export function startRouter({ store, root }) {
  let ticket = 0;

  async function draw(reason) {
    const current = ++ticket;
    const state = store.getState();
    setLocale(state.settings?.locale || "bn");
    document.documentElement.lang = state.settings?.locale || "bn";
    const raw = parseHash(location.hash);
    const path = guardPath(raw, state.profile != null);
    if (path !== raw) {
      location.replace(`${location.pathname}${location.search}#${path}`);
      return;
    }

    const route = matchRoute(path) ?? {
      id: "not-found",
      title: "Not found",
      load: () => import("../screens/not-found.js"),
    };
    const localizedTitle = TITLE_KEYS[route.title] ? t(TITLE_KEYS[route.title]) : route.title;
    document.title = route.title === "Home" ? "JS Arena" : `${localizedTitle} · JS Arena`;
    const params = typeof route.params === "function" ? route.params(path) : {};
    const outlet = renderShell(state, route, { store, root });
    const slow = setTimeout(() => {
      if (current !== ticket) return;
      outlet.replaceChildren(h("div", { class: "app-content" }, [skeleton()]));
    }, 120);

    try {
      const screen = await route.load();
      if (current !== ticket) return;
      clearTimeout(slow);
      screen.default(outlet, { store, navigate, route, params });
      if ((reason === "hash" || reason === "state") && focusMain) {
        outlet.focus({ preventScroll: true });
        focusMain = false;
      }
    } catch {
      if (current !== ticket) return;
      clearTimeout(slow);
      outlet.replaceChildren(errorState({
        title: t("shell.screenErrorTitle"),
        body: t("shell.screenErrorBody"),
        onRetry: () => draw("retry"),
      }));
    }
  }

  function navigate(hash) {
    focusMain = true;
    if (location.hash === hash) draw("hash");
    else location.hash = hash;
  }

  window.addEventListener("hashchange", () => {
    focusMain = true;
    draw("hash");
  });

  store.subscribe((state, action) => {
    // Draft saves are silent background persistence (the save subscriber still
    // writes them to storage). Re-rendering here would recreate the editor and
    // interrupt typing, so skip the redraw for them.
    if (action?.type === "draft/save") return;
    if (action?.type === "app/reset") resetOnboardingDraft();
    if (action?.type === "profile/create") resetOnboardingDraft();
    const active = document.activeElement;
    const restoreTheme = action?.type === "settings/update" && active?.id === "theme-toggle";
    draw(action?.type === "settings/update" ? "theme" : "state").then(() => {
      if (restoreTheme) document.getElementById("theme-toggle")?.focus();
    });
  });

  draw("boot");
  return { draw, navigate };
}
