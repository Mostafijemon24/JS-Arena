import assert from "node:assert/strict";
import test from "node:test";
import { challenges, challengeById, gradeDebug } from "../../src/content/debug/index.js";
import { skillById } from "../../src/content/skills/index.js";

const BANGLA = /[\u0980-\u09FF]/;

test("debug challenges have unique ids and bind to real skills", () => {
  const ids = challenges.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const c of challenges) {
    assert.ok(skillById(c.skillId), `${c.id} skill ${c.skillId} exists`);
    assert.ok(Array.isArray(c.expected) && c.expected.length > 0, `${c.id} has expected output`);
    assert.equal(typeof c.broken, "string");
    assert.equal(typeof c.solution, "string");
  }
});

test("challengeById resolves Bangla task and explanation; code stays English", () => {
  const c = challengeById("debug.sum-loop");
  assert.ok(BANGLA.test(c.task), "task is Bangla");
  assert.ok(BANGLA.test(c.explanation), "explanation is Bangla");
  assert.ok(!BANGLA.test(c.broken), "broken code is plain JS");
  assert.ok(c.broken.includes("for"));
});

test("gradeDebug matches expected output exactly (trimmed)", () => {
  assert.equal(gradeDebug(["15"], [{ text: "15" }]), true);
  assert.equal(gradeDebug(["15"], [{ text: " 15 " }]), true);
  assert.equal(gradeDebug(["a", "b"], [{ text: "a" }, { text: "b" }]), true);
  assert.equal(gradeDebug(["15"], [{ text: "10" }]), false);
  assert.equal(gradeDebug(["a", "b"], [{ text: "a" }]), false);
  assert.equal(gradeDebug(["x"], ["x"]), true); // plain string logs too
});

test("every challenge's solution is different from its broken code", () => {
  for (const c of challenges) {
    assert.notEqual(c.broken, c.solution, `${c.id} must actually be broken`);
  }
});
