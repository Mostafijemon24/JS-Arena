import assert from "node:assert/strict";
import test from "node:test";
import { skills, skillById, skillGroups } from "../../src/content/skills/index.js";
import { lessons, lessonById, presentStages } from "../../src/content/lessons/index.js";
import { questions, rawQuestionById } from "../../src/content/questions/index.js";
import { challenges } from "../../src/content/debug/index.js";
import { predicts } from "../../src/content/predict/index.js";
import { interviewQuestions } from "../../src/content/interview/index.js";
import { projects } from "../../src/content/projects/index.js";

function assertUniqueIds(items, label) {
  const ids = items.map((i) => i.id);
  const dupes = ids.filter((id, idx) => ids.indexOf(id) !== idx);
  assert.deepEqual(dupes, [], `${label} has duplicate ids: ${dupes.join(", ")}`);
}

test("ids are unique within every content collection", () => {
  assertUniqueIds(skills, "skills");
  assertUniqueIds(lessons, "lessons");
  assertUniqueIds(questions, "questions");
  assertUniqueIds(challenges, "debug challenges");
  assertUniqueIds(predicts, "predict items");
  assertUniqueIds(interviewQuestions, "interview questions");
  assertUniqueIds(projects, "projects");
});

test("every skill belongs to a real group and its prerequisites/related resolve", () => {
  const groupIds = new Set(skillGroups.map((g) => g.id));
  for (const skill of skills) {
    assert.ok(groupIds.has(skill.group), `${skill.id} -> group ${skill.group}`);
    for (const pre of skill.prerequisites) {
      assert.ok(skillById(pre), `${skill.id} prerequisite ${pre} resolves`);
    }
    for (const rel of skill.related) {
      assert.ok(skillById(rel), `${skill.id} related ${rel} resolves`);
    }
  }
});

test("every skill.lessonIds entry resolves to a real lesson for that skill", () => {
  for (const skill of skills) {
    for (const lessonId of skill.lessonIds) {
      const lesson = lessonById(lessonId);
      assert.ok(lesson, `${skill.id} lessonId ${lessonId} resolves`);
      assert.equal(lesson.skillId, skill.id, `${lessonId} belongs to ${skill.id}`);
    }
  }
});

test("every lesson binds to a real skill and all its stage questions resolve", () => {
  for (const lesson of lessons) {
    assert.ok(skillById(lesson.skillId), `${lesson.id} -> skill ${lesson.skillId}`);
    for (const stageId of presentStages(lesson)) {
      const stage = lesson.stages[stageId];
      for (const qid of stage.questionIds || []) {
        assert.ok(rawQuestionById(qid), `${lesson.id}/${stageId} question ${qid} resolves`);
      }
    }
  }
});

test("every question binds to a real skill", () => {
  for (const q of questions) {
    assert.ok(skillById(q.skillId), `question ${q.id} -> skill ${q.skillId}`);
  }
});

test("every debug / predict / interview / project reference binds to a real skill", () => {
  for (const c of challenges) assert.ok(skillById(c.skillId), `debug ${c.id} -> ${c.skillId}`);
  for (const p of predicts) assert.ok(skillById(p.skillId), `predict ${p.id} -> ${p.skillId}`);
  for (const q of interviewQuestions) assert.ok(skillById(q.skillId), `interview ${q.id} -> ${q.skillId}`);
  for (const project of projects) {
    for (const sid of project.skillIds || []) {
      assert.ok(skillById(sid), `project ${project.id} -> ${sid}`);
    }
  }
});

test("the curriculum is reachable: a first skill has no prerequisites", () => {
  const roots = skills.filter((s) => s.prerequisites.length === 0);
  assert.ok(roots.length >= 1, "at least one root skill exists");
});

test("no prerequisite cycle leaves a skill permanently unreachable", () => {
  // A skill is reachable if all its prerequisites are reachable (roots are
  // reachable by definition). Iterate to a fixed point; every skill must end
  // up reachable, which also rules out dangling or cyclic prerequisites.
  const reachable = new Set(skills.filter((s) => s.prerequisites.length === 0).map((s) => s.id));
  let changed = true;
  while (changed) {
    changed = false;
    for (const skill of skills) {
      if (reachable.has(skill.id)) continue;
      if (skill.prerequisites.every((p) => reachable.has(p))) {
        reachable.add(skill.id);
        changed = true;
      }
    }
  }
  const unreachable = skills.filter((s) => !reachable.has(s.id)).map((s) => s.id);
  assert.deepEqual(unreachable, [], `unreachable skills: ${unreachable.join(", ")}`);
});
