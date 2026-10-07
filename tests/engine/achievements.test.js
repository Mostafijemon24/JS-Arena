import assert from "node:assert/strict";
import test from "node:test";
import { ACHIEVEMENTS, evaluateAchievements, syncAchievements } from "../../src/engine/achievements.js";
import { emptyState } from "../../src/state/persistence.js";

test("a brand-new learner has earned nothing", () => {
  assert.deepEqual(evaluateAchievements(emptyState(), Date.now()), []);
});

test("completing a lesson earns the first-lesson achievement", () => {
  const state = emptyState();
  state.lessons = { "lesson.variables": { lessonId: "lesson.variables", masteryPassed: true } };
  assert.ok(evaluateAchievements(state).includes("first-lesson"));
});

test("a perfect quiz session earns first-quiz and first-perfect", () => {
  const state = emptyState();
  state.sessions = [{ mode: "quiz", total: 4, correct: 4, perfect: true }];
  const earned = evaluateAchievements(state);
  assert.ok(earned.includes("first-quiz"));
  assert.ok(earned.includes("first-perfect"));
});

test("debug and predict successes earn their badges", () => {
  const state = emptyState();
  state.sessions = [
    { mode: "debug", total: 1, correct: 1 },
    { mode: "predict", total: 2, correct: 1 },
  ];
  const earned = evaluateAchievements(state);
  assert.ok(earned.includes("debugger"));
  assert.ok(earned.includes("predictor"));
});

test("syncAchievements records first-earned timestamps and never un-earns", () => {
  const state = emptyState();
  state.lessons = { "lesson.a": { masteryPassed: true } };
  const first = syncAchievements(state, 1000);
  assert.equal(first["first-lesson"].at, 1000);
  // Re-syncing with the same (or regressed) state keeps the original stamp.
  const stateWith = { ...state, achievements: first };
  const second = syncAchievements(stateWith, 2000);
  assert.equal(second, first, "no change -> same reference");
});

test("every achievement definition has a predicate", () => {
  for (const a of ACHIEVEMENTS) assert.equal(typeof a.earned, "function", `${a.id}`);
});
