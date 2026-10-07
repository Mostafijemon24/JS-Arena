import foundations from "./foundations.js";

// Fixed stage order for every lesson. A lesson may omit a stage (for example
// visualize) and the player simply skips it.
export const LESSON_STAGES = [
  "learn",
  "example",
  "visualize",
  "practice",
  "quiz",
  "review",
  "mastery",
];

export const lessons = [...foundations];

const BY_ID = new Map(lessons.map((lesson) => [lesson.id, lesson]));
const BY_SKILL = new Map();
for (const lesson of lessons) {
  const list = BY_SKILL.get(lesson.skillId) || [];
  list.push(lesson);
  BY_SKILL.set(lesson.skillId, list);
}

export function lessonById(id) {
  return BY_ID.get(id) || null;
}

export function lessonsForSkill(skillId) {
  return BY_SKILL.get(skillId) || [];
}

// The stage ids a lesson actually defines, in canonical order.
export function presentStages(lesson) {
  if (!lesson || !lesson.stages) return [];
  return LESSON_STAGES.filter((stage) => lesson.stages[stage] != null);
}
