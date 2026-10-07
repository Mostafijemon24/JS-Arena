import assert from "node:assert/strict";
import test from "node:test";
import { predicts, predictById, gradePredict } from "../../src/content/predict/index.js";
import { skillById } from "../../src/content/skills/index.js";

const BANGLA = /[\u0980-\u09FF]/;

test("predict items have unique ids, real skills, code and expected output", () => {
  const ids = predicts.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const p of predicts) {
    assert.ok(skillById(p.skillId), `${p.id} skill exists`);
    assert.equal(typeof p.code, "string");
    assert.ok(p.code.includes("console.log"), `${p.id} prints something`);
    assert.equal(typeof p.expected, "string");
  }
});

test("predictById resolves Bangla explanation but keeps code English", () => {
  const p = predictById("predict.operators.precedence");
  assert.ok(BANGLA.test(p.explanation));
  assert.ok(!BANGLA.test(p.code));
  assert.equal(p.expected, "14");
});

test("gradePredict is whitespace-lenient but value-exact", () => {
  assert.equal(gradePredict("15", "15"), true);
  assert.equal(gradePredict("15", " 15 "), true);
  assert.equal(gradePredict("Hi, Ada!", "Hi, Ada!"), true);
  assert.equal(gradePredict("15", "16"), false);
  assert.equal(gradePredict("object", "Object"), false);
});
