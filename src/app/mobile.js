// Native (Capacitor) integration. This is a progressive-enhancement layer: on
// the web it is a complete no-op, and on a native build it wires up the status
// bar, splash screen, Android hardware back button, and keyboard behavior using
// the globally-injected `window.Capacitor` runtime. We deliberately avoid bare
// `@capacitor/*` imports so the app keeps running as plain ES modules with no
// bundler; the native layer provides the plugins on `window.Capacitor.Plugins`.

import { resolveTheme } from "./theme.js";

function cap() {
  return typeof window !== "undefined" ? window.Capacitor : undefined;
}

export function isNativePlatform() {
  const c = cap();
  return !!(c && typeof c.isNativePlatform === "function" && c.isNativePlatform());
}

// Status bar colors mirror the theme tokens (tokens.css --bg).
const STATUS_BG = { dark: "#0a0b0e", light: "#e9ebee" };

function currentResolvedTheme(store) {
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  return resolveTheme(store.getState().settings?.theme, prefersLight);
}

function syncStatusBar(StatusBar, resolved) {
  if (!StatusBar) return;
  // Capacitor Style.Dark = light text (for dark backgrounds); Style.Light =
  // dark text (for light backgrounds).
  const style = resolved === "light" ? "LIGHT" : "DARK";
  try {
    StatusBar.setStyle({ style });
    // setBackgroundColor is Android-only; iOS ignores it safely.
    StatusBar.setBackgroundColor({ color: STATUS_BG[resolved] || STATUS_BG.dark });
  } catch {
    /* status bar not available on this platform build */
  }
}

export function initMobile(store) {
  if (!isNativePlatform()) return; // web: do nothing
  const plugins = cap().Plugins || {};
  const { StatusBar, SplashScreen, App } = plugins;

  // Keep the native status bar in sync with the in-app theme.
  let lastTheme = null;
  const applyStatusBar = () => {
    const resolved = currentResolvedTheme(store);
    if (resolved === lastTheme) return;
    lastTheme = resolved;
    syncStatusBar(StatusBar, resolved);
  };
  applyStatusBar();
  store.subscribe(applyStatusBar);
  window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", applyStatusBar);

  // Hide the splash once the first screen has painted.
  if (SplashScreen) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        try { SplashScreen.hide(); } catch { /* no-op */ }
      });
    });
  }

  // Android hardware back button: go back within the hash router, and only
  // exit the app from the home route (so child screens don't quit the app).
  if (App && typeof App.addListener === "function") {
    App.addListener("backButton", () => {
      const hash = location.hash || "#/";
      const atHome = hash === "#/" || hash === "#" || hash === "";
      if (!atHome) {
        window.history.back();
      } else {
        try { App.exitApp(); } catch { /* no-op */ }
      }
    });
  }
}
