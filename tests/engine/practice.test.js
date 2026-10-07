import assert from "node:assert/strict";
import test from "node:test";
import { selectPractice, practiceAvailable } from "../../src/engine/practice.js";

const pool = [
  { id: "q1", skillId: "s1", difficulty: "beginner" },
  { id: "q2", skillId: "s1", difficulty: "easy" },
  { id: "q3", skillId: "s2", difficulty: "beginner" },
  { id: "q4", skillId: "s3", difficulty: "beginner" },
];

const base = {
  pool,
  unlockedSkillIds: ["s1", "s2"],
  learnedSkillIds: ["s1", "s2"],
  weakSkillIds: ["s2"],
  wrongQuestionIds: ["q2", "nope", "q2"],
  skillScores: { s1: 50, s2: 30 },
  size: 5,
  seed: 0,
};

test("quick practice only draws from unlocked skills", () => {
  const ids = selectPractice("quick", base);
  assert.ok(ids.length > 0);
  assert.ok(!ids.includes("q4"), "locked skill s3 is excluded");
});

test("weak practice targets weak skills", () => {
  const ids = selectPractice("weak", base);
  assert.ok(ids.includes("q3"), "weak skill s2's question is included");
});

test("review returns previously-wrong, de-duplicated, existing questions", () => {
  const ids = selectPractice("review", base);
  assert.deepEqual(ids, ["q2"]);
});

test("skill practice is limited to the chosen skill", () => {
  const ids = selectPractice("skill", { ...base, skillId: "s2" });
  assert.deepEqual([...new Set(ids)], ["q3"]);
});

test("mixed practice spans learned skills", () => {
  const ids = selectPractice("mixed", base);
  assert.ok(ids.includes("q1") || ids.includes("q2"));
  assert.ok(ids.includes("q3"));
});

test("an unknown mode is empty and availability is honest", () => {
  assert.deepEqual(selectPractice("bogus", base), []);
  assert.equal(practiceAvailable("quick", base), true);
  assert.equal(practiceAvailable("review", { ...base, wrongQuestionIds: [] }), false);
});

test("selection is deterministic", () => {
  assert.deepEqual(selectPractice("quick", base), selectPractice("quick", base));
});
