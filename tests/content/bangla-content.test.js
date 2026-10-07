import assert from "node:assert/strict";
import test from "node:test";
import { lessons } from "../../src/content/lessons/index.js";
import { questions, questionById } from "../../src/content/questions/index.js";
import { skillTitle, skillSummary } from "../../src/content/skills/index.js";
import { L, resolveContent } from "../../src/content/i18n/index.js";

// Bengali (Bangla) code points live in U+0980..U+09FF.
const BANGLA = /[\u0980-\u09FF]/;

test("all five Foundation lessons are authored in Bangla", () => {
  assert.equal(lessons.length, 5);
  for (const lesson of lessons) {
    assert.ok(BANGLA.test(L(lesson.title)), `${lesson.id} title is Bangla`);
    assert.ok(BANGLA.test(L(lesson.objective)), `${lesson.id} objective is Bangla`);

    const learn = resolveContent(lesson.stages.learn);
    const text = learn.blocks.find((b) => b.type === "text");
    assert.ok(text && BANGLA.test(text.body), `${lesson.id} learn prose is Bangla`);

    const review = resolveContent(lesson.stages.review);
    assert.ok(BANGLA.test(review.summary), `${lesson.id} review summary is Bangla`);
    // Rules may list code literals (e.g. falsy values), but the set as a whole
    // must be authored in Bangla.
    assert.ok(review.rules.some((r) => BANGLA.test(r)), `${lesson.id} review rules are Bangla`);
  }
});

test("lesson code and visualize lines stay as real JavaScript", () => {
  const variables = lessons.find((l) => l.id === "lesson.variables");
  const example = resolveContent(variables.stages.example);
  assert.ok(example.code.includes("let score"), "example code is untouched JS");
  assert.ok(!BANGLA.test(example.code), "code has no Bangla injected");
  const visualize = resolveContent(variables.stages.visualize);
  for (const step of visualize.steps) {
    assert.ok(!BANGLA.test(step.line), "visualize line is JS");
    assert.ok(BANGLA.test(step.note), "visualize note is Bangla");
  }
});

test("every question resolves to Bangla prompts and explanations", () => {
  for (const q of questions) {
    const resolved = questionById(q.id);
    assert.ok(BANGLA.test(resolved.prompt), `${q.id} prompt is Bangla`);
    assert.ok(BANGLA.test(resolved.explanation), `${q.id} explanation is Bangla`);
  }
});

test("Foundation skills expose Bangla titles and summaries", () => {
  for (const id of [
    "foundations.variables",
    "foundations.data-types",
    "foundations.operators",
    "foundations.type-conversion",
    "foundations.template-literals",
  ]) {
    assert.ok(BANGLA.test(skillTitle(id)), `${id} title is Bangla`);
    assert.ok(BANGLA.test(skillSummary(id)), `${id} summary is Bangla`);
  }
});
