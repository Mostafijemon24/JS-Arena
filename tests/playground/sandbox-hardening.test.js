import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// The sandbox runs in a Worker inside an opaque-origin iframe and cannot be
// exercised in node, so these regression tests pin the security-critical source
// invariants that the browser QA verified (escape battery + output flood).

const sandboxHtml = readFileSync(
  fileURLToPath(new URL("../../sandbox.html", import.meta.url)),
  "utf8",
);
const sandboxJs = readFileSync(
  fileURLToPath(new URL("../../src/playground/sandbox.js", import.meta.url)),
  "utf8",
);

test("iframe uses allow-scripts WITHOUT allow-same-origin", () => {
  assert.match(sandboxJs, /setAttribute\("sandbox",\s*"allow-scripts"\)/);
  // The sandbox attribute value itself must never include allow-same-origin
  // (the token may still appear in explanatory comments, so check the call).
  assert.ok(
    !/setAttribute\("sandbox",\s*"[^"]*allow-same-origin/.test(sandboxJs),
    "sandbox attribute must never grant allow-same-origin",
  );
});

test("dangerous globals are shadowed as undefined for learner code", () => {
  // Shadowed via new Function parameters so bare references resolve to undefined
  // even where self.X assignment silently fails (e.g. indexedDB read-only accessor).
  for (const name of ["indexedDB", "fetch", "XMLHttpRequest", "WebSocket", "importScripts", "EventSource"]) {
    assert.ok(sandboxHtml.includes(`'${name}'`), `missing shadow param for ${name}`);
  }
});

test("console output is capped to prevent flooding", () => {
  assert.match(sandboxHtml, /__LOG_CAP\s*=\s*\d+/);
  assert.ok(sandboxHtml.includes("__truncLabel"), "truncation label must be used");
});

test("runner only trusts messages from its own sandbox frame", () => {
  assert.ok(
    sandboxJs.includes("event.source !== frame.contentWindow"),
    "runner must reject postMessages from unexpected sources",
  );
});
