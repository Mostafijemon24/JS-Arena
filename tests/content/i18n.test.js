import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_LOCALE,
  LOCALES,
  getLocale,
  setLocale,
  localeName,
  t,
  L,
  resolveContent,
} from "../../src/content/i18n/index.js";

test("Bangla is the default and only advertised locale", () => {
  assert.equal(DEFAULT_LOCALE, "bn");
  assert.deepEqual(LOCALES, ["bn"]);
  assert.equal(getLocale(), "bn");
});

test("setLocale clamps unknown locales to the default", () => {
  assert.equal(setLocale("en"), "bn"); // en not implemented yet, falls back
  assert.equal(setLocale("fr"), "bn");
  assert.equal(setLocale("bn"), "bn");
  assert.equal(getLocale(), "bn");
});

test("localeName gives the human label", () => {
  assert.equal(localeName("bn"), "বাংলা");
  assert.equal(localeName("en"), "English");
});

test("t() looks up known keys and substitutes params", () => {
  assert.equal(t("brand.name"), "JS ARENA");
  assert.equal(t("nav.home"), "হোম");
  assert.equal(t("streak.days", { n: 3 }), "3 দিনের স্ট্রিক");
  assert.equal(t("level.short", { n: 2 }), "লেভেল 2");
});

test("t() returns the key itself when the string is missing", () => {
  assert.equal(t("does.not.exist"), "does.not.exist");
});

test("L() resolves localized leaves and passes plain strings through", () => {
  assert.equal(L({ bn: "ভেরিয়েবল" }), "ভেরিয়েবল");
  assert.equal(L("let"), "let");
  assert.equal(L({ bn: "নাম", en: "name" }), "নাম");
  assert.equal(L(null), null);
});

test("resolveContent deep-resolves leaves but keeps code and structure", () => {
  const node = {
    title: { bn: "টেমপ্লেট" },
    code: "const x = 1;",
    estMinutes: 8,
    notes: [{ bn: "প্রথম" }, { bn: "দ্বিতীয়" }],
    steps: [{ line: "typeof 42", note: { bn: "সংখ্যা" }, vars: { r: "'number'" } }],
  };
  const out = resolveContent(node);
  assert.equal(out.title, "টেমপ্লেট");
  assert.equal(out.code, "const x = 1;"); // code is never translated
  assert.equal(out.estMinutes, 8);
  assert.deepEqual(out.notes, ["প্রথম", "দ্বিতীয়"]);
  assert.equal(out.steps[0].line, "typeof 42"); // line stays as JS
  assert.equal(out.steps[0].note, "সংখ্যা");
  assert.deepEqual(out.steps[0].vars, { r: "'number'" });
});
