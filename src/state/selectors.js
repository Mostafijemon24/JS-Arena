import { streakFor } from "../engine/streak.js";
import { levelFor, totalXp } from "../engine/xp.js";
import { missionComplete, selectDailyMission } from "../engine/missions.js";
import { rankWeaknesses } from "../engine/weakness.js";
import { dueReviewSkillIds } from "../engine/review.js";
import {
  firstAvailableSkill,
  missingPrerequisites,
  skillState,
} from "../engine/progression.js";
import { selectPractice } from "../engine/practice.js";
import { ACHIEVEMENTS, evaluateAchievements } from "../engine/achievements.js";
import { skillById, skillGroups, skills, skillTitle, skillSummary, groupTitle } from "../content/skills/index.js";
import { lessonById, presentStages } from "../content/lessons/index.js";
import { questions, questionsByIds } from "../content/questions/index.js";
import { projects, projectById } from "../content/projects/index.js";
import { t, L, resolveContent } from "../content/i18n/index.js";

const LEVEL_KEYS = {
  1: "level.rookie",
  2: "level.explorer",
  3: "level.builder",
  4: "level.developer",
  5: "level.advanced",
  6: "level.master",
};

function localizeLevel(level) {
  return { ...level, name: t(LEVEL_KEYS[level.level] || "level.rookie") };
}

function localizedGreeting(now) {
  const hour = (now instanceof Date ? now : new Date(now)).getHours();
  const period = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  return t(`greeting.${period}`);
}

// Translates stored records into the progress sets the progression engine
// expects. Everything is derived from real state, so a new learner yields
// empty sets and only the first Foundations skill reads as available.
function buildProgress(state, now) {
  const completed = new Set();
  const mastered = new Set();
  const inProgress = new Set();
  const needsReview = new Set();
  const nowMs = now instanceof Date ? now.getTime() : Number(now) || Date.now();

  const records = state.skills && typeof state.skills === "object" ? state.skills : {};
  for (const [id, record] of Object.entries(records)) {
    if (!record) continue;
    if (record.mastered === true || record.state === "mastered") mastered.add(id);
    else if (record.completed === true || record.masteryPassed === true || record.state === "completed") completed.add(id);
    else if (record.state === "in-progress" || (Number(record.correct) || 0) + (Number(record.wrong) || 0) > 0) inProgress.add(id);
  }

  // Opening a lesson moves its skill to in-progress; passing its mastery stage
  // marks the skill completed. Lesson records are the real signal here, so this
  // works even before any quiz answer touches state.skills.
  const lessonRecords = state.lessons && typeof state.lessons === "object" ? state.lessons : {};
  for (const record of Object.values(lessonRecords)) {
    if (!record || !record.skillId) continue;
    if (record.masteryPassed === true) {
      completed.add(record.skillId);
      inProgress.delete(record.skillId);
    } else if (!completed.has(record.skillId) && !mastered.has(record.skillId)) {
      inProgress.add(record.skillId);
    }
  }
  for (const review of Array.isArray(state.reviews) ? state.reviews : []) {
    if (review && review.skillId && !review.doneAt && Number(review.dueAt) <= nowMs) {
      needsReview.add(review.skillId);
    }
  }
  return { completed, mastered, inProgress, needsReview };
}

function skillScore(state, id) {
  const record = state.skills?.[id];
  return Math.max(0, Math.min(100, Number(record?.score) || 0));
}

export function initials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean).slice(0, 2);
  const letters = parts.map((part) => part[0].toUpperCase()).join("");
  return letters || "JS";
}

function streakEvents(state) {
  return (state.attempts || []).filter((attempt) => attempt && typeof attempt.at === "number");
}

export function selectLearner(state, now = new Date()) {
  const level = localizeLevel(levelFor(totalXp(state.xpEvents), { masterEligible: false }));
  const streak = streakFor(streakEvents(state), now);
  const name = state.profile?.displayName?.trim() || "Developer";
  return {
    greeting: localizedGreeting(now),
    name,
    initials: initials(state.profile?.displayName),
    level,
    streak,
    streakLabel: streak === 0 ? t("streak.start") : t("streak.days", { n: streak }),
    mission: null,
    weaknesses: [],
    continueLesson: null,
  };
}

