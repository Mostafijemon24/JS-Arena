// Practice selection. Pure functions that pick which question ids a given
// practice mode should serve, from a pool of question metadata plus the
// learner's real context (unlocked skills, scores, weak skills, past wrong
// answers). Deterministic: no Math.random, so every mode is testable. The
// screen resolves the returned ids into localized questions.

import { buildSession } from "./quiz-session.js";

export const PRACTICE_MODES = ["quick", "weak", "review", "daily", "skill", "mixed"];

function poolFor(pool, skillIds) {
  const set = skillIds instanceof Set ? skillIds : new Set(skillIds || []);
  return (pool || []).filter((q) => q && set.has(q.skillId));
}

// A small deterministic rotation so "daily"/"quick" don't always start at the
// same question: offset by a day-derived (or caller-provided) seed.
function rotate(list, seed) {
  if (list.length === 0) return list;
  const n = ((Number(seed) || 0) % list.length + list.length) % list.length;
  return [...list.slice(n), ...list.slice(0, n)];
}

export function selectPractice(mode, ctx = {}) {
  const {
    pool = [],
    unlockedSkillIds = [],
    learnedSkillIds = [],
    weakSkillIds = [],
    wrongQuestionIds = [],
    skillScores = {},
    skillId = null,
    size = 5,
    seed = 0,
    difficultyMode = "adaptive",
  } = ctx;

  const unlocked = poolFor(pool, unlockedSkillIds);

  switch (mode) {
    case "quick":
      return buildSession(rotate(unlocked, seed), { size, skillScores, mode: difficultyMode });

    case "weak": {
      const weakPool = poolFor(pool, weakSkillIds);
      const source = weakPool.length > 0 ? weakPool : unlocked;
      return buildSession(source, { size, skillScores, mode: difficultyMode });
    }

    case "review": {
      const valid = new Set((pool || []).map((q) => q.id));
      const seen = new Set();
      const ids = [];
      for (const id of wrongQuestionIds || []) {
        if (valid.has(id) && !seen.has(id)) {
          seen.add(id);
          ids.push(id);
        }
      }
      return ids.slice(0, Math.max(size, 10));
    }

    case "daily":
      return buildSession(rotate(unlocked, seed), { size, skillScores, mode: difficultyMode });

    case "skill": {
      const skillPool = poolFor(pool, [skillId]);
      return buildSession(skillPool, { size: Math.max(size, skillPool.length), skillScores, mode: difficultyMode });
    }

    case "mixed": {
      const learnedPool = poolFor(pool, learnedSkillIds);
      const source = learnedPool.length > 0 ? learnedPool : unlocked;
      return buildSession(rotate(source, seed), { size: Math.max(size, 8), skillScores, mode: difficultyMode });
    }

    default:
      return [];
  }
}

// Whether a mode has anything real to serve, so the UI can show an honest
// disabled/empty state instead of a dead button.
export function practiceAvailable(mode, ctx = {}) {
  return selectPractice(mode, ctx).length > 0;
}
