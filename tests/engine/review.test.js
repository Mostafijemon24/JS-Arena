import assert from "node:assert/strict";
import test from "node:test";
import {
  REVIEW_INTERVALS_DAYS,
  intervalDays,
  scheduleReview,
  completeReview,
  dueReviews,
  dueReviewSkillIds,
} from "../../src/engine/review.js";

const DAY = 24 * 60 * 60 * 1000;
const NOW = 1_000_000_000_000;

test("intervalDays walks the ladder and caps at the end", () => {
  assert.equal(intervalDays(0), REVIEW_INTERVALS_DAYS[0]);
  assert.equal(intervalDays(2), REVIEW_INTERVALS_DAYS[2]);
  assert.equal(intervalDays(99), REVIEW_INTERVALS_DAYS[REVIEW_INTERVALS_DAYS.length - 1]);
});

test("scheduleReview adds a skill once with a future due date", () => {
  const reviews = scheduleReview([], "s1", NOW);
  assert.equal(reviews.length, 1);
  assert.equal(reviews[0].skillId, "s1");
  assert.equal(reviews[0].dueAt, NOW + intervalDays(0) * DAY);
  // Scheduling again is a no-op (never resets).
  assert.equal(scheduleReview(reviews, "s1", NOW + 999), reviews);
});

test("a passing review pushes the due date further out", () => {
  const scheduled = scheduleReview([], "s1", NOW);
  const after = completeReview(scheduled, "s1", { score: 1 }, NOW + DAY);
  assert.equal(after[0].count, 1);
  assert.equal(after[0].dueAt, NOW + DAY + intervalDays(1) * DAY);
});

test("a weak review keeps the skill coming back sooner", () => {
  const scheduled = completeReview(scheduleReview([], "s1", NOW), "s1", { score: 1 }, NOW);
  const weak = completeReview(scheduled, "s1", { score: 0.2 }, NOW + DAY);
  assert.ok(weak[0].count < scheduled[0].count + 1);
});

test("dueReviews surfaces only skills whose time has come", () => {
  const reviews = [
    { skillId: "due", dueAt: NOW - DAY },
    { skillId: "later", dueAt: NOW + DAY },
  ];
  assert.deepEqual(dueReviewSkillIds(reviews, NOW), ["due"]);
  assert.equal(dueReviews(reviews, NOW).length, 1);
});
