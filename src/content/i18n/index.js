import { bn } from "./bn.js";

// Bangla-first localization core. The learner-facing app defaults to Bangla.
// The architecture is locale-agnostic: UI strings live in dictionaries looked
// up with t(), while content prose (lessons, questions, skills) stores localized
// leaves shaped like { bn: "...", en?: "..." } resolved with L()/resolveContent.
// English can be added later by shipping an en dictionary and en leaves, with no
// changes to call sites.

export const DEFAULT_LOCALE = "bn";

// Only locales that are genuinely implemented are listed as available. We do not
// expose a half-built English option that would show broken UI.
export const LOCALES = ["bn"];

const DICTS = { bn };

let currentLocale = DEFAULT_LOCALE;

export function getLocale() {
  return currentLocale;
}

export function setLocale(locale) {
  currentLocale = LOCALES.includes(locale) ? locale : DEFAULT_LOCALE;
  return currentLocale;
}

export function localeName(locale) {
  const names = { bn: "বাংলা", en: "English" };
  return names[locale] || locale;
}

function lookupSegments(dict, segments) {
  let node = dict;
  for (const key of segments) {
    if (node == null || typeof node !== "object") return undefined;
    node = node[key];
  }
  return node;
}

function lookup(dict, path) {
  return lookupSegments(dict, path.split("."));
}

function fill(template, params) {
  if (!params || typeof template !== "string") return template;
  return template.replace(/\{(\w+)\}/g, (match, key) => (
    key in params ? String(params[key]) : match
  ));
}

// Translate a UI string by dotted key. Falls back to the default locale, then to
// the key itself, so a missing string is visible but never crashes the UI.
export function t(path, params) {
  const dict = DICTS[currentLocale] || DICTS[DEFAULT_LOCALE];
  let value = lookup(dict, path);
  if (value === undefined && currentLocale !== DEFAULT_LOCALE) {
    value = lookup(DICTS[DEFAULT_LOCALE], path);
  }
  if (value === undefined) return path;
  return fill(value, params);
}

// Like t(), but takes already-split segments so keys may themselves contain
// dots (e.g. skill ids like "foundations.variables"). Returns undefined when the
// string is missing, letting the caller choose an honest fallback.
export function tSegments(segments, params) {
  const dict = DICTS[currentLocale] || DICTS[DEFAULT_LOCALE];
  let value = lookupSegments(dict, segments);
  if (value === undefined && currentLocale !== DEFAULT_LOCALE) {
    value = lookupSegments(DICTS[DEFAULT_LOCALE], segments);
  }
  if (value === undefined) return undefined;
  return fill(value, params);
}

// Resolve a single localized leaf. Plain strings pass through unchanged, so this
// is safe to call on values that may or may not be localized.
export function L(value) {
  if (value == null) return value;
  if (typeof value === "string") return value;
  if (typeof value === "object" && typeof value.bn === "string") {
    return value[currentLocale] ?? value.bn;
  }
  return value;
}

function isLocalizedLeaf(node) {
  return node != null
    && typeof node === "object"
    && !Array.isArray(node)
    && typeof node.bn === "string";
}

// Deep-resolve a content node: every localized leaf becomes the current locale's
// string, while structure, code, numbers, and non-localized strings are kept.
export function resolveContent(node) {
  if (isLocalizedLeaf(node)) return L(node);
  if (Array.isArray(node)) return node.map(resolveContent);
  if (node != null && typeof node === "object") {
    const out = {};
    for (const [key, value] of Object.entries(node)) out[key] = resolveContent(value);
    return out;
  }
  return node;
}