// Counts the learner has actually earned. Every value is derived from stored
// events, so a new learner reads as all zeros rather than a filled-in demo.
export function selectSnapshot(state) {
  const attempts = Array.isArray(state.attempts) ? state.attempts : [];
  const skills = state.skills && typeof state.skills === "object" ? state.skills : {};
  const lessons = state.lessons && typeof state.lessons === "object" ? state.lessons : {};
  return {
    xp: totalXp(state.xpEvents),
    questionsAnswered: attempts.length,
    skillsPracticed: Object.keys(skills).length,
    lessonsCompleted: Object.values(lessons).filter((lesson) => lesson && lesson.masteryPassed).length,
  };
}

// Skill-tree view model. Groups come from the content layer; each node's state
// comes from the progression engine. Weakness is attached as a flag so a node
// can show it without changing its primary state.
export function selectSkillTree(state, now = new Date()) {
  const progress = buildProgress(state, now);
  const weak = new Set(rankWeaknesses(state.skills).map((item) => item.skillId));
  const groups = skillGroups.map((group) => ({
    id: group.id,
    title: groupTitle(group.id, group.title),
    skills: group.skills.map((skill) => {
      const status = skillState(skill, progress);
      return {
        ...skill,
        title: skillTitle(skill.id),
        summary: skillSummary(skill.id),
        status,
        isWeak: weak.has(skill.id),
        score: skillScore(state, skill.id),
        missing: status === "locked"
          ? missingPrerequisites(skill, progress).map((id) => skillTitle(id))
          : [],
      };
    }),
  }));
  const next = firstAvailableSkill(skills, progress);
  return { groups, firstAvailableId: next ? next.id : null };
}

// One skill's detail view, or null when the id is unknown. Prerequisite and
// related skills carry their own resolved state so the detail screen can show
// why a skill is locked and what connects to it.
export function selectSkill(state, id, now = new Date()) {
  const skill = skillById(id);
  if (!skill) return null;
  const progress = buildProgress(state, now);
  const weak = new Set(rankWeaknesses(state.skills).map((item) => item.skillId));
  const group = skillGroups.find((item) => item.id === skill.group);
  const link = (otherId) => {
    const other = skillById(otherId);
    if (!other) return { id: otherId, title: skillTitle(otherId), status: "locked" };
    return { id: other.id, title: skillTitle(other.id), status: skillState(other, progress) };
  };
  const status = skillState(skill, progress);
  return {
    ...skill,
    title: skillTitle(skill.id),
    summary: skillSummary(skill.id),
    groupTitle: group ? groupTitle(group.id, group.title) : skill.group,
    status,
    isWeak: weak.has(skill.id),
    score: skillScore(state, skill.id),
    prerequisites: skill.prerequisites.map(link),
    related: skill.related.map(link),
    hasLessons: skill.lessonIds.length > 0,
  };
}

// One lesson's view model, or null when the id is unknown. Stage content is
// resolved here (question ids become real question objects) so the player never
// reaches into the content layer directly. Progress comes from the stored
// record, so an unopened lesson reads as not-started.
export function selectLesson(state, lessonId) {
  const lesson = lessonById(lessonId);
  if (!lesson) return null;
  const record = state.lessons?.[lessonId] || null;
  const order = presentStages(lesson);
  const done = new Set(record?.completedStages || []);

  const stages = order.map((id) => {
    const data = lesson.stages[id];
    const stage = { id, done: done.has(id) };
    if (data && Array.isArray(data.questionIds)) {
      stage.questions = questionsByIds(data.questionIds);
      stage.passScore = data.passScore ?? null;
    }
    // Resolve localized prose (text, notes, captions) to the current locale;
    // code, line, and vars stay untouched.
    stage.data = resolveContent(data);
    return stage;
  });

  let status = "not-started";
  if (record?.masteryPassed) status = "completed";
  else if (record) status = "in-progress";

  const currentStageId = record?.stage && order.includes(record.stage)
    ? record.stage
    : order[0] || null;

  return {
    id: lesson.id,
    skillId: lesson.skillId,
    skillTitle: skillTitle(lesson.skillId),
    title: L(lesson.title),
    objective: L(lesson.objective),
    estMinutes: lesson.estMinutes,
    stages,
    stageOrder: order,
    currentStageId,
    status,
    record,
  };
}

