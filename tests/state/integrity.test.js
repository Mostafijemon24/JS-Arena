import assert from "node:assert/strict";
import test from "node:test";
import { migrate, emptyState } from "../../src/state/persistence.js";
import {
  selectDashboard,
  selectProgress,
  selectAchievements,
  selectInterviewStats,
  selectReviewQueue,
  selectPracticeHub,
  selectProjects,
  selectSnapshot,
} from "../../src/state/selectors.js";
import { totalXp, levelFor } from "../../src/engine/xp.js";

// A deliberately corrupted persisted document: null array elements, wrong
// types, stale ids, impossible numbers, negative XP, bad timestamps.
function corruptState() {
  return migrate({
    version: 1,
    profile: { displayName: "Corrupt", dailyMinutes: 30 },
    skills: {
      "foundations.variables": { skillId: "foundations.variables", score: -50, correct: 2, wrong: 1 },
      "ghost.skill": { skillId: "ghost.skill", score: 9999, correct: 5, wrong: 0 },
      broken: null,
    },
    lessons: {
      "lesson.ghost": null,
      "lesson.variables": { lessonId: "lesson.variables", skillId: "foundations.variables", masteryPassed: true },
    },
    attempts: [null, { kind: "quiz", correct: true, at: 123, contentId: "q1", skillId: "foundations.variables" }, { kind: "quiz", correct: "nope", at: "bad" }, 42],
    sessions: [null, { mode: "practice", total: 5, correct: 3, at: 1 }, "garbage", { mode: "interview", total: 0, correct: 0 }],
    reviews: [null, { skillId: "foundations.variables", dueAt: "bad" }, { skillId: "ghost.skill", dueAt: 1 }],
    xpEvents: [null, { amount: -100 }, { amount: 15, reason: "quiz-correct" }, { amount: "x" }],
    achievements: null,
    projects: { "project.ghost": { milestones: null }, "project.counter": { milestones: { state: true } } },
    drafts: { ok: "code", bad: 5 },
    interview: [null, { mode: "interview", total: 0, correct: 0 }],
  });
}

test("migrate recovers from completely malformed documents", () => {
  for (const bad of [null, undefined, 42, "string", [], true]) {
    const result = migrate(bad);
    assert.equal(result.version, 1);
    assert.ok(result.profile === null || typeof result.profile === "object");
    assert.ok(Array.isArray(result.attempts));
  }
});

test("no dashboard selector throws on corrupted state", () => {
  const state = corruptState();
  assert.doesNotThrow(() => selectDashboard(state));
  assert.doesNotThrow(() => selectProgress(state));
  assert.doesNotThrow(() => selectAchievements(state));
  assert.doesNotThrow(() => selectInterviewStats(state));
  assert.doesNotThrow(() => selectReviewQueue(state));
  assert.doesNotThrow(() => selectPracticeHub(state));
  assert.doesNotThrow(() => selectProjects(state));
  assert.doesNotThrow(() => selectSnapshot(state));
});

test("negative and malformed XP never produce negative totals or levels", () => {
  const state = corruptState();
  const xp = totalXp(state.xpEvents);
  assert.equal(xp, 15, "only the one valid +15 event counts");
  const level = levelFor(xp);
  assert.ok(level.level >= 1);
  const progress = selectProgress(state);
  assert.ok(progress.xp >= 0);
});

test("impossible skill scores are clamped into 0..100 in progress analytics", () => {
  const progress = selectProgress(corruptState());
  for (const item of [...progress.weakest, ...progress.strongest]) {
    assert.ok(item.score >= 0 && item.score <= 100, `${item.skillId} score ${item.score}`);
  }
});

test("accuracy stays a valid ratio or null on dirty attempts", () => {
  const progress = selectProgress(corruptState());
  assert.ok(progress.accuracy === null || (progress.accuracy >= 0 && progress.accuracy <= 1));
});

test("stale skill/lesson ids do not crash and projects ignore unknown records", () => {
  const projects = selectProjects(corruptState());
  // Only real curriculum projects are surfaced; the ghost project is ignored.
  assert.ok(projects.list.every((p) => p.id !== "project.ghost"));
  assert.ok(projects.total >= 1);
});

test("recent activity list only contains real session objects", () => {
  const progress = selectProgress(corruptState());
  assert.ok(progress.recent.every((s) => s && typeof s === "object"));
});

test("an empty document yields all-honest zeros without throwing", () => {
  const state = emptyState();
  state.profile = { displayName: "New", dailyMinutes: 30 };
  const progress = selectProgress(state);
  assert.equal(progress.hasActivity, false);
  assert.equal(progress.accuracy, null);
  assert.equal(progress.xp, 0);
});
