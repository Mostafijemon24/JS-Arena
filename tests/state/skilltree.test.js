import assert from "node:assert/strict";
import test from "node:test";
import { emptyState } from "../../src/state/persistence.js";
import { selectDashboard, selectSkill, selectSkillTree } from "../../src/state/selectors.js";

const now = new Date(2026, 9, 7, 9, 0, 0);

function newLearner() {
  const state = emptyState();
  state.profile = { displayName: "Ada Lovelace", dailyMinutes: 10 };
  return state;
}

test("a new learner sees only Variables available and the rest locked", () => {
  const tree = selectSkillTree(newLearner(), now);
  const flat = tree.groups.flatMap((group) => group.skills);
  const available = flat.filter((skill) => skill.status === "available");
  assert.deepEqual(available.map((skill) => skill.id), ["foundations.variables"]);
  assert.equal(tree.firstAvailableId, "foundations.variables");
  const locked = flat.filter((skill) => skill.status === "locked");
  assert.ok(locked.length > 20, "most skills start locked");
  assert.equal(flat.find((skill) => skill.status === "completed"), undefined);
  assert.equal(flat.find((skill) => skill.status === "mastered"), undefined);
});

test("completing a skill unlocks its dependent in the tree", () => {
  const state = newLearner();
  state.skills = { "foundations.variables": { skillId: "foundations.variables", state: "completed" } };
  const tree = selectSkillTree(state, now);
  const flat = tree.groups.flatMap((group) => group.skills);
  const variables = flat.find((skill) => skill.id === "foundations.variables");
  const dataTypes = flat.find((skill) => skill.id === "foundations.data-types");
  assert.equal(variables.status, "completed");
  assert.equal(dataTypes.status, "available");
  assert.equal(tree.firstAvailableId, "foundations.data-types");
});

test("a locked skill lists the titles it is waiting on", () => {
  const detail = selectSkill(newLearner(), "foundations.data-types", now);
  assert.equal(detail.status, "locked");
  // Prerequisite titles are localized (same as the main title and the tree's
  // "missing" list), not the raw English content fallback.
  assert.deepEqual(detail.prerequisites.map((p) => p.title), ["ভেরিয়েবল (Variables)"]);
  assert.equal(detail.prerequisites[0].status, "available");
});

test("selectSkill returns null for an unknown id", () => {
  assert.equal(selectSkill(newLearner(), "nope.nope", now), null);
});

test("related and prerequisite skill titles are localized (regression)", () => {
  const bengali = /[\u0980-\u09FF]/;
  const detail = selectSkill(newLearner(), "foundations.variables", now);
  for (const link of [...detail.prerequisites, ...detail.related]) {
    assert.ok(
      bengali.test(link.title),
      `linked skill title should be localized, got: ${link.title}`,
    );
  }
});

test("the dashboard points at the first real skill without faking progress", () => {
  const view = selectDashboard(newLearner(), now);
  assert.deepEqual(view.nextSkill, {
    id: "foundations.variables",
    title: "Variables",
    group: "foundations",
  });
  // A brand-new learner has no lesson in progress, so Continue points at the
  // first available skill's real lesson, to start fresh (not resume).
  assert.deepEqual(view.continueLesson, {
    lessonId: "lesson.variables",
    skillId: "foundations.variables",
    title: "ভেরিয়েবল: let ও const",
    stageId: null,
    resume: false,
  });
  assert.equal(view.snapshot.skillsPracticed, 0);
});
