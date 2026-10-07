import foundations from "./foundations.js";
import controlFlow from "./control-flow.js";
import functions from "./functions.js";
import arraysObjects from "./arrays-objects.js";
import arrayMethods from "./array-methods.js";
import dom from "./dom.js";
import async from "./async.js";
import modern from "./modern.js";
import { t, tSegments } from "../i18n/index.js";

// Declared learning order. The dashboard, progression engine, and skill tree
// all read this one source; nothing re-declares skills elsewhere.
const RAW_GROUPS = [
  foundations,
  controlFlow,
  functions,
  arraysObjects,
  arrayMethods,
  dom,
  async,
  modern,
];

// Normalize every skill to one extensible schema. Content references
// (lessonIds, practiceIds) are intentionally empty until later phases add that
// content: the contract exists, but nothing points at files that do not exist.
let order = 0;
export const skillGroups = RAW_GROUPS.map((group) => ({
  id: group.id,
  title: group.title,
  skills: group.skills.map((skill) => {
    order += 1;
    return {
      id: skill.id,
      group: group.id,
      title: skill.title,
      summary: skill.summary,
      order,
      difficulty: skill.difficulty,
      estMinutes: skill.estMinutes,
      prerequisites: Array.isArray(skill.prerequisites) ? skill.prerequisites : [],
      related: Array.isArray(skill.related) ? skill.related : [],
      lessonIds: Array.isArray(skill.lessonIds) ? skill.lessonIds : [],
      practiceIds: Array.isArray(skill.practiceIds) ? skill.practiceIds : [],
      tags: Array.isArray(skill.tags) ? skill.tags : [],
      objective: skill.objective || "",
    };
  }),
}));

// Flat, order-sorted list of every skill.
export const skills = skillGroups.flatMap((group) => group.skills);

const BY_ID = new Map(skills.map((skill) => [skill.id, skill]));

export function skillById(id) {
  return BY_ID.get(id) || null;
}

// Learner-facing title/summary resolve through i18n at read time (so they react
// to locale changes). The English content string is the honest fallback when a
// translation is missing.
export function skillTitle(id) {
  const skill = BY_ID.get(id);
  if (!skill) return id;
  // Skill ids contain dots, so look them up by discrete segments.
  const translated = tSegments(["skills", id, "title"]);
  return translated === undefined ? skill.title : translated;
}

export function skillSummary(id) {
  const skill = BY_ID.get(id);
  if (!skill) return "";
  const translated = tSegments(["skills", id, "summary"]);
  return translated === undefined ? skill.summary : translated;
}

export function groupTitle(groupId, fallback) {
  const key = `groups.${groupId}`;
  const translated = t(key);
  return translated === key ? (fallback || groupId) : translated;
}
