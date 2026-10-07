import { localDayKey } from "../utils/date.js";

// How many mission items a day holds, from the learner's daily-time choice.
// null ("as much as it takes") gets the full set.
const COUNT_BY_MINUTES = { 10: 1, 30: 2, 60: 3 };

export function missionTarget(dailyMinutes) {
  if (dailyMinutes == null) return 3;
  return COUNT_BY_MINUTES[dailyMinutes] ?? 2;
}

// Deterministic daily mission for the local date. Items are drawn from the
// activities the learner can actually do today. With no activity content yet
// (lesson and quiz engines arrive in later phases) the mission is empty on
// purpose rather than invented. The shape stays stable so later phases only
// need to pass a real catalog.
export function missionFor(date, options = {}, catalog = {}) {
  const target = missionTarget(options.dailyMinutes ?? null);
  const activities = Array.isArray(catalog.activities) ? catalog.activities : [];
  const items = activities.slice(0, target).map((activity) => ({
    id: activity.id,
    kind: activity.kind,
    target: Math.max(1, Number(activity.target) || 1),
    progress: 0,
    xp: Math.max(0, Number(activity.xp) || 0),
    done: false,
  }));
  return { date: localDayKey(date), items };
}

// Advances the first open item that matches the completed activity's kind.
export function applyMissionProgress(mission, event) {
  if (!mission || !event) return mission;
  let advanced = false;
  const items = mission.items.map((item) => {
    if (advanced || item.done || item.kind !== event.kind) return item;
    advanced = true;
    const progress = Math.min(item.target, item.progress + 1);
    return { ...item, progress, done: progress >= item.target };
  });
  return advanced ? { ...mission, items } : mission;
}

export function missionComplete(mission) {
  return Boolean(mission) && mission.items.length > 0 && mission.items.every((item) => item.done);
}

// The daily activity catalog. Each item is a real, doable goal whose progress
// is counted from today's attempts by streak-kind. Ordered by priority; the
// learner's daily-time budget decides how many appear.
export const DAILY_ACTIVITIES = [
  { id: "daily-lesson", kind: "lesson", target: 1 },
  { id: "daily-questions", kind: "quiz", target: 5 },
  { id: "daily-debug", kind: "debug", target: 1 },
];

// Counts of today's attempts grouped by kind (lesson, quiz, debug, review).
export function todayCounts(attempts, date) {
  const key = localDayKey(date);
  const counts = {};
  for (const attempt of attempts || []) {
    if (!attempt || typeof attempt.at !== "number") continue;
    if (localDayKey(attempt.at) !== key) continue;
    const kind = attempt.kind || "quiz";
    counts[kind] = (counts[kind] || 0) + 1;
  }
  return counts;
}

// Deterministic daily mission with progress derived from real attempts. A new
// learner sees honest goals at 0 progress (a goal, not fake completion).
export function selectDailyMission(date, options = {}, attempts = []) {
  const target = missionTarget(options.dailyMinutes ?? null);
  const activities = DAILY_ACTIVITIES.slice(0, target);
  const counts = todayCounts(attempts, date);
  const items = activities.map((activity) => {
    const progress = Math.min(activity.target, counts[activity.kind] || 0);
    return {
      id: activity.id,
      kind: activity.kind,
      target: activity.target,
      progress,
      xp: 0,
      done: progress >= activity.target,
    };
  });
  return { date: localDayKey(date), items };
}
