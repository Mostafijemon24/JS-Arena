import { addLocalDays, localDayKey, startOfLocalDay } from "../utils/date.js";

const QUALIFYING_KINDS = new Set(["lesson", "quiz", "debug", "review"]);

// Today with no activity still continues a streak that includes yesterday.
export function streakFor(events, today = new Date()) {
  const days = new Set();
  for (const event of events || []) {
    if (!event || !QUALIFYING_KINDS.has(event.kind) || typeof event.at !== "number") continue;
    days.add(localDayKey(event.at));
  }
  if (days.size === 0) return 0;

  const todayKey = localDayKey(today);
  let cursor = null;
  if (days.has(todayKey)) cursor = startOfLocalDay(today);
  else if (days.has(localDayKey(addLocalDays(today, -1)))) cursor = addLocalDays(today, -1);
  else return 0;

  let count = 0;
  while (days.has(localDayKey(cursor))) {
    count += 1;
    cursor = addLocalDays(cursor, -1);
  }
  return count;
}