// The single most honest "continue" target: a lesson already in progress
// (resumed at its stored stage), otherwise the first available skill's lesson
// to start fresh. Returns null when there is nothing real to continue.
function selectContinueLesson(state) {
  const lessonRecords = state.lessons && typeof state.lessons === "object" ? state.lessons : {};
  const active = Object.values(lessonRecords)
    .filter((record) => record && record.lessonId && !record.masteryPassed)
    .sort((a, b) => (b.lastActivityAt || 0) - (a.lastActivityAt || 0))[0];
  if (active) {
    const lesson = lessonById(active.lessonId);
    if (lesson) {
      return {
        lessonId: lesson.id,
        skillId: lesson.skillId,
        title: L(lesson.title),
        stageId: active.stage,
        resume: true,
      };
    }
  }
  const progress = buildProgress(state);
  const next = firstAvailableSkill(skills, progress);
  const lessonId = next && Array.isArray(next.lessonIds) ? next.lessonIds[0] : null;
  const lesson = lessonId ? lessonById(lessonId) : null;
  if (lesson) {
    return {
      lessonId: lesson.id,
      skillId: lesson.skillId,
      title: L(lesson.title),
      stageId: null,
      resume: false,
    };
  }
  return null;
}

// Dashboard view model. Composes the foundation selector with the mission and
// weakness engines, plus the next available skill and the real continue target.
export function selectDashboard(state, now = new Date()) {
  const learner = selectLearner(state, now);
  const mission = selectDailyMission(
    now,
    { dailyMinutes: state.profile?.dailyMinutes ?? null },
    state.attempts,
  );
  const progress = buildProgress(state, now);
  const next = firstAvailableSkill(skills, progress);
  return {
    ...learner,
    mission,
    missionComplete: missionComplete(mission),
    weaknesses: rankWeaknesses(state.skills)
      .slice(0, 3)
      .map((item) => ({ ...item, title: skillTitle(item.skillId) })),
    continueLesson: selectContinueLesson(state),
    nextSkill: next ? { id: next.id, title: next.title, group: next.group } : null,
    snapshot: selectSnapshot(state),
  };
}

// ---------------------------------------------------------------------------
// Practice / Quiz
// ---------------------------------------------------------------------------

// Lightweight question metadata the selection engine needs (never the prose).
const QUESTION_POOL = questions.map((q) => ({
  id: q.id,
  skillId: q.skillId,
  difficulty: q.difficulty,
  type: q.type,
  concept: q.concept,
}));

function skillScoreMap(state) {
  const out = {};
  const records = state.skills && typeof state.skills === "object" ? state.skills : {};
  for (const [id, record] of Object.entries(records)) {
    out[id] = Math.max(0, Math.min(100, Number(record?.score) || 0));
  }
  return out;
}

// The real context the practice/quiz engines run against: which skills are
// unlocked, which were learned, which are weak, and which questions were
// previously missed. Everything derives from stored state.
export function practiceContext(state, now = new Date()) {
  const progress = buildProgress(state, now);
  const unlockedSkillIds = skills
    .filter((skill) => skillState(skill, progress) !== "locked")
    .map((skill) => skill.id);
  const learnedSkillIds = [
    ...progress.completed,
    ...progress.mastered,
    ...progress.inProgress,
  ];
  const weakSkillIds = rankWeaknesses(state.skills).map((item) => item.skillId);

  const seen = new Set();
  const wrongQuestionIds = [];
  for (const attempt of [...(state.attempts || [])].reverse()) {
    if (!attempt || attempt.correct !== false || !attempt.contentId) continue;
    if (seen.has(attempt.contentId)) continue;
    seen.add(attempt.contentId);
    wrongQuestionIds.push(attempt.contentId);
  }

  const day = Number.isFinite(now?.getDate?.()) ? now.getDate() : new Date().getDate();

  return {
    pool: QUESTION_POOL,
    unlockedSkillIds,
    learnedSkillIds: [...new Set(learnedSkillIds)],
    weakSkillIds,
    wrongQuestionIds,
    skillScores: skillScoreMap(state),
    difficultyMode: state.settings?.difficultyMode || "adaptive",
    seed: day,
  };
}

