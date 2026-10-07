import foundations from "./foundations.js";
import { resolveContent } from "../i18n/index.js";

// All authored questions. More topic files append here as content grows. Items
// keep language-neutral structure (id, type, answer, code); learner-facing text
// is stored as localized leaves and resolved at read time.
export const questions = [...foundations];

const BY_ID = new Map(questions.map((question) => [question.id, question]));

// Returns a locale-resolved copy, so callers never see raw { bn } leaves.
export function questionById(id) {
  const question = BY_ID.get(id);
  return question ? resolveContent(question) : null;
}

export function questionsByIds(ids) {
  return (ids || []).map((id) => questionById(id)).filter(Boolean);
}

// Raw (unresolved) access for schema validation and tooling.
export function rawQuestionById(id) {
  return BY_ID.get(id) || null;
}
