import assert from "node:assert/strict";
import test from "node:test";
import { grade } from "../../src/engine/grade.js";

test("multiple-choice compares the chosen index", () => {
  const q = { type: "multiple-choice", options: ["a", "b", "c"], answer: 1 };
  assert.equal(grade(q, 1).correct, true);
  assert.equal(grade(q, 0).correct, false);
});

test("predict-output behaves like a choice", () => {
  const q = { type: "predict-output", options: ["10", "15"], answer: 1 };
  assert.equal(grade(q, 1).correct, true);
  assert.equal(grade(q, 0).correct, false);
});

test("true-false compares booleans", () => {
  const q = { type: "true-false", answer: false };
  assert.equal(grade(q, false).correct, true);
  assert.equal(grade(q, true).correct, false);
});

test("code-completion is trimmed and whitespace-tolerant", () => {
  const q = { type: "code-completion", answer: ["const"] };
  assert.equal(grade(q, ["const"]).correct, true);
  assert.equal(grade(q, ["  const "]).correct, true);
  assert.equal(grade(q, ["let"]).correct, false);
  assert.equal(grade(q, []).correct, false);
});

test("multiple-select ignores order", () => {
  const q = { type: "multiple-select", answer: [0, 2] };
  assert.equal(grade(q, [2, 0]).correct, true);
  assert.equal(grade(q, [0]).correct, false);
});

test("an unknown type is never silently correct", () => {
  assert.equal(grade({ type: "mystery", answer: 1 }, 1).correct, false);
  assert.equal(grade(null, 1).correct, false);
});

test("the expected answer is returned for reveal", () => {
  const q = { type: "multiple-choice", options: ["a", "b"], answer: 1 };
  assert.equal(grade(q, 0).expected, 1);
});
