// The six skill states from the spec (FR-6). Exactly one applies to a skill.
export const SKILL_STATE = {
  LOCKED: "locked",
  AVAILABLE: "available",
  IN_PROGRESS: "in-progress",
  COMPLETED: "completed",
  MASTERED: "mastered",
  NEEDS_REVIEW: "needs-review",
};

const DONE = new Set([SKILL_STATE.COMPLETED, SKILL_STATE.MASTERED]);

// Derives one skill's state from progress sets plus its prerequisites.
// `progress` carries which skills are completed/mastered/in progress and which
// have a review due. A skill with no record and satisfied prerequisites is
// available; otherwise it is locked. Nothing here invents progress.
export function skillState(skill, progress = {}) {
  const completed = progress.completed || new Set();
  const mastered = progress.mastered || new Set();
  const inProgress = progress.inProgress || new Set();
  const needsReview = progress.needsReview || new Set();

  if (mastered.has(skill.id)) {
    return needsReview.has(skill.id) ? SKILL_STATE.NEEDS_REVIEW : SKILL_STATE.MASTERED;
  }
  if (completed.has(skill.id)) {
    return needsReview.has(skill.id) ? SKILL_STATE.NEEDS_REVIEW : SKILL_STATE.COMPLETED;
  }
  if (inProgress.has(skill.id)) return SKILL_STATE.IN_PROGRESS;

  const locked = (skill.prerequisites || []).some(
    (id) => !(completed.has(id) || mastered.has(id)),
  );
  return locked ? SKILL_STATE.LOCKED : SKILL_STATE.AVAILABLE;
}

export function isUnlocked(state) {
  return state !== SKILL_STATE.LOCKED;
}

export function isDone(state) {
  return DONE.has(state);
}

// First skill (in curriculum order) a learner can actually start now.
export function firstAvailableSkill(orderedSkills, progress) {
  for (const skill of orderedSkills) {
    if (skillState(skill, progress) === SKILL_STATE.AVAILABLE) return skill;
  }
  return null;
}

// Unmet prerequisites for a locked skill, so the UI can explain the lock
// instead of just graying it out.
export function missingPrerequisites(skill, progress = {}) {
  const completed = progress.completed || new Set();
  const mastered = progress.mastered || new Set();
  return (skill.prerequisites || []).filter(
    (id) => !(completed.has(id) || mastered.has(id)),
  );
}
