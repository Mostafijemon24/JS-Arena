import assert from "node:assert/strict";
import test from "node:test";
import { reduce } from "../../src/state/store.js";
import { emptyState, migrate } from "../../src/state/persistence.js";
import { saveDraft } from "../../src/state/actions.js";

test("saveDraft stores code under a key (save)", () => {
  const next = reduce(emptyState(), saveDraft("playground", "let x = 1;"));
  assert.equal(next.drafts.playground, "let x = 1;");
});

test("a saved draft rehydrates through migrate (reload)", () => {
  const saved = reduce(emptyState(), saveDraft("playground", "console.log(42);"));
  const serialized = JSON.parse(JSON.stringify(saved)); // simulate storage round-trip
  const hydrated = migrate(serialized);
  assert.equal(hydrated.drafts.playground, "console.log(42);");
});

test("saving the same code again is a no-op (same reference)", () => {
  const first = reduce(emptyState(), saveDraft("playground", "a"));
  const second = reduce(first, saveDraft("playground", "a"));
  assert.equal(second, first);
});

test("resetting is just saving the default code back (reset)", () => {
  let state = reduce(emptyState(), saveDraft("playground", "messy code"));
  state = reduce(state, saveDraft("playground", "// starter"));
  assert.equal(state.drafts.playground, "// starter");
});

test("multiple draft keys never overwrite each other", () => {
  let state = reduce(emptyState(), saveDraft("playground", "base"));
  state = reduce(state, saveDraft("project.counter", "counter code"));
  state = reduce(state, saveDraft("project.todo", "todo code"));
  assert.equal(state.drafts.playground, "base");
  assert.equal(state.drafts["project.counter"], "counter code");
  assert.equal(state.drafts["project.todo"], "todo code");
});

test("invalid draft payloads are ignored, never crash", () => {
  const base = reduce(emptyState(), saveDraft("playground", "ok"));
  assert.equal(reduce(base, saveDraft("", "code")), base, "empty key ignored");
  assert.equal(reduce(base, saveDraft("playground", 42)), base, "non-string code ignored");
  assert.equal(reduce(base, saveDraft(null, "code")), base, "null key ignored");
  assert.equal(reduce(base, saveDraft("playground", undefined)), base, "undefined code ignored");
});

test("malformed persisted draft data is sanitized on migrate", () => {
  const hydrated = migrate({
    version: 1,
    drafts: {
      good: "let a = 1;",
      bad: 123,
      alsoBad: { nested: true },
      "": "no key",
      arr: ["x"],
    },
  });
  assert.deepEqual(hydrated.drafts, { good: "let a = 1;" });
});

test("drafts default to an empty object for absent or non-object data", () => {
  assert.deepEqual(migrate({ version: 1 }).drafts, {});
  assert.deepEqual(migrate({ version: 1, drafts: "nope" }).drafts, {});
  assert.deepEqual(migrate({ version: 1, drafts: ["a"] }).drafts, {});
});
