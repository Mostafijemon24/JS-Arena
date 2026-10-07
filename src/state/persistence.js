import { pickSettings } from "./actions.js";

export const STORAGE_KEY = "jsarena.v1";

export function emptyState() {
  return {
    version: 1,
    profile: null,
    settings: {
      theme: "dark",
      difficultyMode: "adaptive",
      reducedMotion: false,
      reviewPreset: "default",
      sound: false,
      locale: "bn",
    },
    skills: {},
    lessons: {},
    attempts: [],
    sessions: [],
    reviews: [],
    xpEvents: [],
    achievements: {},
    missions: {},
    battles: [],
    projects: {},
    drafts: {},
    interview: [],
  };
}

function asObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value;
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

// Drafts are a plain map of context-key -> code string. Anything that is not a
// string value is dropped, so corrupted/legacy data can never break hydration.
function asDrafts(value) {
  const source = asObject(value);
  const out = {};
  for (const [key, code] of Object.entries(source)) {
    if (typeof key === "string" && key.length > 0 && typeof code === "string") out[key] = code;
  }
  return out;
}

export function migrate(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return emptyState();
  const base = emptyState();
  const settings = { ...base.settings, ...pickSettings(data.settings) };
  return {
    version: 1,
    profile: data.profile && typeof data.profile === "object" && !Array.isArray(data.profile)
      ? data.profile
      : null,
    settings,
    skills: asObject(data.skills),
    lessons: asObject(data.lessons),
    attempts: asArray(data.attempts),
    sessions: asArray(data.sessions),
    reviews: asArray(data.reviews),
    xpEvents: asArray(data.xpEvents),
    achievements: asObject(data.achievements),
    missions: asObject(data.missions),
    battles: asArray(data.battles),
    projects: asObject(data.projects),
    drafts: asDrafts(data.drafts),
    interview: asArray(data.interview),
  };
}

function defaultStorage() {
  if (typeof localStorage === "undefined") {
    throw new Error("localStorage is not available");
  }
  return localStorage;
}

export function load(storage = defaultStorage()) {
  let raw;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return { ok: true, state: emptyState() };
  }
  if (raw == null || raw === "") return { ok: true, state: emptyState() };
  try {
    const data = JSON.parse(raw);
    if (data && typeof data === "object" && typeof data.version === "number" && data.version > 1) {
      return { ok: false, error: "newer" };
    }
    return { ok: true, state: migrate(data) };
  } catch {
    return { ok: true, state: emptyState() };
  }
}

export function save(state, storage = defaultStorage()) {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}
