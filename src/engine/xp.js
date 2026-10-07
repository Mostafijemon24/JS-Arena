import { XP_RULES } from "../content/xp-config.js";

// Maps an event to the XP it earns, or null when nothing is awarded. Reward
// values come from the central config, never from screens.
export function awardXp(event, now = Date.now()) {
  if (!event || !event.reason) return null;
  let amount = 0;
  switch (event.reason) {
    case "lesson-stage":
      amount = XP_RULES.lessonStage;
      break;
    case "lesson-mastery":
      amount = XP_RULES.lessonMastery;
      break;
    case "quiz-correct":
      amount = Number(event.xp) > 0 ? Number(event.xp) : XP_RULES.quizCorrect;
      break;
    case "review-on-time":
      amount = XP_RULES.reviewOnTime;
      break;
    default:
      amount = Number(event.amount) || 0;
  }
  if (amount <= 0) return null;
  return { at: now, amount, reason: event.reason, skillId: event.skillId ?? null };
}

export const LEVELS = [
  { level: 1, name: "JavaScript Rookie", xp: 0 },
  { level: 2, name: "Code Explorer", xp: 400 },
  { level: 3, name: "JS Builder", xp: 1000 },
  { level: 4, name: "JavaScript Developer", xp: 2000 },
  { level: 5, name: "Advanced Developer", xp: 4000 },
  { level: 6, name: "JavaScript Master", xp: 7000 },
];

export function totalXp(events) {
  if (!Array.isArray(events)) return 0;
  return events.reduce((sum, event) => {
    const amount = Number(event?.amount);
    if (!Number.isFinite(amount) || amount <= 0) return sum;
    return sum + amount;
  }, 0);
}

// Master stays locked until skill evidence exists, even after the XP threshold.
export function levelFor(total, masteryEvidence = {}) {
  const xp = Math.max(0, Number(total) || 0);
  let index = 0;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (xp >= LEVELS[i].xp) index = i;
  }
  if (LEVELS[index].level === 6 && !masteryEvidence.masterEligible) {
    const advanced = LEVELS[4];
    return {
      level: advanced.level,
      name: advanced.name,
      total: xp,
      floorXp: advanced.xp,
      nextAt: LEVELS[5].xp,
      masterBlocked: true,
    };
  }
  const current = LEVELS[index];
  const next = LEVELS[index + 1] ?? null;
  return {
    level: current.level,
    name: current.name,
    total: xp,
    floorXp: current.xp,
    nextAt: next ? next.xp : null,
    masterBlocked: false,
  };
}
