import assert from "node:assert/strict";
import test from "node:test";
import { projects, projectById } from "../../src/content/projects/index.js";
import { skillById } from "../../src/content/skills/index.js";

const BANGLA = /[\u0980-\u09FF]/;

test("projects have unique ids, milestones, and link to real skills", () => {
  const ids = projects.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(projects.length >= 6);
  for (const p of projects) {
    assert.ok(Array.isArray(p.milestones) && p.milestones.length > 0, `${p.id} has milestones`);
    const msIds = p.milestones.map((m) => m.id);
    assert.equal(new Set(msIds).size, msIds.length, `${p.id} milestone ids unique`);
    for (const skillId of p.skillIds || []) {
      assert.ok(skillById(skillId), `${p.id} references real skill ${skillId}`);
    }
  }
});

test("projectById resolves Bangla prose and keeps starter code English", () => {
  const p = projectById("project.counter");
  assert.ok(BANGLA.test(p.title));
  assert.ok(BANGLA.test(p.goal));
  assert.ok(p.requirements.every((r) => BANGLA.test(r)));
  // Starter is real JavaScript (Bangla guidance comments are allowed).
  assert.ok(/\b(let|const|function|return)\b/.test(p.starter), "starter is runnable JS");
});
