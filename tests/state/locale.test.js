import assert from "node:assert/strict";
import test from "node:test";
import { emptyState, migrate } from "../../src/state/persistence.js";
import { pickSettings } from "../../src/state/actions.js";

test("a fresh state defaults to the Bangla locale", () => {
  assert.equal(emptyState().settings.locale, "bn");
});

test("pickSettings accepts a known locale and rejects unknown ones", () => {
  assert.deepEqual(pickSettings({ locale: "bn" }), { locale: "bn" });
  // en is not implemented yet, so it is not a valid stored locale.
  assert.deepEqual(pickSettings({ locale: "en" }), {});
  assert.deepEqual(pickSettings({ locale: "zz" }), {});
});

test("migrate preserves a stored Bangla locale", () => {
  const migrated = migrate({ version: 1, settings: { locale: "bn" } });
  assert.equal(migrated.settings.locale, "bn");
});

test("migrate falls back to Bangla when locale is invalid or missing", () => {
  assert.equal(migrate({ version: 1, settings: {} }).settings.locale, "bn");
  assert.equal(migrate({ version: 1, settings: { locale: "xx" } }).settings.locale, "bn");
  assert.equal(migrate({ version: 1 }).settings.locale, "bn");
});
