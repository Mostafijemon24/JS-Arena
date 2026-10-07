import assert from "node:assert/strict";
import test from "node:test";
import { selectDailyMission, todayCounts, DAILY_ACTIVITIES } from "../../src/engine/missions.js";

const DATE = new Date(2026, 9, 7, 9, 0, 0);

test("a new learner's daily mission is honest goals at zero progress", () => {
  const mission = selectDailyMission(DATE, { dailyMinutes: 60 }, []);
  assert.equal(mission.items.length, 3);
  assert.ok(mission.items.every((item) => item.progress === 0 && item.done === false));
  assert.deepEqual(mission.items.map((i) => i.kind), DAILY_ACTIVITIES.map((a) => a.kind));
});

test("daily budget decides how many goals appear", () => {
  assert.equal(selectDailyMission(DATE, { dailyMinutes: 10 }, []).items.length, 1);
  assert.equal(selectDailyMission(DATE, { dailyMinutes: 30 }, []).items.length, 2);
});

test("today's attempts advance mission progress by kind", () => {
  const attempts = [
    { kind: "quiz", at: DATE.getTime() },
    { kind: "quiz", at: DATE.getTime() },
    { kind: "lesson", at: DATE.getTime() },
    { kind: "quiz", at: new Date(2020, 0, 1).getTime() }, // a different day: ignored
  ];
  const counts = todayCounts(attempts, DATE);
  assert.equal(counts.quiz, 2);
  assert.equal(counts.lesson, 1);
  const mission = selectDailyMission(DATE, { dailyMinutes: 60 }, attempts);
  const lesson = mission.items.find((i) => i.kind === "lesson");
  assert.equal(lesson.progress, 1);
  assert.equal(lesson.done, true);
});