// Resolved, ready-to-run questions for a practice mode (or a specific skill).
// Returns [] honestly when a mode has nothing to serve.
export function selectSession(state, mode, options = {}, now = new Date()) {
  const ctx = { ...practiceContext(state, now), ...options };
  const ids = selectPractice(mode, ctx);
  return questionsByIds(ids);
}

// Practice hub view model: one card per mode with an honest availability flag
// and a count, so the UI never shows a dead button.
export function selectPracticeHub(state, now = new Date()) {
  const ctx = practiceContext(state, now);
  const sections = ["quick", "weak", "review", "daily", "mixed"].map((mode) => {
    const ids = selectPractice(mode, ctx);
    return { mode, count: ids.length, available: ids.length > 0 };
  });

  // Unlocked skills the learner can target directly for skill practice.
  const progress = buildProgress(state, now);
  const skillChoices = skills
    .filter((skill) => {
      if (skillState(skill, progress) === "locked") return false;
      return selectPractice("skill", { ...ctx, skillId: skill.id }).length > 0;
    })
    .map((skill) => ({ id: skill.id, title: skillTitle(skill.id) }));

  return { sections, skillChoices };
}

// ---------------------------------------------------------------------------
// Progress analytics
// ---------------------------------------------------------------------------

export function selectProgress(state, now = new Date()) {
  const learner = selectLearner(state, now);
  const snapshot = selectSnapshot(state);
  const attempts = (Array.isArray(state.attempts) ? state.attempts : []).filter(Boolean);
  const sessions = (Array.isArray(state.sessions) ? state.sessions : []).filter(Boolean);

  const quizAttempts = attempts.filter((a) => a && (a.kind === "quiz" || a.kind === "review") && typeof a.correct === "boolean");
  const quizCorrect = quizAttempts.filter((a) => a.correct).length;
  const accuracy = quizAttempts.length === 0 ? null : quizCorrect / quizAttempts.length;

  const ranked = rankWeaknesses(state.skills);
  const weakest = ranked.slice(0, 5).map((item) => ({ skillId: item.skillId, title: skillTitle(item.skillId), score: item.score }));
  const strongest = [...ranked].reverse().slice(0, 5)
    .filter((item) => item.score >= 60)
    .map((item) => ({ skillId: item.skillId, title: skillTitle(item.skillId), score: item.score }));

  // Mastery distribution across every curriculum skill.
  const progress = buildProgress(state, now);
  const distribution = { locked: 0, available: 0, "in-progress": 0, completed: 0, mastered: 0, "needs-review": 0 };
  for (const skill of skills) {
    const status = skillState(skill, progress);
    distribution[status] = (distribution[status] || 0) + 1;
  }

  const recent = [...sessions]
    .sort((a, b) => (b.at || 0) - (a.at || 0))
    .slice(0, 8)
    .map((s) => ({ id: s.id, mode: s.mode, total: s.total, correct: s.correct, at: s.at }));

  return {
    level: learner.level,
    streak: learner.streak,
    xp: snapshot.xp,
    lessonsCompleted: snapshot.lessonsCompleted,
    skillsPracticed: snapshot.skillsPracticed,
    questionsAnswered: snapshot.questionsAnswered,
    accuracy,
    accuracyCount: quizAttempts.length,
    weakest,
    strongest,
    distribution,
    recent,
    hasActivity: attempts.length > 0,
  };
}

// ---------------------------------------------------------------------------
// Achievements
// ---------------------------------------------------------------------------

