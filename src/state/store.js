import { createId } from "../engine/ids.js";
import { emptyState } from "./persistence.js";
import { pickProfile, pickSettings } from "./actions.js";
import { lessonById } from "../content/lessons/index.js";
import {
  completeMastery,
  emptyLessonRecord,
  markStageComplete,
  recordAnswer,
} from "../engine/lessons.js";
import { awardXp } from "../engine/xp.js";
import { nextScore } from "../engine/mastery.js";
import { syncAchievements } from "../engine/achievements.js";
import { scheduleReview as scheduleReviewRecord, completeReview as completeReviewRecord } from "../engine/review.js";

const unknownLogged = new Set();

// Stages that teach rather than quiz. Completing one of these the first time
// earns the flat lesson-stage XP and counts as a qualifying learning event.
const TEACHING_STAGES = new Set(["learn", "example", "visualize", "review"]);

// Which streak "kind" a standalone activity mode counts as. Only lesson, quiz,
// debug, and review qualify for streaks (see engine/streak.js).
const STREAK_KIND = {
  quiz: "quiz",
  practice: "quiz",
  predict: "quiz",
  interview: "quiz",
  review: "review",
  debug: "debug",
};

// After a progress-changing action, record any newly-earned achievements. Only
// adds (never un-earns), and returns the same reference when nothing changed.
function finalize(state, now = Date.now()) {
  const achievements = syncAchievements(state, now);
  if (achievements === state.achievements) return state;
  return { ...state, achievements };
}

function timezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function reduce(state, action) {
  switch (action?.type) {
    case "profile/create": {
      if (state.profile) return state;
      const profile = pickProfile(action.payload);
      if (!profile) return state;
      return {
        ...state,
        profile: {
          id: createId("profile"),
          displayName: profile.displayName,
          avatar: null,
          createdAt: Date.now(),
          goal: profile.goal,
          selfLevel: profile.selfLevel,
          dailyMinutes: profile.dailyMinutes,
          timezone: timezone(),
        },
        settings: {
          ...state.settings,
          difficultyMode: profile.difficultyMode,
        },
      };
    }
    case "settings/update": {
      const patch = pickSettings(action.payload, true);
      if (!patch) return state;
      const changed = Object.keys(patch).some((key) => patch[key] !== state.settings[key]);
      if (!changed) return state;
      return {
        ...state,
        settings: { ...state.settings, ...patch },
      };
    }
    case "app/reset":
      return emptyState();
    case "lesson/start": {
      const { lessonId, skillId } = action.payload || {};
      const lesson = lessonById(lessonId);
      if (!lesson || lesson.skillId !== skillId) return state;
      if (state.lessons[lessonId]) return state; // resume, do not reset
      const now = Date.now();
      return {
        ...state,
        lessons: { ...state.lessons, [lessonId]: emptyLessonRecord(lesson, now) },
      };
    }
    case "lesson/stage": {
      const { lessonId, stageId } = action.payload || {};
      const lesson = lessonById(lessonId);
      const record = state.lessons[lessonId];
      if (!lesson || !record) return state;
      const now = Date.now();
      const alreadyDone = record.completedStages.includes(stageId);
      const nextRecord = markStageComplete(record, lesson, stageId, now);
      let xpEvents = state.xpEvents;
      let attempts = state.attempts;
      if (!alreadyDone && TEACHING_STAGES.has(stageId)) {
        const event = awardXp({ reason: "lesson-stage", skillId: record.skillId }, now);
        if (event) xpEvents = [...xpEvents, event];
        attempts = [...attempts, {
          id: createId("attempt"),
          kind: "lesson",
          contentId: lessonId,
          skillId: record.skillId,
          at: now,
        }];
      }
      return finalize({ ...state, lessons: { ...state.lessons, [lessonId]: nextRecord }, xpEvents, attempts }, now);
    }
    case "lesson/answer": {
      const { lessonId, skillId, questionId, correct, hint, xp } = action.payload || {};
      const record = state.lessons[lessonId];
      if (!record) return state;
      const now = Date.now();
      const nextRecord = recordAnswer(record, { correct }, now);
      const prev = state.skills[skillId];
      const keepState = prev?.state === "completed" || prev?.state === "mastered"
        ? prev.state
        : "in-progress";
      const skillRecord = {
        skillId,
        state: keepState,
        score: nextScore(prev?.score, { correct, hint }),
        correct: (prev?.correct || 0) + (correct ? 1 : 0),
        wrong: (prev?.wrong || 0) + (correct ? 0 : 1),
        hints: (prev?.hints || 0) + (hint ? 1 : 0),
        updatedAt: now,
      };
      const attempt = {
        id: createId("attempt"),
        kind: "quiz",
        contentId: questionId,
        skillId,
        correct: Boolean(correct),
        hints: hint ? 1 : 0,
        at: now,
      };
      let xpEvents = state.xpEvents;
      if (correct) {
        const event = awardXp({ reason: "quiz-correct", skillId, xp }, now);
        if (event) xpEvents = [...xpEvents, event];
      }
      return finalize({
        ...state,
        lessons: { ...state.lessons, [lessonId]: nextRecord },
        skills: { ...state.skills, [skillId]: skillRecord },
        attempts: [...state.attempts, attempt],
        xpEvents,
      }, now);
    }
    case "lesson/complete": {
      const { lessonId, skillId, passed } = action.payload || {};
      const lesson = lessonById(lessonId);
      const record = state.lessons[lessonId];
      if (!lesson || !record) return state;
      const now = Date.now();
      const nextRecord = completeMastery(record, lesson, { passed }, now);
      let xpEvents = state.xpEvents;
      let skills = state.skills;
      let reviews = state.reviews;
      if (passed && !record.masteryPassed) {
        const event = awardXp({ reason: "lesson-mastery", skillId }, now);
        if (event) xpEvents = [...xpEvents, event];
        const prev = state.skills[skillId];
        skills = {
          ...skills,
          [skillId]: { ...(prev || { skillId }), skillId, state: "completed", updatedAt: now },
        };
        // Passing mastery schedules the skill's first spaced review.
        reviews = scheduleReviewRecord(state.reviews, skillId, now);
      }
      return finalize({ ...state, lessons: { ...state.lessons, [lessonId]: nextRecord }, xpEvents, skills, reviews }, now);
    }
    case "activity/record": {
      const { mode = "quiz", answers } = action.payload || {};
      if (!Array.isArray(answers) || answers.length === 0) return state;
      const now = Date.now();
      const kind = STREAK_KIND[mode] || "quiz";
      const xpReason = mode === "review" ? "review-on-time" : "quiz-correct";
      let skills = state.skills;
      let xpEvents = state.xpEvents;
      const attempts = [...state.attempts];
      for (const answer of answers) {
        const skillId = answer?.skillId || null;
        if (skillId) {
          const prev = skills[skillId];
          const keepState = prev?.state === "completed" || prev?.state === "mastered"
            ? prev.state
            : "in-progress";
          skills = {
            ...skills,
            [skillId]: {
              skillId,
              state: keepState,
              score: nextScore(prev?.score, { correct: answer.correct, hint: answer.hint }),
              correct: (prev?.correct || 0) + (answer.correct ? 1 : 0),
              wrong: (prev?.wrong || 0) + (answer.correct ? 0 : 1),
              hints: (prev?.hints || 0) + (answer.hint ? 1 : 0),
              updatedAt: now,
            },
          };
          if (answer.correct) {
            const event = awardXp({ reason: xpReason, skillId, xp: answer.xp }, now);
            if (event) xpEvents = [...xpEvents, event];
          }
        }
        attempts.push({
          id: createId("attempt"),
          kind,
          mode,
          contentId: answer?.questionId ?? null,
          skillId,
          correct: Boolean(answer?.correct),
          hints: answer?.hint ? 1 : 0,
          at: now,
        });
      }
      const total = answers.length;
      const correct = answers.filter((a) => a && a.correct).length;
      const session = {
        id: createId("session"),
        mode,
        kind,
        total,
        correct,
        perfect: total > 0 && correct === total,
        timeMs: Number(action.payload?.timeMs) || null,
        skillId: answers[0]?.skillId || null,
        at: now,
      };
      const sessions = [...(state.sessions || []), session];
      return finalize({ ...state, skills, xpEvents, attempts, sessions }, now);
    }
    case "review/schedule": {
      const { skillId } = action.payload || {};
      if (!skillId) return state;
      const reviews = scheduleReviewRecord(state.reviews, skillId, Date.now());
      if (reviews === state.reviews) return state;
      return { ...state, reviews };
    }
    case "review/complete": {
      const { skillId, score, passScore } = action.payload || {};
      if (!skillId) return state;
      const now = Date.now();
      const reviews = completeReviewRecord(state.reviews, skillId, { score, passScore }, now);
      return finalize({ ...state, reviews }, now);
    }
    case "project/start": {
      const { projectId } = action.payload || {};
      if (!projectId || state.projects[projectId]) return state;
      const now = Date.now();
      return {
        ...state,
        projects: {
          ...state.projects,
          [projectId]: { projectId, startedAt: now, milestones: {}, completedAt: null },
        },
      };
    }
    case "draft/save": {
      const { key, code } = action.payload || {};
      if (typeof key !== "string" || key.length === 0 || typeof code !== "string") return state;
      const drafts = state.drafts && typeof state.drafts === "object" ? state.drafts : {};
      if (drafts[key] === code) return state; // no-op: nothing changed
      return { ...state, drafts: { ...drafts, [key]: code } };
    }
    case "project/milestone": {
      const { projectId, milestoneId, done } = action.payload || {};
      if (!projectId || !milestoneId) return state;
      const now = Date.now();
      const prev = state.projects[projectId] || { projectId, startedAt: now, milestones: {}, completedAt: null };
      const milestones = { ...prev.milestones, [milestoneId]: Boolean(done) };
      return {
        ...state,
        projects: {
          ...state.projects,
          [projectId]: { ...prev, milestones },
        },
      };
    }
    default: {
      const type = action?.type ?? "unknown";
      if (!unknownLogged.has(type)) {
        unknownLogged.add(type);
        throw new Error(`Unknown action: ${type}`);
      }
      return state;
    }
  }
}

export function createStore(initial) {
  let state = initial;
  const listeners = new Set();
  return {
    getState() {
      return state;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispatch(action) {
      const next = reduce(state, action);
      if (next === state) return;
      state = next;
      for (const listener of listeners) listener(state, action);
    },
  };
}
