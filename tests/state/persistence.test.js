import assert from "node:assert/strict";
import test from "node:test";
import { emptyState, load, migrate, save, STORAGE_KEY } from "../../src/state/persistence.js";

function memory() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
  };
}

test("load returns an empty document when nothing is stored", () => {
  const result = load(memory());
  assert.equal(result.ok, true);
  assert.equal(result.state.version, 1);
  assert.equal(result.state.profile, null);
  assert.deepEqual(result.state.attempts, []);
});

test("save and load round-trip a profile", () => {
  const storage = memory();
  const state = emptyState();
  state.profile = { id: "profile_1", displayName: "Ada" };
  state.settings.theme = "light";
  save(state, storage);
  const loaded = load(storage);
  assert.equal(loaded.ok, true);
  assert.equal(loaded.state.profile.displayName, "Ada");
  assert.equal(loaded.state.settings.theme, "light");
  assert.equal(loaded.state.version, 1);
});

test("migrate fills missing collections and keeps version 1", () => {
  const migrated = migrate({ profile: { displayName: "Ada" }, settings: { theme: "light" } });
  assert.equal(migrated.version, 1);
  assert.equal(migrated.profile.displayName, "Ada");
  assert.equal(migrated.settings.theme, "light");
  assert.equal(migrated.settings.difficultyMode, "adaptive");
  assert.deepEqual(migrated.xpEvents, []);
});

test("migrate drops an invalid theme instead of keeping it", () => {
  const migrated = migrate({ settings: { theme: "neon", sound: false } });
  assert.equal(migrated.settings.theme, "dark");
  assert.equal(migrated.settings.sound, false);
});

test("corrupt JSON loads as an empty document", () => {
  const storage = memory();
  storage.setItem(STORAGE_KEY, "{");
  const loaded = load(storage);
  assert.equal(loaded.ok, true);
  assert.equal(loaded.state.profile, null);
});

test("a newer save is left unread and unchanged", () => {
  const storage = memory();
  storage.setItem(STORAGE_KEY, JSON.stringify({ version: 2, profile: { displayName: "Future" } }));
  const loaded = load(storage);
  assert.equal(loaded.ok, false);
  assert.equal(loaded.error, "newer");
  assert.match(storage.getItem(STORAGE_KEY), /"version":2/);
});
