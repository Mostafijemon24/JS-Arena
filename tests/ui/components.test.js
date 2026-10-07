import assert from "node:assert/strict";
import test from "node:test";
import { badgeClass } from "../../src/ui/components/badge.js";
import { buttonClass, iconButton } from "../../src/ui/components/button.js";
import { meterScale } from "../../src/ui/components/meter.js";

test("meterScale clamps the fill between 0 and 100", () => {
  assert.equal(meterScale(0, 0, 400), 0);
  assert.equal(meterScale(200, 0, 400), 50);
  assert.equal(meterScale(500, 0, 400), 100);
  assert.equal(meterScale(1, 0, 1), 100);
});

test("buttonClass stays inside the known variants", () => {
  assert.equal(buttonClass({ variant: "danger", pill: true }), "btn btn-danger is-pill");
  assert.equal(buttonClass({ variant: "nope" }), "btn btn-primary");
});

test("badgeClass falls back to neutral", () => {
  assert.equal(badgeClass("good"), "badge is-good");
  assert.equal(badgeClass("rainbow"), "badge is-neutral");
});

test("an icon button without a name is rejected before it renders", () => {
  assert.throws(() => iconButton({}), /accessible name/);
});