export function selectAchievements(state, now = new Date()) {
  const earned = new Set(evaluateAchievements(state, now));
  const store = state.achievements && typeof state.achievements === "object" ? state.achievements : {};
  const list = ACHIEVEMENTS.map((def) => ({
    id: def.id,
    icon: def.icon,
    title: t(`achievements.${def.id}.title`),
    body: t(`achievements.${def.id}.body`),
    earned: earned.has(def.id),
    earnedAt: store[def.id]?.at || null,
  }));
  return {
    list,
    earnedCount: list.filter((a) => a.earned).length,
    total: list.length,
  };
}

// ---------------------------------------------------------------------------
// Review queue
// ---------------------------------------------------------------------------

export function selectReviewQueue(state, now = new Date()) {
  const nowMs = now instanceof Date ? now.getTime() : Number(now) || Date.now();
  const dueIds = dueReviewSkillIds(state.reviews, nowMs);
  const items = dueIds
    .map((id) => {
      const skill = skillById(id);
      if (!skill) return null;
      return { skillId: id, title: skillTitle(id), score: skillScore(state, id) };
    })
    .filter(Boolean);
  return { items, count: items.length };
}

// Resolved questions for a spaced-review session over the skills that are due.
export function selectReviewSession(state, now = new Date()) {
  const nowMs = now instanceof Date ? now.getTime() : Number(now) || Date.now();
  const dueIds = dueReviewSkillIds(state.reviews, nowMs);
  if (dueIds.length === 0) return [];
  const ctx = practiceContext(state, now);
  const ids = selectPractice("weak", { ...ctx, weakSkillIds: dueIds, size: 8 });
  return questionsByIds(ids);
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

function projectProgress(record, project) {
  const total = Array.isArray(project.milestones) ? project.milestones.length : 0;
  const done = project.milestones.filter((m) => record?.milestones?.[m.id]).length;
  return { done, total, complete: total > 0 && done === total };
}

export function selectProjects(state) {
  const list = projects.map((raw) => {
    const resolved = projectById(raw.id);
    const record = state.projects?.[raw.id] || null;
    const progress = projectProgress(record, resolved);
    return {
      id: raw.id,
      title: resolved.title,
      summary: resolved.summary,
      difficulty: raw.difficulty,
      started: Boolean(record),
      ...progress,
    };
  });
  return {
    list,
    completedCount: list.filter((p) => p.complete).length,
    total: list.length,
  };
}

export function selectProject(state, id) {
  const resolved = projectById(id);
  if (!resolved) return null;
  const record = state.projects?.[id] || null;
  const progress = projectProgress(record, resolved);
  const skillLinks = (resolved.skillIds || [])
    .map((skillId) => (skillById(skillId) ? { id: skillId, title: skillTitle(skillId) } : null))
    .filter(Boolean);
  const milestones = resolved.milestones.map((m) => ({
    id: m.id,
    label: m.label,
    done: Boolean(record?.milestones?.[m.id]),
  }));
  return {
    id: resolved.id,
    title: resolved.title,
    summary: resolved.summary,
    difficulty: resolved.difficulty,
    goal: resolved.goal,
    requirements: resolved.requirements,
    starter: resolved.starter,
    hints: resolved.hints || [],
    skillLinks,
    milestones,
    started: Boolean(record),
    ...progress,
  };
}

// Count of completed projects, for the profile/progress views.
export function selectProjectStats(state) {
  const { completedCount, total } = selectProjects(state);
  return { completedCount, total };
}

// Interview sessions the learner has actually run (mode === "interview"),
// newest first, for profile/progress.
export function selectInterviewStats(state) {
  const sessions = (Array.isArray(state.sessions) ? state.sessions : [])
    .filter((s) => s && s.mode === "interview");
  const best = sessions.reduce((max, s) => Math.max(max, s.total ? s.correct / s.total : 0), 0);
  return {
    attempts: sessions.length,
    best: sessions.length ? best : null,
    last: sessions.length ? sessions[sessions.length - 1] : null,
  };
}
