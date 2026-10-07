import assert from "node:assert/strict";
import test from "node:test";
import { createProfile, resetApp, updateSettings } from "../../src/state/actions.js";
import { emptyState } from "../../src/state/persistence.js";
import { createStore, reduce } from "../../src/state/store.js";

const profile = {
  displayName: " Ada ",
  selfLevel: "basics",
  goal: "frontend",
  dailyMinutes: 30,
  difficultyMode: "easy",
};

test("profile/create stores a trimmed profile and difficulty", () => {
  const next = reduce(emptyState(), createProfile(profile));
  assert.equal(next.profile.displayName, "Ada");
  assert.equal(next.profile.selfLevel, "basics");
  assert.equal(next.profile.goal, "frontend");
  assert.equal(next.profile.dailyMinutes, 30);
  assert.equal(next.profile.avatar, null);
  assert.equal(next.settings.difficultyMode, "easy");
  assert.equal(typeof next.profile.id, "string");
});

test("profile/create rejects a second profile and an invalid payload", () => {
  const created = reduce(emptyState(), createProfile(profile));
  assert.equal(reduce(created, createProfile({ ...profile, displayName: "Bea" })), created);
  const fresh = emptyState();
  assert.equal(reduce(fresh, createProfile({ ...profile, displayName: " " })), fresh);
});

test("settings/update merges a valid patch and ignores an invalid one", () => {
  const state = emptyState();
  const next = reduce(state, updateSettings({ theme: "light" }));
  assert.equal(next.settings.theme, "light");
  assert.equal(next.settings.difficultyMode, "adaptive");
  assert.equal(reduce(state, updateSettings({ theme: "neon" })), state);
});

test("app/reset returns a fresh document", () => {
  const created = reduce(emptyState(), createProfile(profile));
  const reset = reduce(created, resetApp());
  assert.equal(reset.profile, null);
  assert.equal(reset.settings.theme, "dark");
});

test("an unknown action throws once and then does nothing", () => {
  const state = emptyState();
  assert.throws(() => reduce(state, { type: "nope/missing" }), /Unknown action/);
  assert.equal(reduce(state, { type: "nope/missing" }), state);
});

test("the store notifies listeners only when state changes", () => {
  const store = createStore(emptyState());
  let calls = 0;
  store.subscribe(() => {
    calls += 1;
  });
  store.dispatch(updateSettings({ theme: "dark" }));
  store.dispatch(updateSettings({ theme: "light" }));
  assert.equal(calls, 1);
  assert.equal(store.getState().settings.theme, "light");
});
