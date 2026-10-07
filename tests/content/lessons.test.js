import assert from "node:assert/strict";
import test from "node:test";
import { lessons, lessonById, lessonsForSkill, presentStages, LESSON_STAGES } from "../../src/content/lessons/index.js";
import { skillById } from "../../src/content/skills/index.js";
import { questionById } from "../../src/content/questions/index.js";
import { L } from "../../src/content/i18n/index.js";

test("the five Foundations lessons exist with unique ids", () => {
  assert.equal(lessons.length, 5);
  const ids = lessons.map((lesson) => lesson.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("every lesson matches the schema and binds to a real skill", () => {
  for (const lesson of lessons) {
    assert.equal(typeof lesson.id, "string");
    assert.equal(typeof lesson.title.bn, "string");
    assert.ok(L(lesson.title).length > 0, `${lesson.id} has a localized title`);
    assert.equal(typeof lesson.objective.bn, "string");
    assert.ok(L(lesson.objective).length > 0, `${lesson.id} has a localized objective`);
    assert.ok(Number.isFinite(lesson.estMinutes) && lesson.estMinutes > 0);
    assert.ok(skillById(lesson.skillId), `${lesson.id} skill ${lesson.skillId} exists`);
    assert.ok(lesson.stages && typeof lesson.stages === "object");
  }
});

test("stages appear in canonical order with no unknown stage", () => {
  for (const lesson of lessons) {
    const present = presentStages(lesson);
    const indexes = present.map((id) => LESSON_STAGES.indexOf(id));
    for (const index of indexes) assert.ok(index >= 0, "stage is known");
    const sorted = [...indexes].sort((a, b) => a - b);
    assert.deepEqual(indexes, sorted, `${lesson.id} stages are ordered`);
  }
});

test("every quiz/practice/mastery question id resolves", () => {
  for (const lesson of lessons) {
    for (const stageId of ["practice", "quiz", "mastery"]) {
      const stage = lesson.stages[stageId];
      if (!stage) continue;
      assert.ok(Array.isArray(stage.questionIds) && stage.questionIds.length > 0, `${lesson.id}.${stageId} has questions`);
      for (const qid of stage.questionIds) {
        const question = questionById(qid);
        assert.ok(question, `${lesson.id}.${stageId} question ${qid} exists`);
        assert.equal(question.skillId, lesson.skillId, `${qid} belongs to ${lesson.skillId}`);
      }
    }
  }
});

test("mastery stages declare a pass score", () => {
  for (const lesson of lessons) {
    const mastery = lesson.stages.mastery;
    assert.ok(mastery, `${lesson.id} has a mastery stage`);
    assert.ok(mastery.passScore > 0 && mastery.passScore <= 1);
  }
});

test("lookups resolve by id and by skill", () => {
  assert.equal(lessonById("lesson.variables").skillId, "foundations.variables");
  assert.equal(lessonById("nope"), null);
  assert.equal(lessonsForSkill("foundations.variables").length, 1);
  assert.deepEqual(lessonsForSkill("nope"), []);
});
