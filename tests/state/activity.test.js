import assert from "node:assert/strict";
import test from "node:test";
import { reduce } from "../../src/state/store.js";
import { emptyState } from "../../src/state/persistence.js";
import {
  recordActivity,
  scheduleReview,
  finishReview,
  startProject,
  toggleProjectMilestone,
} from "../../src/state/actions.js";
import {
  selectProgress,
  selectAchievements,
  selectPracticeHub,
  selectSession,
  selectReviewQueue,
  selectProjects,
} from "../../src/state/selectors.js";

function withProfile() {
  const state = emptyState();
  state.profile = { displayName: "Ada", dailyMinutes: 30 };
  return state;
}

test("activity/record updates skills, attempts, sessions, and XP from real answers", () => {
  const next = reduce(withProfile(), recordActivity({
    mode: "practice",
    answers: [
      { questionId: "q1", correct: true, xp: 15, skillId: "foundations.variables" },
      { questionId: "q2", correct: false, xp: 15, skillId: "foundations.variables" },
    ],
  }));
  const skill = next.skills["foundations.variables"];
  assert.equal(skill.correct, 1);
  assert.equal(skill.wrong, 1);
  assert.equal(skill.state, "in-progress");
  assert.equal(next.attempts.length, 2);
  assert.equal(next.attempts[0].kind, "quiz");
  assert.equal(next.attempts[0].mode, "practice");
  assert.equal(next.sessions.length, 1);
  assert.equal(next.sessions[0].correct, 1);
  assert.equal(next.sessions[0].total, 2);
  // One correct answer -> one XP event.
  assert.equal(next.xpEvents.length, 1);
});

test("a review activity records as a review-kind attempt (for streaks)", () => {
  const next = reduce(withProfile(), recordActivity({
    mode: "review",
    answers: [{ questionId: "q1", correct: true, xp: 15, skillId: "foundations.variables" }],
  }));
  assert.equal(next.attempts[0].kind, "review");
  assert.equal(next.sessions[0].mode, "review");
});

test("a perfect session unlocks achievements through the reducer", () => {
  const next = reduce(withProfile(), recordActivity({
    mode: "quiz",
    answers: [
      { questionId: "q1", correct: true, skillId: "foundations.variables" },
      { questionId: "q2", correct: true, skillId: "foundations.variables" },
      { questionId: "q3", correct: true, skillId: "foundations.variables" },
    ],
  }));
  assert.ok(next.achievements["first-quiz"], "first-quiz earned");
  assert.ok(next.achievements["first-perfect"], "first-perfect earned");
  assert.equal(typeof next.achievements["first-quiz"].at, "number");
});

test("review scheduling and completion move the due date", () => {
  let state = reduce(withProfile(), scheduleReview("foundations.variables"));
  assert.equal(state.reviews.length, 1);
  const firstDue = state.reviews[0].dueAt;
  state = reduce(state, finishReview({ skillId: "foundations.variables", score: 1 }));
  assert.ok(state.reviews[0].dueAt > firstDue, "due date pushed out after a good review");
  assert.equal(state.reviews[0].count, 1);
});

test("project start and milestone toggles persist honest progress", () => {
  let state = reduce(withProfile(), startProject("project.counter"));
  assert.ok(state.projects["project.counter"]);
  state = reduce(state, toggleProjectMilestone("project.counter", "state", true));
  assert.equal(state.projects["project.counter"].milestones.state, true);
  const view = selectProjects(state);
  const counter = view.list.find((p) => p.id === "project.counter");
  assert.equal(counter.done, 1);
  assert.equal(counter.started, true);
  assert.equal(counter.complete, false);
});

test("selectors report honest state for a new learner and real data after activity", () => {
  const fresh = withProfile();
  // New learner: no activity, but Variables practice is available.
  const freshProgress = selectProgress(fresh);
  assert.equal(freshProgress.hasActivity, false);
  assert.equal(freshProgress.accuracy, null);
  const hub = selectPracticeHub(fresh);
  const quick = hub.sections.find((s) => s.mode === "quick");
  assert.equal(quick.available, true, "first skill makes quick practice available");
  assert.ok(selectSession(fresh, "quick").length > 0);
  assert.equal(selectReviewQueue(fresh).count, 0);

  // After recording activity, progress reflects it.
  const active = reduce(fresh, recordActivity({
    mode: "quiz",
    answers: [{ questionId: "q1", correct: true, skillId: "foundations.variables" }],
  }));
  const progress = selectProgress(active);
  assert.equal(progress.hasActivity, true);
  assert.equal(progress.accuracy, 1);
  const ach = selectAchievements(active);
  assert.ok(ach.earnedCount >= 1);
});
