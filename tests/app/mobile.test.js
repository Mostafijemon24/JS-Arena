import assert from "node:assert/strict";
import test from "node:test";
import { initMobile, isNativePlatform } from "../../src/app/mobile.js";

// mobile.js reads browser globals lazily (inside functions), so we can safely
// stub them per-test. This verifies the native (Capacitor) integration logic
// without a real device: status-bar theming, splash hide, back-button routing.

function makeStore(theme) {
  let current = theme;
  const subs = [];
  return {
    getState: () => ({ settings: { theme: current } }),
    subscribe: (fn) => { subs.push(fn); },
    _setTheme: (t) => { current = t; },
    _notify: () => { subs.forEach((fn) => fn()); },
    _subCount: () => subs.length,
  };
}

function installEnv({ native = true, prefersLight = false, hash = "#/" } = {}) {
  const calls = [];
  const listeners = {};
  const StatusBar = {
    setStyle: (o) => calls.push(["style", o.style]),
    setBackgroundColor: (o) => calls.push(["bg", o.color]),
  };
  const SplashScreen = { hide: () => calls.push(["splash", "hide"]) };
  const App = {
    addListener: (ev, fn) => { listeners[ev] = fn; },
    exitApp: () => calls.push(["app", "exit"]),
  };
  const Capacitor = native
    ? { isNativePlatform: () => true, Plugins: { StatusBar, SplashScreen, App } }
    : undefined;

  const prevWindow = global.window;
  const prevLocation = global.location;
  const prevRaf = global.requestAnimationFrame;

  global.window = {
    Capacitor,
    matchMedia: () => ({ matches: prefersLight, addEventListener: () => {} }),
    history: { back: () => calls.push(["history", "back"]) },
  };
  global.location = { hash };
  global.requestAnimationFrame = (fn) => fn();

  return {
    calls,
    listeners,
    restore() {
      global.window = prevWindow;
      global.location = prevLocation;
      global.requestAnimationFrame = prevRaf;
    },
  };
}

test("isNativePlatform is false on the web (no Capacitor runtime)", () => {
  const env = installEnv({ native: false });
  try {
    assert.equal(isNativePlatform(), false);
  } finally {
    env.restore();
  }
});

test("initMobile is a no-op on the web and never touches the store", () => {
  const env = installEnv({ native: false });
  const store = makeStore("dark");
  try {
    initMobile(store);
    assert.equal(store._subCount(), 0, "no subscription on web");
    assert.equal(env.calls.length, 0, "no native calls on web");
  } finally {
    env.restore();
  }
});

test("initMobile themes the status bar for a dark background and hides the splash", () => {
  const env = installEnv({ native: true });
  const store = makeStore("dark");
  try {
    initMobile(store);
    assert.deepEqual(env.calls.find((c) => c[0] === "style"), ["style", "DARK"]);
    assert.deepEqual(env.calls.find((c) => c[0] === "bg"), ["bg", "#0a0b0e"]);
    assert.ok(env.calls.some((c) => c[0] === "splash" && c[1] === "hide"), "splash hidden");
    assert.equal(store._subCount(), 1, "subscribed to the store");
  } finally {
    env.restore();
  }
});

test("initMobile uses light status-bar styling for a light theme", () => {
  const env = installEnv({ native: true });
  const store = makeStore("light");
  try {
    initMobile(store);
    assert.deepEqual(env.calls.find((c) => c[0] === "style"), ["style", "LIGHT"]);
    assert.deepEqual(env.calls.find((c) => c[0] === "bg"), ["bg", "#e9ebee"]);
  } finally {
    env.restore();
  }
});

test("status bar re-syncs when the in-app theme changes", () => {
  const env = installEnv({ native: true });
  const store = makeStore("dark");
  try {
    initMobile(store);
    const before = env.calls.length;
    store._setTheme("light");
    store._notify();
    const after = env.calls.slice(before);
    assert.deepEqual(after.find((c) => c[0] === "style"), ["style", "LIGHT"]);
    assert.deepEqual(after.find((c) => c[0] === "bg"), ["bg", "#e9ebee"]);
  } finally {
    env.restore();
  }
});

test("hardware back on a child screen goes back instead of exiting", () => {
  const env = installEnv({ native: true, hash: "#/learn" });
  const store = makeStore("dark");
  try {
    initMobile(store);
    env.listeners.backButton();
    assert.ok(env.calls.some((c) => c[0] === "history" && c[1] === "back"), "navigates back");
    assert.ok(!env.calls.some((c) => c[0] === "app" && c[1] === "exit"), "does not exit");
  } finally {
    env.restore();
  }
});

test("hardware back on the home screen exits the app", () => {
  const env = installEnv({ native: true, hash: "#/" });
  const store = makeStore("dark");
  try {
    initMobile(store);
    env.listeners.backButton();
    assert.ok(env.calls.some((c) => c[0] === "app" && c[1] === "exit"), "exits the app");
    assert.ok(!env.calls.some((c) => c[0] === "history" && c[1] === "back"), "does not navigate back");
  } finally {
    env.restore();
  }
});
