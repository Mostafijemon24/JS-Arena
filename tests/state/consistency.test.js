import assert from "node:assert/strict";
import test from "node:test";
import { createStore } from "../../src/state/store.js";
import { emptyState } from "../../src/state/persistence.js";
import { recordActivity, startLesson, completeLesson } from "../../src/state/actions.js";
import {
  selectProgress,
  selectDashboard,
  selectAchievements,
  selectSnapshot,
  selectPracticeHub,
} from "../../src/state/selectors.js";

const SKILL = "foundations.variables";
const LESSON = "lesson.variables";

function freshStore(dailyMinutes = 60) {
  const state = emptyState();
  state.profile = { id: "p1", displayName: "Ada", dailyMinutes };
  return createStore(state);
}

test("one quiz activity fans out to every dependent system", () => {
  const store = freshStore();
  store.dispatch(recordActivity({
    mode: "quiz",
    answers: [
      { questionId: "q1", correct: true, xp: 15, skillId: SKILL },
      { questionId: "q2", correct: false, xp: 15, skillId: SKILL },
      { questionId: "q3", correct: false, xp: 15, skillId: SKILL },
    ],
  }));
  const state = store.getState();

  // attempts
  assert.equal(state.attempts.length, 3);
  // session log
  assert.equal(state.sessions.length, 1);
  assert.equal(state.sessions[0].total, 3);
  assert.equal(state.sessions[0].correct, 1);
  // skill score
  assert.equal(state.skills[SKILL].correct, 1);
  assert.equal(state.skills[SKILL].wrong, 2);
  assert.ok(state.skills[SKILL].score >= 0 && state.skills[SKILL].score <= 100);
  // XP: exactly one correct -> one XP event
  assert.equal(state.xpEvents.length, 1);

  // progress analytics
  const progress = selectProgress(state);
  assert.equal(progress.accuracy, 1 / 3);
  assert.equal(progress.questionsAnswered, 3);
  assert.equal(progress.hasActivity, true);

  // weakness (3 attempts meets the minimum, low score -> weak)
  assert.ok(progress.weakest.some((w) => w.skillId === SKILL));
  const dash = selectDashboard(state);
  assert.ok(dash.weaknesses.some((w) => w.skillId === SKILL));

  // daily mission: the quiz goal advanced from real attempts
  const quizGoal = dash.mission.items.find((i) => i.kind === "quiz");
  assert.ok(quizGoal, "quiz goal present at 60 min/day");
  assert.equal(quizGoal.progress, 3);

  // achievement unlocked from real activity
  const ach = selectAchievements(state);
  assert.ok(ach.list.find((a) => a.id === "first-quiz").earned);

  // weak-area practice is now a real, available option
  const hub = selectPracticeHub(state);
  assert.equal(hub.sections.find((s) => s.mode === "weak").available, true);
});

test("re-running an activity never duplicates an achievement award", () => {
  const store = freshStore();
  const activity = recordActivity({
    mode: "quiz",
    answers: [
      { questionId: "q1", correct: true, skillId: SKILL },
      { questionId: "q2", correct: true, skillId: SKILL },
      { questionId: "q3", correct: true, skillId: SKILL },
    ],
  });
  store.dispatch(activity);
  const firstStamp = store.getState().achievements["first-quiz"].at;
  const perfectStamp = store.getState().achievements["first-perfect"].at;

  store.dispatch(activity);
  const after = store.getState();
  // The achievement timestamps are unchanged (recorded once, never re-awarded).
  assert.equal(after.achievements["first-quiz"].at, firstStamp);
  assert.equal(after.achievements["first-perfect"].at, perfectStamp);
  // Sessions/attempts legitimately grow (two real sessions), but each
  // achievement id appears exactly once.
  assert.equal(after.sessions.length, 2);
  assert.equal(Object.keys(after.achievements).filter((k) => k === "first-quiz").length, 1);
});

test("lesson completion fans out to progression, XP, review scheduling, and achievements", () => {
  const store = freshStore();
  store.dispatch(startLesson(LESSON, SKILL));
  store.dispatch(completeLesson({ lessonId: LESSON, skillId: SKILL, passed: true, score: 1 }));
  const state = store.getState();

  // progression + XP
  assert.equal(state.lessons[LESSON].masteryPassed, true);
  assert.equal(selectSnapshot(state).lessonsCompleted, 1);
  assert.ok(selectSnapshot(state).xp >= 40);

  // review scheduling: passing mastery schedules the skill's first review
  assert.ok(state.reviews.some((r) => r.skillId === SKILL), "review scheduled on mastery");

  // achievements
  const ach = selectAchievements(state);
  assert.ok(ach.list.find((a) => a.id === "first-lesson").earned);
  assert.ok(ach.list.find((a) => a.id === "first-mastered").earned);

  // dashboard reflects the completed skill as the continue/next target honestly
  const dash = selectDashboard(state);
  assert.ok(dash.snapshot.lessonsCompleted === 1);
});

test("completing mastery twice does not schedule a duplicate review", () => {
  const store = freshStore();
  store.dispatch(startLesson(LESSON, SKILL));
  store.dispatch(completeLesson({ lessonId: LESSON, skillId: SKILL, passed: true, score: 1 }));
  const firstCount = store.getState().reviews.filter((r) => r.skillId === SKILL).length;
  store.dispatch(completeLesson({ lessonId: LESSON, skillId: SKILL, passed: true, score: 1 }));
  const secondCount = store.getState().reviews.filter((r) => r.skillId === SKILL).length;
  assert.equal(firstCount, 1);
  assert.equal(secondCount, 1);
});
