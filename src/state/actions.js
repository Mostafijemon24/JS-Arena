import { LOCALES } from "../content/i18n/index.js";

const THEMES = new Set(["dark", "light", "system"]);
const DIFFICULTIES = new Set(["beginner", "easy", "intermediate", "advanced", "expert", "master", "adaptive"]);
const REVIEW_PRESETS = new Set(["tight", "default", "relaxed"]);
const SELF_LEVELS = new Set(["brand-new", "basics", "comfortable", "advanced"]);
const GOALS = new Set(["frontend", "react", "interviews", "improve"]);
const MINUTES = new Set([10, 30, 60, null]);

const SETTING_CHECKS = [
  ["theme", (value) => THEMES.has(value)],
  ["difficultyMode", (value) => DIFFICULTIES.has(value)],
  ["reducedMotion", (value) => typeof value === "boolean"],
  ["reviewPreset", (value) => REVIEW_PRESETS.has(value)],
  ["sound", (value) => typeof value === "boolean"],
  ["locale", (value) => LOCALES.includes(value)],
];

export function pickSettings(input, strict = false) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return strict ? null : {};
  const next = {};
  for (const [key, ok] of SETTING_CHECKS) {
    if (!(key in input)) continue;
    if (!ok(input[key])) {
      if (strict) return null;
      continue;
    }
    next[key] = input[key];
  }
  if (strict && Object.keys(next).length === 0) return null;
  return next;
}

export function pickProfile(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const displayName = typeof input.displayName === "string" ? input.displayName.trim() : "";
  if (displayName.length < 1 || displayName.length > 40) return null;
  if (!SELF_LEVELS.has(input.selfLevel)) return null;
  if (!GOALS.has(input.goal)) return null;
  if (!MINUTES.has(input.dailyMinutes)) return null;
  if (!DIFFICULTIES.has(input.difficultyMode)) return null;
  return {
    displayName,
    selfLevel: input.selfLevel,
    goal: input.goal,
    dailyMinutes: input.dailyMinutes,
    difficultyMode: input.difficultyMode,
  };
}

export function createProfile(payload) {
  return { type: "profile/create", payload };
}

export function updateSettings(payload) {
  return { type: "settings/update", payload };
}

export function resetApp() {
  return { type: "app/reset" };
}

export function startLesson(lessonId, skillId) {
  return { type: "lesson/start", payload: { lessonId, skillId } };
}

export function advanceLessonStage(lessonId, stageId) {
  return { type: "lesson/stage", payload: { lessonId, stageId } };
}

export function answerLesson({ lessonId, skillId, questionId, correct, hint = false, xp = 0 }) {
  return { type: "lesson/answer", payload: { lessonId, skillId, questionId, correct, hint, xp } };
}

export function completeLesson({ lessonId, skillId, passed, score = 0 }) {
  return { type: "lesson/complete", payload: { lessonId, skillId, passed, score } };
}

// Records a standalone activity session (quiz, practice, review, debug,
// predict, interview) outside the lesson player. `answers` are the real graded
// results; skills, attempts, XP, and the session log all update from them.
export function recordActivity({ mode = "quiz", answers = [], timeMs = null }) {
  return { type: "activity/record", payload: { mode, answers, timeMs } };
}

export function scheduleReview(skillId) {
  return { type: "review/schedule", payload: { skillId } };
}

export function finishReview({ skillId, score = 1, passScore = 0.6 }) {
  return { type: "review/complete", payload: { skillId, score, passScore } };
}

export function startProject(projectId) {
  return { type: "project/start", payload: { projectId } };
}

export function toggleProjectMilestone(projectId, milestoneId, done) {
  return { type: "project/milestone", payload: { projectId, milestoneId, done } };
}

// Persists the code a learner has written in a playground context. `key`
// isolates one context from another (the main playground vs. a per-project
// playground), so drafts never overwrite each other.
export function saveDraft(key, code) {
  return { type: "draft/save", payload: { key, code } };
}
