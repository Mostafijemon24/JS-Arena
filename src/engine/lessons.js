import { presentStages } from "../content/lessons/index.js";

// Pure lesson-progress logic. Records are plain, JSON-serializable objects that
// live in state.lessons keyed by lessonId. Nothing here touches the DOM or the
// store; the reducer applies these results.

export function emptyLessonRecord(lesson, now) {
  const stages = presentStages(lesson);
  return {
    lessonId: lesson.id,
    skillId: lesson.skillId,
    stage: stages[0] || "learn",
    completedStages: [],
    attempts: 0,
    correct: 0,
    wrong: 0,
    startedAt: now,
    completedAt: null,
    lastActivityAt: now,
    masteryPassed: false,
  };
}

export function nextStageId(lesson, stageId) {
  const stages = presentStages(lesson);
  const index = stages.indexOf(stageId);
  if (index === -1 || index + 1 >= stages.length) return null;
  return stages[index + 1];
}

export function previousStageId(lesson, stageId) {
  const stages = presentStages(lesson);
  const index = stages.indexOf(stageId);
  if (index <= 0) return null;
  return stages[index - 1];
}

// Marks a stage complete and advances the current pointer to the next stage.
// Idempotent: completing the same stage twice does not duplicate it.
export function markStageComplete(record, lesson, stageId, now) {
  const completedStages = record.completedStages.includes(stageId)
    ? record.completedStages
    : [...record.completedStages, stageId];
  const next = nextStageId(lesson, stageId) || stageId;
  return {
    ...record,
    completedStages,
    stage: next,
    lastActivityAt: now,
  };
}

export function recordAnswer(record, { correct }, now) {
  return {
    ...record,
    attempts: record.attempts + 1,
    correct: record.correct + (correct ? 1 : 0),
    wrong: record.wrong + (correct ? 0 : 1),
    lastActivityAt: now,
  };
}

export function completeMastery(record, lesson, { passed }, now) {
  const stageId = "mastery";
  const completedStages = passed && !record.completedStages.includes(stageId)
    ? [...record.completedStages, stageId]
    : record.completedStages;
  return {
    ...record,
    completedStages,
    masteryPassed: record.masteryPassed || passed,
    completedAt: passed ? now : record.completedAt,
    lastActivityAt: now,
  };
}

export function isLessonComplete(record) {
  return Boolean(record && record.masteryPassed);
}
