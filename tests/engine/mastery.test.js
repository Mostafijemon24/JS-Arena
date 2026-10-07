import assert from "node:assert/strict";
import test from "node:test";
import { nextScore, masteryResult } from "../../src/engine/mastery.js";

test("a correct answer pulls the score up, a wrong one down", () => {
  const start = 50;
  const up = nextScore(start, { correct: true });
  const down = nextScore(start, { correct: false });
  assert.ok(up > start);
  assert.ok(down < start);
});

test("the score stays within 0..100", () => {
  let score = 100;
  for (let i = 0; i < 10; i += 1) score = nextScore(score, { correct: true });
  assert.ok(score <= 100);
  score = 0;
  for (let i = 0; i < 10; i += 1) score = nextScore(score, { correct: false });
  assert.ok(score >= 0);
});

test("a hint weakens a correct answer's signal", () => {
  const plain = nextScore(50, { correct: true, hint: false });
  const hinted = nextScore(50, { correct: true, hint: true });
  assert.ok(hinted < plain);
});

test("an undefined previous score starts from neutral", () => {
  assert.equal(nextScore(undefined, { correct: true }) > 50, true);
});

test("masteryResult passes only at or above the pass score", () => {
  const answers = [{ correct: true }, { correct: true }, { correct: false }];
  const r = masteryResult(answers, 0.6);
  assert.equal(r.total, 3);
  assert.equal(r.correct, 2);
  assert.equal(r.passed, true);
  assert.equal(masteryResult(answers, 0.8).passed, false);
});

test("an empty answer set never passes", () => {
  const r = masteryResult([], 0.6);
  assert.equal(r.passed, false);
  assert.equal(r.total, 0);
});
