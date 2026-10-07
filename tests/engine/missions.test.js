import assert from "node:assert/strict";
import test from "node:test";
import {
  applyMissionProgress,
  missionComplete,
  missionFor,
  missionTarget,
} from "../../src/engine/missions.js";

const day = new Date(2026, 9, 7, 9, 0, 0);

test("missionTarget scales with the daily-time choice", () => {
  assert.equal(missionTarget(10), 1);
  assert.equal(missionTarget(30), 2);
  assert.equal(missionTarget(60), 3);
  assert.equal(missionTarget(null), 3);
  assert.equal(missionTarget(45), 2);
});

test("missionFor is empty when no activities are available", () => {
  const mission = missionFor(day, { dailyMinutes: 30 }, { activities: [] });
  assert.equal(mission.date, "2026-10-07");
  assert.deepEqual(mission.items, []);
});

test("missionFor draws up to the daily target and is deterministic", () => {
  const catalog = {
    activities: [
      { id: "a", kind: "lesson", xp: 10, target: 1 },
      { id: "b", kind: "quiz", xp: 20, target: 2 },
      { id: "c", kind: "debug", xp: 15, target: 1 },
    ],
  };
  const mission = missionFor(day, { dailyMinutes: 30 }, catalog);
  assert.equal(mission.items.length, 2);
  assert.deepEqual(mission.items.map((item) => item.id), ["a", "b"]);
  assert.equal(mission.items[0].progress, 0);
  assert.equal(mission.items[0].done, false);
  const again = missionFor(day, { dailyMinutes: 30 }, catalog);
  assert.deepEqual(again, mission);
});

test("applyMissionProgress advances only the first matching open item", () => {
  const catalog = {
    activities: [
      { id: "a", kind: "quiz", xp: 20, target: 2 },
      { id: "b", kind: "quiz", xp: 20, target: 1 },
    ],
  };
  let mission = missionFor(day, { dailyMinutes: 30 }, catalog);
  mission = applyMissionProgress(mission, { kind: "quiz" });
  assert.equal(mission.items[0].progress, 1);
  assert.equal(mission.items[0].done, false);
  assert.equal(mission.items[1].progress, 0);
  mission = applyMissionProgress(mission, { kind: "quiz" });
  assert.equal(mission.items[0].done, true);
  mission = applyMissionProgress(mission, { kind: "quiz" });
  assert.equal(mission.items[1].done, true);
  assert.equal(missionComplete(mission), true);
});

test("missionComplete is false for an empty mission", () => {
  assert.equal(missionComplete({ date: "2026-10-07", items: [] }), false);
});
