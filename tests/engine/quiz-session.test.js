import assert from "node:assert/strict";
import test from "node:test";
import { buildSession, difficultyRank, scoreToBand, summarize } from "../../src/engine/quiz-session.js";

const pool = [
  { id: "a", skillId: "s1", difficulty: "beginner" },
  { id: "b", skillId: "s1", difficulty: "easy" },
  { id: "c", skillId: "s1", difficulty: "intermediate" },
  { id: "d", skillId: "s1", difficulty: "advanced" },
  { id: "e", skillId: "s1", difficulty: "expert" },
];

test("difficultyRank orders the bands and defaults unknown to 0", () => {
  assert.equal(difficultyRank("beginner"), 0);
  assert.equal(difficultyRank("expert"), 4);
  assert.equal(difficultyRank("nope"), 0);
});

test("scoreToBand pushes strong learners up and weak learners down", () => {
  assert.equal(scoreToBand(10), 0);
  assert.equal(scoreToBand(50), 1);
  assert.equal(scoreToBand(70), 2);
  assert.equal(scoreToBand(85), 3);
  assert.equal(scoreToBand(95), 4);
  assert.equal(scoreToBand(undefined), 1); // neutral 50
});

test("buildSession is deterministic and respects size", () => {
  const first = buildSession(pool, { size: 3, skillScores: { s1: 50 } });
  const second = buildSession(pool, { size: 3, skillScores: { s1: 50 } });
  assert.deepEqual(first, second);
  assert.equal(first.length, 3);
});

test("a strong learner gets harder questions than a weak learner", () => {
  const weak = buildSession(pool, { size: 2, skillScores: { s1: 5 } });
  const strong = buildSession(pool, { size: 2, skillScores: { s1: 95 } });
  // Weak learner should include the beginner question; strong learner the expert.
  assert.ok(weak.includes("a"));
  assert.ok(strong.includes("e"));
});

test("a fixed difficulty mode clamps selection toward that band", () => {
  const ids = buildSession(pool, { size: 2, mode: "beginner" });
  assert.ok(ids.includes("a"));
});

test("buildSession returns a ramp (easy -> hard) within the chosen set", () => {
  const ids = buildSession(pool, { size: 5, skillScores: { s1: 50 } });
  const ranks = ids.map((id) => difficultyRank(pool.find((q) => q.id === id).difficulty));
  const sorted = [...ranks].sort((a, b) => a - b);
  assert.deepEqual(ranks, sorted);
});

test("summarize counts correctness and perfection", () => {
  assert.deepEqual(summarize([{ correct: true }, { correct: true }]), { total: 2, correct: 2, score: 1, perfect: true });
  assert.deepEqual(summarize([{ correct: true }, { correct: false }]), { total: 2, correct: 1, score: 0.5, perfect: false });
  assert.deepEqual(summarize([]), { total: 0, correct: 0, score: 0, perfect: false });
});
