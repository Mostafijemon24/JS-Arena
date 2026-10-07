import assert from "node:assert/strict";
import test from "node:test";
import { skillGroups, skills, skillById } from "../../src/content/skills/index.js";
import { lessonById } from "../../src/content/lessons/index.js";

const DIFFICULTIES = new Set(["beginner", "easy", "intermediate", "advanced", "expert"]);

test("every group has a title and at least one skill", () => {
  assert.ok(skillGroups.length >= 8);
  for (const group of skillGroups) {
    assert.ok(group.id && group.title, "group needs id and title");
    assert.ok(group.skills.length > 0, `${group.id} has skills`);
  }
});

test("skill ids are unique", () => {
  const ids = skills.map((skill) => skill.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("order is unique and strictly ascending", () => {
  const orders = skills.map((skill) => skill.order);
  for (let i = 1; i < orders.length; i += 1) {
    assert.ok(orders[i] > orders[i - 1], "order ascends");
  }
  assert.equal(new Set(orders).size, orders.length);
});

test("every skill matches the schema", () => {
  for (const skill of skills) {
    assert.equal(typeof skill.title, "string");
    assert.equal(typeof skill.summary, "string");
    assert.ok(DIFFICULTIES.has(skill.difficulty), `${skill.id} difficulty`);
    assert.ok(Number.isFinite(skill.estMinutes) && skill.estMinutes > 0);
    assert.ok(Array.isArray(skill.prerequisites));
    assert.ok(Array.isArray(skill.related));
    assert.ok(Array.isArray(skill.tags));
  }
});

test("prerequisites and related ids all resolve and never point forward", () => {
  for (const skill of skills) {
    for (const prereq of skill.prerequisites) {
      const target = skillById(prereq);
      assert.ok(target, `${skill.id} prerequisite ${prereq} exists`);
      assert.ok(target.order < skill.order, `${prereq} comes before ${skill.id}`);
    }
    for (const related of skill.related) {
      assert.ok(skillById(related), `${skill.id} related ${related} exists`);
    }
  }
});

test("exactly one skill has no prerequisites and it is first", () => {
  const roots = skills.filter((skill) => skill.prerequisites.length === 0);
  assert.deepEqual(roots.map((skill) => skill.id), ["foundations.variables"]);
  assert.equal(skills[0].id, "foundations.variables");
});

test("every referenced lesson id resolves to a real lesson", () => {
  for (const skill of skills) {
    for (const lessonId of skill.lessonIds) {
      const lesson = lessonById(lessonId);
      assert.ok(lesson, `${skill.id} lesson ${lessonId} exists`);
      assert.equal(lesson.skillId, skill.id, `${lessonId} points back to ${skill.id}`);
    }
  }
});

test("the five Foundations skills now have real lessons", () => {
  const authored = [
    "foundations.variables",
    "foundations.data-types",
    "foundations.operators",
    "foundations.type-conversion",
    "foundations.template-literals",
  ];
  for (const id of authored) {
    assert.ok(skillById(id).lessonIds.length > 0, `${id} has a lesson`);
  }
});

test("skills without authored lessons keep empty references", () => {
  const authored = new Set([
    "foundations.variables",
    "foundations.data-types",
    "foundations.operators",
    "foundations.type-conversion",
    "foundations.template-literals",
  ]);
  for (const skill of skills) {
    if (!authored.has(skill.id)) {
      assert.deepEqual(skill.lessonIds, [], `${skill.id} has no fake lesson`);
    }
    assert.deepEqual(skill.practiceIds, [], `${skill.id} has no fake practice`);
  }
});
