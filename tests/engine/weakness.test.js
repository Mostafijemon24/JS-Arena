import assert from "node:assert/strict";
import test from "node:test";
import { rankWeaknesses, weakestSkills } from "../../src/engine/weakness.js";

const records = {
  "a": { skillId: "a", score: 40, correct: 2, wrong: 2 },
  "b": { skillId: "b", score: 20, correct: 1, wrong: 4 },
  "c": { skillId: "c", score: 90, correct: 5, wrong: 0 },
  "d": { skillId: "d", score: 10, correct: 1, wrong: 1 }, // only 2 attempts, ignored
};

test("rankWeaknesses ignores skills below the attempt threshold", () => {
  const ranked = rankWeaknesses(records).map((item) => item.skillId);
  assert.deepEqual(ranked, ["b", "a", "c"]);
});

test("weakestSkills returns the bottom ids up to the limit", () => {
  assert.deepEqual(weakestSkills(records, 2), ["b", "a"]);
});

test("a learner with no history has no weak areas", () => {
  assert.deepEqual(rankWeaknesses({}), []);
  assert.deepEqual(weakestSkills(undefined), []);
});
