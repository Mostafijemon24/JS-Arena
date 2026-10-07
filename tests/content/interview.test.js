import assert from "node:assert/strict";
import test from "node:test";
import { interviewQuestions, interviewQuestionById, interviewQuestionsByIds } from "../../src/content/interview/index.js";
import { skillById } from "../../src/content/skills/index.js";
import { grade } from "../../src/engine/grade.js";

const BANGLA = /[\u0980-\u09FF]/;
const TYPES = new Set(["multiple-choice", "true-false", "predict-output", "short-answer"]);

test("interview questions have unique ids, valid types, and real skills", () => {
  const ids = interviewQuestions.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(interviewQuestions.length >= 10);
  for (const q of interviewQuestions) {
    assert.ok(TYPES.has(q.type), `${q.id} type ${q.type}`);
    assert.ok(skillById(q.skillId), `${q.id} skill exists`);
    assert.ok(q.answer !== undefined, `${q.id} has an answer`);
    assert.ok(BANGLA.test(q.prompt.bn), `${q.id} prompt is Bangla`);
  }
});

test("resolved interview questions grade correctly against their own answers", () => {
  for (const raw of interviewQuestions) {
    const q = interviewQuestionById(raw.id);
    const result = grade(q, q.answer);
    assert.equal(result.correct, true, `${raw.id} should grade its own answer as correct`);
  }
});

test("interviewQuestionsByIds keeps order and drops unknowns", () => {
  const picked = interviewQuestionsByIds(["iv.scope.let-const", "nope", "iv.types.nan"]);
  assert.deepEqual(picked.map((q) => q.id), ["iv.scope.let-const", "iv.types.nan"]);
});
