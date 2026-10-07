// Achievements are derived from real stored state — never awarded for demo or
// fake activity. Each definition has a pure `earned(state, now)` predicate.
// `syncAchievements` records the first moment an achievement becomes true (so
// the profile can show when it was earned) and never un-earns one.

import { streakFor } from "./streak.js";

function sessionsOf(state, modes) {
  const set = new Set(modes);
  return (Array.isArray(state.sessions) ? state.sessions : []).filter(
    (s) => s && set.has(s.mode),
  );
}

function lessonsCompleted(state) {
  const lessons = state.lessons && typeof state.lessons === "object" ? state.lessons : {};
  return Object.values(lessons).filter((l) => l && l.masteryPassed).length;
}

function skillsCompleted(state) {
  const skills = state.skills && typeof state.skills === "object" ? state.skills : {};
  return Object.values(skills).filter(
    (s) => s && (s.state === "completed" || s.state === "mastered"),
  ).length;
}

function streakEvents(state) {
  return (Array.isArray(state.attempts) ? state.attempts : []).filter(
    (a) => a && typeof a.at === "number",
  );
}

// Order here is the display order. `icon` maps to an existing icon id or a
// short glyph the UI can render; titles/descriptions are localized via
// `achievements.<id>.*` keys.
export const ACHIEVEMENTS = [
  { id: "first-lesson", icon: "learn", earned: (s) => lessonsCompleted(s) >= 1 },
  { id: "first-quiz", icon: "practice", earned: (s) => sessionsOf(s, ["quiz", "practice"]).length >= 1 },
  { id: "first-perfect", icon: "star", earned: (s) => sessionsOf(s, ["quiz", "practice"]).some((x) => x.perfect && x.total >= 3) },
  { id: "first-mastered", icon: "trophy", earned: (s) => skillsCompleted(s) >= 1 },
  { id: "streak-3", icon: "flame", earned: (s, now) => streakFor(streakEvents(s), now) >= 3 },
  { id: "streak-7", icon: "flame", earned: (s, now) => streakFor(streakEvents(s), now) >= 7 },
  { id: "ten-lessons", icon: "progress", earned: (s) => lessonsCompleted(s) >= 10 },
  { id: "debugger", icon: "bug", earned: (s) => sessionsOf(s, ["debug"]).some((x) => x.correct > 0) },
  { id: "predictor", icon: "eye", earned: (s) => sessionsOf(s, ["predict"]).some((x) => x.correct > 0) },
];

const BY_ID = new Map(ACHIEVEMENTS.map((a) => [a.id, a]));

export function achievementById(id) {
  return BY_ID.get(id) || null;
}

// Ids currently earned, in display order.
export function evaluateAchievements(state, now = Date.now()) {
  return ACHIEVEMENTS.filter((a) => {
    try {
      return a.earned(state, now instanceof Date ? now : new Date(now));
    } catch {
      return false;
    }
  }).map((a) => a.id);
}

// Merge newly-earned achievements into the stored map with a first-earned
// timestamp. Returns the same reference when nothing changed so the reducer can
// avoid needless churn.
export function syncAchievements(state, now = Date.now()) {
  const current = state.achievements && typeof state.achievements === "object" ? state.achievements : {};
  const nowMs = now instanceof Date ? now.getTime() : Number(now) || Date.now();
  const earned = evaluateAchievements(state, now);
  let changed = false;
  const next = { ...current };
  for (const id of earned) {
    if (!next[id]) {
      next[id] = { at: nowMs };
      changed = true;
    }
  }
  return changed ? next : current;
}
