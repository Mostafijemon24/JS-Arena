// Builds a quiz session from a pool of question metadata. Pure and
// deterministic so it can be unit-tested: given the same pool and context it
// always returns the same ordered list of question ids. Adaptive difficulty is
// driven by the learner's existing per-skill score (0-100) — strong skills pull
// harder questions, weak skills pull easier/review questions — but the ordering
// is a simple, inspectable ranking, not an opaque model.

export const DIFFICULTY_ORDER = [
  "beginner",
  "easy",
  "intermediate",
  "advanced",
  "expert",
  "master",
];

export function difficultyRank(difficulty) {
  const index = DIFFICULTY_ORDER.indexOf(difficulty);
  return index === -1 ? 0 : index;
}

// Maps a 0-100 skill score to a target difficulty band index. A learner doing
// well is pushed up; a struggling learner is kept at easier bands.
export function scoreToBand(score) {
  const value = Number.isFinite(score) ? score : 50;
  if (value < 35) return 0; // beginner
  if (value < 55) return 1; // easy
  if (value < 75) return 2; // intermediate
  if (value < 90) return 3; // advanced
  return 4; // expert
}

// Resolves the target band for one question. In "adaptive" mode we use the
// skill score; a fixed difficulty name clamps every question to that band.
function targetBandFor(question, { mode, skillScores }) {
  if (mode && mode !== "adaptive") {
    const fixed = difficultyRank(mode);
    return fixed;
  }
  const score = skillScores ? skillScores[question.skillId] : undefined;
  return scoreToBand(score);
}

// Orders a pool by how closely each question matches its target band (closest
// first), breaking ties by id for determinism, then returns the first `size`
// ids re-sorted into an easy -> hard ramp for a pleasant run.
export function buildSession(pool, options = {}) {
  const { size = 5, skillScores = {}, mode = "adaptive" } = options;
  const items = (Array.isArray(pool) ? pool : []).filter(
    (q) => q && typeof q.id === "string",
  );
  if (items.length === 0) return [];

  const scored = items.map((q) => {
    const target = targetBandFor(q, { mode, skillScores });
    const distance = Math.abs(difficultyRank(q.difficulty) - target);
    return { id: q.id, rank: difficultyRank(q.difficulty), distance };
  });

  scored.sort((a, b) => a.distance - b.distance || a.id.localeCompare(b.id));
  const chosen = scored.slice(0, Math.max(1, size));
  chosen.sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id));
  return chosen.map((item) => item.id);
}

// Session summary from a set of graded answers (same shape the quiz runner
// reports). Pure, so screens never compute scoring inline.
export function summarize(answers) {
  const list = Array.isArray(answers) ? answers : [];
  const total = list.length;
  const correct = list.filter((a) => a && a.correct).length;
  return {
    total,
    correct,
    score: total === 0 ? 0 : correct / total,
    perfect: total > 0 && correct === total,
  };
}
