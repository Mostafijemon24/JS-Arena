// Lightweight spaced review. Deterministic interval schedule (not a full
// SM-2 style algorithm): each successful review pushes the next due date
// further out along a fixed ladder; a weak result keeps it close. Reviews are
// stored as plain records so persistence and the progress selectors can read
// them directly.

const DAY = 24 * 60 * 60 * 1000;

// Days until the next review after N successful reviews (0-based). Caps at the
// last entry so very mature skills review roughly monthly.
export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 16, 30];

export function intervalDays(count) {
  const index = Math.max(0, Math.min(REVIEW_INTERVALS_DAYS.length - 1, Number(count) || 0));
  return REVIEW_INTERVALS_DAYS[index];
}

function toMs(now) {
  return now instanceof Date ? now.getTime() : Number(now) || Date.now();
}

// Schedules a brand-new review for a skill (or leaves an existing one as-is so
// we never reset progress). Returns the next reviews array.
export function scheduleReview(reviews, skillId, now = Date.now()) {
  if (!skillId) return reviews || [];
  const list = Array.isArray(reviews) ? reviews : [];
  if (list.some((r) => r && r.skillId === skillId)) return list;
  const nowMs = toMs(now);
  return [...list, {
    skillId,
    count: 0,
    lastReviewedAt: null,
    dueAt: nowMs + intervalDays(0) * DAY,
    score: null,
  }];
}

// Marks a review done: bumps the count and pushes the due date out along the
// ladder. A weak score (below passScore) holds the count so the skill comes
// back sooner.
export function completeReview(reviews, skillId, result = {}, now = Date.now()) {
  const list = Array.isArray(reviews) ? reviews : [];
  const nowMs = toMs(now);
  const { score = 1, passScore = 0.6 } = result;
  let found = false;
  const next = list.map((r) => {
    if (!r || r.skillId !== skillId) return r;
    found = true;
    const passed = score >= passScore;
    const count = passed ? (Number(r.count) || 0) + 1 : Math.max(0, (Number(r.count) || 0) - 1);
    return {
      ...r,
      count,
      lastReviewedAt: nowMs,
      dueAt: nowMs + intervalDays(count) * DAY,
      score,
    };
  });
  if (!found) {
    next.push({
      skillId,
      count: score >= passScore ? 1 : 0,
      lastReviewedAt: nowMs,
      dueAt: nowMs + intervalDays(score >= passScore ? 1 : 0) * DAY,
      score,
    });
  }
  return next;
}

// Reviews due now (sorted most-overdue first), each still active.
export function dueReviews(reviews, now = Date.now()) {
  const nowMs = toMs(now);
  return (Array.isArray(reviews) ? reviews : [])
    .filter((r) => r && r.skillId && Number(r.dueAt) <= nowMs)
    .sort((a, b) => Number(a.dueAt) - Number(b.dueAt));
}

export function dueReviewSkillIds(reviews, now = Date.now()) {
  return dueReviews(reviews, now).map((r) => r.skillId);
}
