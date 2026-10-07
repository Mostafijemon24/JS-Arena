import { applyTheme } from "./app/theme.js";
import { initMobile } from "./app/mobile.js";
import { startRouter } from "./app/router.js";
import { renderStorageError } from "./app/shell.js";
import { emptyState, load, save } from "./state/persistence.js";
import { createStore } from "./state/store.js";
import { showToast } from "./ui/components/toast.js";
import { t } from "./content/i18n/index.js";

export function boot() {
  const loaded = load();
  const root = document.getElementById("app");
  if (!loaded.ok) {
    renderStorageError(root, () => {
      save(emptyState());
      location.reload();
    });
    return;
  }

  const store = createStore(loaded.state);
  applyTheme(store.getState().settings);
  const media = window.matchMedia("(prefers-color-scheme: light)");
  media.addEventListener("change", () => {
    if (store.getState().settings.theme === "system") applyTheme(store.getState().settings);
  });

  store.subscribe((state) => {
    try {
      save(state);
    } catch {
      showToast({ message: t("shell.saveFailed"), tone: "bad" });
    }
    applyTheme(state.settings);
  });

  startRouter({ store, root });
  initMobile(store);
}

boot();
