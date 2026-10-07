// A skill is only "weak" once it has enough evidence. Fewer attempts means
// "not practiced", never weak, so a brand-new learner surfaces nothing here.
const MIN_ATTEMPTS = 3;

export function skillAttempts(record) {
  return (Number(record?.correct) || 0) + (Number(record?.wrong) || 0);
}

// Full ranking: eligible skills by ascending score, ties broken by id.
export function rankWeaknesses(records) {
  const list = Object.values(records || {}).filter(
    (record) => record && record.skillId && skillAttempts(record) >= MIN_ATTEMPTS,
  );
  return list
    .map((record) => ({
      skillId: record.skillId,
      score: Math.max(0, Math.min(100, Number(record.score) || 0)),
      attempts: skillAttempts(record),
    }))
    .sort((a, b) => a.score - b.score || a.skillId.localeCompare(b.skillId));
}

// Spec contract: weakestSkills(records, limit) -> skillId[]
export function weakestSkills(records, limit = 3) {
  return rankWeaknesses(records).slice(0, limit).map((item) => item.skillId);
}
