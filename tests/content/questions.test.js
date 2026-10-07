import assert from "node:assert/strict";
import test from "node:test";
import { questions, questionById, questionsByIds } from "../../src/content/questions/index.js";
import { skillById } from "../../src/content/skills/index.js";

const TYPES = new Set([
  "multiple-choice",
  "multiple-select",
  "true-false",
  "predict-output",
  "code-completion",
  "fill-code",
  "short-answer",
  "find-bug",
]);

test("question ids are unique", () => {
  const ids = questions.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("every question matches the shared schema", () => {
  for (const q of questions) {
    assert.ok(TYPES.has(q.type), `${q.id} type ${q.type}`);
    assert.ok(skillById(q.skillId), `${q.id} skill exists`);
    assert.equal(typeof q.prompt.bn, "string", `${q.id} has a Bangla prompt`);
    assert.equal(typeof q.explanation.bn, "string", `${q.id} has a Bangla explanation`);
    const resolved = questionById(q.id);
    assert.equal(typeof resolved.prompt, "string", `${q.id} prompt resolves to a string`);
    assert.ok(resolved.prompt.length > 0, `${q.id} prompt is non-empty`);
    assert.ok(Number.isFinite(q.xp) && q.xp > 0, `${q.id} has xp`);
    assert.ok(q.answer !== undefined, `${q.id} has an answer`);
  }
});

test("choice questions have a valid answer index", () => {
  for (const q of questions) {
    if (q.type === "multiple-choice" || q.type === "predict-output") {
      assert.ok(Array.isArray(q.options) && q.options.length >= 2, `${q.id} has options`);
      assert.ok(q.answer >= 0 && q.answer < q.options.length, `${q.id} answer in range`);
    }
    if (q.type === "true-false") assert.equal(typeof q.answer, "boolean");
    if (q.type === "code-completion") assert.ok(Array.isArray(q.answer), `${q.id} answer is a list`);
  }
});

test("questionsByIds keeps order and drops unknowns", () => {
  const picked = questionsByIds(["q.variables.naming", "nope", "q.variables.const-reassign"]);
  assert.deepEqual(picked.map((q) => q.id), ["q.variables.naming", "q.variables.const-reassign"]);
  assert.equal(questionById("nope"), null);
});
