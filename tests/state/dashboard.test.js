import assert from "node:assert/strict";
import test from "node:test";
import { emptyState } from "../../src/state/persistence.js";
import { selectDashboard, selectSnapshot } from "../../src/state/selectors.js";

const now = new Date(2026, 9, 7, 9, 0, 0);

test("a new learner's dashboard is all honest zeros", () => {
  const state = emptyState();
  state.profile = { displayName: "Ada Lovelace", dailyMinutes: 10 };
  const view = selectDashboard(state, now);
  assert.equal(view.name, "Ada Lovelace");
  assert.equal(view.level.level, 1);
  assert.equal(view.level.total, 0);
  assert.equal(view.streakLabel, "স্ট্রিক শুরু করুন");
  assert.deepEqual(view.weaknesses, []);
  // Continue points at the first available skill's real lesson, to start fresh.
  assert.deepEqual(view.continueLesson, {
    lessonId: "lesson.variables",
    skillId: "foundations.variables",
    title: "ভেরিয়েবল: let ও const",
    stageId: null,
    resume: false,
  });
  // A new learner (10 min/day) gets one honest daily goal at 0 progress — a
  // goal to pursue, not fake completion.
  assert.equal(view.mission.items.length, 1);
  assert.deepEqual(view.mission.items[0], {
    id: "daily-lesson",
    kind: "lesson",
    target: 1,
    progress: 0,
    xp: 0,
    done: false,
  });
  assert.equal(view.missionComplete, false);
  assert.deepEqual(view.snapshot, {
    xp: 0,
    questionsAnswered: 0,
    skillsPracticed: 0,
    lessonsCompleted: 0,
  });
});

test("the snapshot counts real stored activity", () => {
  const state = emptyState();
  state.xpEvents = [{ amount: 25 }, { amount: 15 }];
  state.attempts = [{ id: "1" }, { id: "2" }, { id: "3" }];
  state.skills = { "foundations.variables": { skillId: "foundations.variables", score: 50, correct: 2, wrong: 1 } };
  state.lessons = { "lesson.intro": { lessonId: "lesson.intro", masteryPassed: true } };
  const snapshot = selectSnapshot(state);
  assert.deepEqual(snapshot, {
    xp: 40,
    questionsAnswered: 3,
    skillsPracticed: 1,
    lessonsCompleted: 1,
  });
});

test("weak areas surface once a skill has enough attempts", () => {
  const state = emptyState();
  state.profile = { displayName: "Grace", dailyMinutes: 30 };
  state.skills = {
    "a": { skillId: "a", score: 30, correct: 1, wrong: 3 },
    "b": { skillId: "b", score: 70, correct: 4, wrong: 1 },
  };
  const view = selectDashboard(state, now);
  assert.deepEqual(view.weaknesses.map((item) => item.skillId), ["a", "b"]);
});
