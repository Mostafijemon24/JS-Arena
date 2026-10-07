import foundations from "./foundations.js";
import { resolveContent } from "../i18n/index.js";

// All Debug Lab challenges. Structure stays language-neutral (id, code,
// expected output); learner-facing prose is resolved to the current locale.
export const challenges = [...foundations];

const BY_ID = new Map(challenges.map((c) => [c.id, c]));

// Resolved copy (localized task/hints/explanation). Code and expected output
// are untouched real JavaScript.
export function challengeById(id) {
  const challenge = BY_ID.get(id);
  return challenge ? resolveContent(challenge) : null;
}

export function rawChallengeById(id) {
  return BY_ID.get(id) || null;
}

// Grades a run: does the sandbox console output match the challenge's expected
// lines exactly (after trimming)? Pure, so it can be unit-tested without a
// browser.
export function gradeDebug(expected, logs) {
  const want = (Array.isArray(expected) ? expected : []).map((line) => String(line).trim());
  const got = (Array.isArray(logs) ? logs : [])
    .map((log) => (typeof log === "string" ? log : log?.text ?? ""))
    .map((line) => String(line).trim());
  if (want.length !== got.length) return false;
  return want.every((line, index) => line === got[index]);
}
