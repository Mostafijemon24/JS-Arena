import assert from "node:assert/strict";
import test from "node:test";
import {
  emptyLessonRecord,
  markStageComplete,
  recordAnswer,
  completeMastery,
  nextStageId,
  previousStageId,
  isLessonComplete,
} from "../../src/engine/lessons.js";
import { lessonById } from "../../src/content/lessons/index.js";

const lesson = lessonById("lesson.variables");
const T0 = 1000;

test("a fresh record starts at the first stage with no progress", () => {
  const record = emptyLessonRecord(lesson, T0);
  assert.equal(record.lessonId, "lesson.variables");
  assert.equal(record.skillId, "foundations.variables");
  assert.equal(record.stage, "learn");
  assert.deepEqual(record.completedStages, []);
  assert.equal(record.masteryPassed, false);
  assert.equal(record.completedAt, null);
});

test("stage order helpers walk forward and back", () => {
  assert.equal(nextStageId(lesson, "learn"), "example");
  assert.equal(previousStageId(lesson, "example"), "learn");
  assert.equal(nextStageId(lesson, "mastery"), null);
  assert.equal(previousStageId(lesson, "learn"), null);
});

test("marking a stage complete advances the pointer and is idempotent", () => {
  let record = emptyLessonRecord(lesson, T0);
  record = markStageComplete(record, lesson, "learn", T0 + 1);
  assert.deepEqual(record.completedStages, ["learn"]);
  assert.equal(record.stage, "example");
  record = markStageComplete(record, lesson, "learn", T0 + 2);
  assert.deepEqual(record.completedStages, ["learn"], "no duplicate");
});

test("recordAnswer tallies correct and wrong counts", () => {
  let record = emptyLessonRecord(lesson, T0);
  record = recordAnswer(record, { correct: true }, T0 + 1);
  record = recordAnswer(record, { correct: false }, T0 + 2);
  assert.equal(record.attempts, 2);
  assert.equal(record.correct, 1);
  assert.equal(record.wrong, 1);
});

test("completing mastery only finishes the lesson when passed", () => {
  let record = emptyLessonRecord(lesson, T0);
  record = completeMastery(record, lesson, { passed: false }, T0 + 1);
  assert.equal(isLessonComplete(record), false);
  assert.equal(record.completedAt, null);
  record = completeMastery(record, lesson, { passed: true }, T0 + 2);
  assert.equal(isLessonComplete(record), true);
  assert.equal(record.completedAt, T0 + 2);
  assert.ok(record.completedStages.includes("mastery"));
});
