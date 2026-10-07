import assert from "node:assert/strict";
import test from "node:test";
import { levelFor, totalXp } from "../../src/engine/xp.js";
import { streakFor } from "../../src/engine/streak.js";
import { emptyState } from "../../src/state/persistence.js";
import { selectLearner } from "../../src/state/selectors.js";

test("totalXp ignores empty, negative, and non-numeric events", () => {
  assert.equal(totalXp([{ amount: 10 }, { amount: -4 }, { amount: "nope" }, null]), 10);
});

test("levels follow the competency thresholds", () => {
  assert.equal(levelFor(0).name, "JavaScript Rookie");
  assert.equal(levelFor(399).level, 1);
  assert.equal(levelFor(400).name, "Code Explorer");
  assert.equal(levelFor(2000).name, "JavaScript Developer");
  assert.equal(levelFor(7000).name, "Advanced Developer");
  assert.equal(levelFor(7000).masterBlocked, true);
  assert.equal(levelFor(7000, { masterEligible: true }).name, "JavaScript Master");
  assert.equal(levelFor(7000, { masterEligible: true }).nextAt, null);
});

const today = new Date(2026, 9, 6, 15, 0, 0);

function at(day, kind) {
  return { at: new Date(2026, 9, day, 12).getTime(), kind };
}

test("streak counts consecutive qualifying days and keeps yesterday alive", () => {
  assert.equal(streakFor([], today), 0);
  assert.equal(streakFor([at(6, "quiz")], today), 1);
  assert.equal(streakFor([at(5, "lesson"), at(4, "debug")], today), 2);
  assert.equal(streakFor([at(4, "review")], today), 0);
  assert.equal(streakFor([at(6, "quiz"), at(4, "quiz")], today), 1);
  assert.equal(streakFor([at(6, "challenge")], today), 0);
});

test("a new profile reads as a rookie with an empty path", () => {
  const state = emptyState();
  state.profile = { displayName: "Ada Lovelace" };
  const view = selectLearner(state, new Date(2026, 9, 6, 21, 0, 0));
  assert.equal(view.greeting, "শুভ সন্ধ্যা");
  assert.equal(view.name, "Ada Lovelace");
  assert.equal(view.initials, "AL");
  assert.equal(view.level.level, 1);
  assert.equal(view.streakLabel, "স্ট্রিক শুরু করুন");
  assert.equal(view.mission, null);
  assert.deepEqual(view.weaknesses, []);
});
