import assert from "node:assert/strict";
import test from "node:test";
import { createStore } from "../../src/state/store.js";
import { emptyState } from "../../src/state/persistence.js";
import {
  startLesson,
  advanceLessonStage,
  answerLesson,
  completeLesson,
} from "../../src/state/actions.js";
import { selectLesson, selectDashboard, selectSkillTree, selectSnapshot } from "../../src/state/selectors.js";

function freshStore() {
  const state = emptyState();
  state.profile = { id: "p1", displayName: "Ada", dailyMinutes: 10 };
  return createStore(state);
}

const LESSON = "lesson.variables";
const SKILL = "foundations.variables";

test("starting a lesson creates a record and moves the skill to in-progress", () => {
  const store = freshStore();
  store.dispatch(startLesson(LESSON, SKILL));
  const state = store.getState();
  assert.ok(state.lessons[LESSON], "record exists");
  assert.equal(state.lessons[LESSON].stage, "learn");

  const tree = selectSkillTree(state);
  const node = tree.groups
    .flatMap((g) => g.skills)
    .find((s) => s.id === SKILL);
  assert.equal(node.status, "in-progress");
});

test("starting twice does not reset existing progress", () => {
  const store = freshStore();
  store.dispatch(startLesson(LESSON, SKILL));
  store.dispatch(advanceLessonStage(LESSON, "learn"));
  const stageAfterOne = store.getState().lessons[LESSON].stage;
  store.dispatch(startLesson(LESSON, SKILL));
  assert.equal(store.getState().lessons[LESSON].stage, stageAfterOne);
});

test("advancing a teaching stage awards XP once and records a learning event", () => {
  const store = freshStore();
  store.dispatch(startLesson(LESSON, SKILL));
  store.dispatch(advanceLessonStage(LESSON, "learn"));
  const first = store.getState();
  assert.equal(selectSnapshot(first).xp, 10);
  assert.equal(first.attempts.filter((a) => a.kind === "lesson").length, 1);
  // Re-advancing the same stage must not grant XP again.
  store.dispatch(advanceLessonStage(LESSON, "learn"));
  assert.equal(selectSnapshot(store.getState()).xp, 10);
});

test("answering updates skill score, attempts, and XP honestly", () => {
  const store = freshStore();
  store.dispatch(startLesson(LESSON, SKILL));
  store.dispatch(answerLesson({ lessonId: LESSON, skillId: SKILL, questionId: "q.variables.naming", correct: true, hint: false, xp: 15 }));
  store.dispatch(answerLesson({ lessonId: LESSON, skillId: SKILL, questionId: "q.variables.tdz", correct: false, hint: false, xp: 15 }));
  const state = store.getState();
  assert.equal(state.skills[SKILL].correct, 1);
  assert.equal(state.skills[SKILL].wrong, 1);
  assert.equal(state.attempts.filter((a) => a.kind === "quiz").length, 2);
  // Only the correct answer earned XP.
  assert.equal(selectSnapshot(state).xp, 15);
});

test("passing mastery completes the lesson and the skill", () => {
  const store = freshStore();
  store.dispatch(startLesson(LESSON, SKILL));
  store.dispatch(completeLesson({ lessonId: LESSON, skillId: SKILL, passed: true, score: 1 }));
  const state = store.getState();
  assert.equal(state.lessons[LESSON].masteryPassed, true);
  assert.ok(state.lessons[LESSON].completedAt > 0);
  assert.equal(selectSnapshot(state).lessonsCompleted, 1);

  const node = selectSkillTree(state).groups
    .flatMap((g) => g.skills)
    .find((s) => s.id === SKILL);
  assert.equal(node.status, "completed");
  // Mastery XP was granted.
  assert.ok(selectSnapshot(state).xp >= 40);
});

test("failing mastery leaves the lesson open for another try", () => {
  const store = freshStore();
  store.dispatch(startLesson(LESSON, SKILL));
  store.dispatch(completeLesson({ lessonId: LESSON, skillId: SKILL, passed: false, score: 0.3 }));
  const state = store.getState();
  assert.equal(state.lessons[LESSON].masteryPassed, false);
  assert.equal(state.lessons[LESSON].completedAt, null);
});

test("selectLesson resolves questions and resumes at the stored stage", () => {
  const store = freshStore();
  store.dispatch(startLesson(LESSON, SKILL));
  store.dispatch(advanceLessonStage(LESSON, "learn"));
  store.dispatch(advanceLessonStage(LESSON, "example"));
  const view = selectLesson(store.getState(), LESSON);
  assert.equal(view.currentStageId, "visualize");
  assert.equal(view.status, "in-progress");
  const practice = view.stages.find((s) => s.id === "practice");
  assert.ok(practice.questions.length > 0, "practice questions resolved");
});

test("progress survives a serialize/reload cycle and resumes", () => {
  const store = freshStore();
  store.dispatch(startLesson(LESSON, SKILL));
  store.dispatch(advanceLessonStage(LESSON, "learn"));
  const saved = JSON.parse(JSON.stringify(store.getState()));

  const reloaded = createStore(saved);
  const view = selectLesson(reloaded.getState(), LESSON);
  assert.equal(view.currentStageId, "example");
  assert.equal(view.status, "in-progress");
});

test("dashboard Continue resumes an in-progress lesson", () => {
  const store = freshStore();
  store.dispatch(startLesson(LESSON, SKILL));
  store.dispatch(advanceLessonStage(LESSON, "learn"));
  const view = selectDashboard(store.getState());
  assert.equal(view.continueLesson.lessonId, LESSON);
  assert.equal(view.continueLesson.resume, true);
  assert.equal(view.continueLesson.stageId, "example");
});

test("an unknown lesson id selects to null", () => {
  assert.equal(selectLesson(freshStore().getState(), "lesson.nope"), null);
});
