import assert from "node:assert/strict";
import test from "node:test";
import { guardPath, matchRoute, parseHash } from "../../src/app/routes.js";
import { resolveTheme } from "../../src/app/theme.js";

test("parseHash normalizes empty, query, and trailing slash", () => {
  assert.equal(parseHash(""), "/");
  assert.equal(parseHash("#"), "/");
  assert.equal(parseHash("#/learn"), "/learn");
  assert.equal(parseHash("#/learn/"), "/learn");
  assert.equal(parseHash("#/onboarding?x=1"), "/onboarding");
});

test("guardPath sends a new learner to onboarding and keeps a profile out of it", () => {
  assert.equal(guardPath("/learn", false), "/onboarding");
  assert.equal(guardPath("/onboarding", false), "/onboarding");
  assert.equal(guardPath("/onboarding", true), "/");
  assert.equal(guardPath("/learn", true), "/learn");
  assert.equal(guardPath("/missing", true), "/missing");
});

test("matchRoute finds primary screens and misses unknown paths", () => {
  assert.equal(matchRoute("/").id, "dashboard");
  assert.equal(matchRoute("/practice").id, "practice");
  assert.equal(matchRoute("/missing"), null);
});

test("resolveTheme prefers an explicit choice over the system", () => {
  assert.equal(resolveTheme("light", false), "light");
  assert.equal(resolveTheme("dark", true), "dark");
  assert.equal(resolveTheme("system", true), "light");
  assert.equal(resolveTheme("system", false), "dark");
  assert.equal(resolveTheme("nope", true), "dark");
});
