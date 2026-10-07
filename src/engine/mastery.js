// Skill score as an exponential moving average of recent correctness (0-100).
// Correct pulls toward 100, wrong toward 0, a hinted answer counts as a weaker
// signal. Speed never changes the score (it changes difficulty elsewhere).
const ALPHA = 0.4;
const NEUTRAL = 50;

export function nextScore(previous, { correct, hint = false } = {}) {
  const prev = Number.isFinite(previous) ? previous : NEUTRAL;
  let target;
  if (correct) target = hint ? 60 : 100;
  else target = hint ? 20 : 0;
  const value = prev + ALPHA * (target - prev);
  return Math.max(0, Math.min(100, Math.round(value)));
}

// Mastery result for a set of graded answers. passed when the fraction correct
// meets the lesson's passScore. An empty set never passes.
export function masteryResult(answers, passScore = 0.8) {
  const total = Array.isArray(answers) ? answers.length : 0;
  if (total === 0) return { total: 0, correct: 0, score: 0, passed: false };
  const correct = answers.filter((answer) => answer && answer.correct).length;
  const score = correct / total;
  return { total, correct, score, passed: score >= passScore };
}
