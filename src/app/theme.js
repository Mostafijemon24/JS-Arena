export function resolveTheme(theme, prefersLight) {
  if (theme === "light" || theme === "dark") return theme;
  if (theme === "system") return prefersLight ? "light" : "dark";
  return "dark";
}

export function applyTheme(settings = {}) {
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  const resolved = resolveTheme(settings.theme, prefersLight);
  document.documentElement.dataset.theme = resolved;
  document.body.dataset.theme = resolved;
  document.body.classList.toggle("is-reduced-motion", settings.reducedMotion === true);
  return resolved;
}
