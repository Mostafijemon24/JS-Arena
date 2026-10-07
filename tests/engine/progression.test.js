import assert from "node:assert/strict";
import test from "node:test";
import {
  SKILL_STATE,
  firstAvailableSkill,
  missingPrerequisites,
  skillState,
} from "../../src/engine/progression.js";
import { skills } from "../../src/content/skills/index.js";

const A = { id: "a", prerequisites: [] };
const B = { id: "b", prerequisites: ["a"] };
const C = { id: "c", prerequisites: ["b"] };

function progress(parts = {}) {
  return {
    completed: new Set(parts.completed || []),
    mastered: new Set(parts.mastered || []),
    inProgress: new Set(parts.inProgress || []),
    needsReview: new Set(parts.needsReview || []),
  };
}

test("a root skill is available and its dependents are locked for a new learner", () => {
  const p = progress();
  assert.equal(skillState(A, p), SKILL_STATE.AVAILABLE);
  assert.equal(skillState(B, p), SKILL_STATE.LOCKED);
  assert.equal(skillState(C, p), SKILL_STATE.LOCKED);
});

test("completing a prerequisite unlocks the next skill", () => {
  const p = progress({ completed: ["a"] });
  assert.equal(skillState(B, p), SKILL_STATE.AVAILABLE);
  assert.equal(skillState(C, p), SKILL_STATE.LOCKED);
});

test("state reflects in progress, completed, and mastered records", () => {
  assert.equal(skillState(A, progress({ inProgress: ["a"] })), SKILL_STATE.IN_PROGRESS);
  assert.equal(skillState(A, progress({ completed: ["a"] })), SKILL_STATE.COMPLETED);
  assert.equal(skillState(A, progress({ mastered: ["a"] })), SKILL_STATE.MASTERED);
});

test("a due review overrides the completed or mastered badge", () => {
  assert.equal(
    skillState(A, progress({ completed: ["a"], needsReview: ["a"] })),
    SKILL_STATE.NEEDS_REVIEW,
  );
  assert.equal(
    skillState(A, progress({ mastered: ["a"], needsReview: ["a"] })),
    SKILL_STATE.NEEDS_REVIEW,
  );
});

test("missingPrerequisites lists only the unmet ones", () => {
  assert.deepEqual(missingPrerequisites(C, progress()), ["b"]);
  assert.deepEqual(missingPrerequisites(C, progress({ completed: ["b"] })), []);
});

test("the first available skill in the real curriculum is Variables", () => {
  const first = firstAvailableSkill(skills, progress());
  assert.equal(first.id, "foundations.variables");
});
