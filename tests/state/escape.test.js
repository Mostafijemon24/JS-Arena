import assert from "node:assert/strict";
import test from "node:test";
import { escapeHtml } from "../../src/utils/escape.js";

test("escapeHtml escapes the five HTML special characters", () => {
  assert.equal(escapeHtml(`<a href="x" class='y'>&`), "&lt;a href=&quot;x&quot; class=&#39;y&#39;&gt;&amp;");
});

test("escapeHtml turns null into an empty string", () => {
  assert.equal(escapeHtml(null), "");
  assert.equal(escapeHtml(undefined), "");
});
