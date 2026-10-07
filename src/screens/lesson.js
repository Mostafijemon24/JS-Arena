import { selectLesson, selectSkill } from "../state/selectors.js";
import {
  advanceLessonStage,
  answerLesson,
  completeLesson,
  startLesson,
} from "../state/actions.js";
import { badge } from "../ui/components/badge.js";
import { button } from "../ui/components/button.js";
import { card } from "../ui/components/card.js";
import { breadcrumbs, sectionHeader } from "../ui/components/chrome.js";
import { codeBlock } from "../ui/components/code-block.js";
import { codeRunner } from "../ui/components/code-runner.js";
import { emptyState, errorState, loadingState } from "../ui/components/empty-state.js";
import { quizRunner } from "../ui/components/quiz-runner.js";
import { stageLabel, stageProgress } from "../ui/components/stage-progress.js";
import { h } from "../ui/dom.js";
import { t } from "../content/i18n/index.js";

const QUIZ_STAGES = new Set(["practice", "quiz", "mastery"]);

function notFound(root) {
  document.title = `${t("lesson.notFoundTitle")} · JS Arena`;
  root.replaceChildren(h("div", { class: "app-content narrow-page" }, [
    breadcrumbs([{ label: t("nav.learn"), href: "#/learn" }, { label: t("lesson.notFoundCrumb") }]),
    card({
      labelledBy: "missing-lesson",
      children: [
        sectionHeader({ id: "missing-lesson", title: t("lesson.notFoundTitle") }),
        emptyState({
          title: t("lesson.notFoundTitle"),
          body: t("lesson.notFoundBody"),
        }),
        button({ label: t("lesson.backTree"), href: "#/learn", variant: "secondary" }),
      ],
    }),
  ]));
}

function lockedView(root, skill) {
  document.title = `${t("lesson.lockedTitle")} · JS Arena`;
  root.replaceChildren(h("div", { class: "app-content narrow-page" }, [
    breadcrumbs([{ label: t("nav.learn"), href: "#/learn" }, { label: skill.title }]),
    card({
      labelledBy: "locked-lesson",
      children: [
        sectionHeader({ id: "locked-lesson", title: t("lesson.lockedTitle") }),
        emptyState({
          title: t("lesson.lockedPrereqTitle"),
          body: skill.prerequisites?.length
            ? t("lesson.lockedBodyWith", { skill: skill.title, list: skill.prerequisites.map((p) => p.title).join(", ") })
            : t("lesson.lockedBody"),
        }),
        button({ label: t("lesson.backSkill"), href: `#/learn/${encodeURIComponent(skill.id)}`, variant: "secondary" }),
      ],
    }),
  ]));
}

export default function render(root, ctx) {
  const lessonId = ctx.params?.lessonId;
  const state = ctx.store.getState();
  const view = selectLesson(state, lessonId);
  if (!view) {
    notFound(root);
    return;
  }
  const skill = selectSkill(state, view.skillId);
  if (skill && skill.status === "locked") {
    lockedView(root, skill);
    return;
  }
  document.title = `${view.title} · JS Arena`;

  // First visit: create the record (marks the skill in-progress). The store
  // update re-renders this screen with a real record to resume from.
  if (!view.record) {
    ctx.store.dispatch(startLesson(view.id, view.skillId));
    root.replaceChildren(h("div", { class: "app-content narrow-page" }, [loadingState({ label: t("lesson.opening") })]));
    return;
  }

  // activeStage is local view state so the learner can step back through stages
  // they already finished without rewriting persisted progress. Store-driven
  // re-renders reset it to the real current stage, which is what we want after
  // completing a stage.
  let activeStage = view.currentStageId;
  const order = view.stageOrder;
  const completed = view.record.completedStages || [];
  const stageHost = h("div", { class: "lesson-stage" }, []);
  const navHost = h("div", { class: "lesson-nav" }, []);

  function stageData(id) {
    return view.stages.find((stage) => stage.id === id) || null;
  }

  function paint() {
    const stage = stageData(activeStage);
    stageHost.replaceChildren(
      stageProgress({ order, completed, active: activeStage }),
      h("div", { class: "lesson-stage-body" }, [renderStageBody(stage)]),
    );
    navHost.replaceChildren(renderNav(stage));
  }

  function goTo(id) {
    if (!order.includes(id)) return;
    activeStage = id;
    paint();
  }

  function renderStageBody(stage) {
    if (!stage || !stage.data) {
      return errorState({
        title: t("lesson.stageUnavailableTitle"),
        body: t("lesson.stageUnavailableBody"),
        onRetry: paint,
      });
    }
    // Lesson already finished: show a completion panel at the mastery stage.
    if (stage.id === "mastery" && view.status === "completed") {
      return completionPanel();
    }
    switch (stage.id) {
      case "learn":
        return learnStage(stage.data);
      case "example":
        return exampleStage(stage.data);
      case "visualize":
        return visualizeStage(stage.data);
      case "practice":
      case "quiz":
        return quizStage(stage, stage.id);
      case "review":
        return reviewStage(stage.data);
      case "mastery":
        return quizStage(stage, "mastery");
      default:
        return errorState({ title: t("lesson.unknownStage"), body: t("lesson.unknownStageBody"), onRetry: paint });
    }
  }

  function quizStage(stage, mode) {
    const questions = stage.questions || [];
    if (questions.length === 0) {
      return errorState({
        title: t("quiz.noQuestionsTitle"),
        body: t("quiz.noQuestionsBody"),
        onRetry: paint,
      });
    }
    const alreadyDone = completed.includes(stage.id)
      || (mode === "mastery" && view.status === "completed");
    if (alreadyDone && mode !== "mastery") {
      return h("div", { class: "stage-done" }, [
        h("p", { class: "empty-title" }, t("lesson.stageDoneTitle", { stage: stageLabel(stage.id) })),
        h("p", { class: "empty-body" }, t("lesson.stageDoneBody")),
        button({ label: t("lesson.practiceAgain"), variant: "secondary", onclick: () => rerun(stage, mode) }),
      ]);
    }
    return quizRunner({
      questions,
      mode,
      passScore: stage.passScore || (mode === "mastery" ? 0.6 : 0.8),
      onFinish: (result) => finishQuiz(stage.id, mode, result),
    });
  }

  function rerun(stage, mode) {
    stageHost.querySelector(".lesson-stage-body")?.replaceChildren(quizRunner({
      questions: stage.questions || [],
      mode,
      passScore: stage.passScore || 0.8,
      onFinish: (result) => finishQuiz(stage.id, mode, result),
    }));
  }

  function finishQuiz(stageId, mode, result) {
    // Persist every real answer (skill EMA, attempts, XP) in one synchronous
    // batch, then advance or complete. Multiple dispatches collapse into a
    // single screen re-render.
    for (const answer of result.answers) {
      ctx.store.dispatch(answerLesson({
        lessonId: view.id,
        skillId: answer.skillId || view.skillId,
        questionId: answer.questionId,
        correct: answer.correct,
        hint: answer.hint,
        xp: answer.xp,
      }));
    }
    if (mode === "mastery") {
      ctx.store.dispatch(completeLesson({
        lessonId: view.id,
        skillId: view.skillId,
        passed: result.passed,
        score: result.score,
      }));
    } else {
      ctx.store.dispatch(advanceLessonStage(view.id, stageId));
    }
  }

  function renderNav(stage) {
    const index = order.indexOf(activeStage);
    const prevId = index > 0 ? order[index - 1] : null;
    const nextId = index >= 0 && index < order.length - 1 ? order[index + 1] : null;
    const isQuiz = stage && QUIZ_STAGES.has(stage.id);
    const stageDone = completed.includes(activeStage)
      || (activeStage === "mastery" && view.status === "completed");

    const controls = [];
    controls.push(button({
      label: t("lesson.prev"),
      variant: "quiet",
      disabled: !prevId,
      onclick: prevId ? () => goTo(prevId) : undefined,
    }));

    // Teaching stages and already-completed stages advance via the nav. Active
    // quiz stages advance only by finishing the runner.
    if (!isQuiz && stage) {
      if (stageDone) {
        controls.push(button({ label: t("lesson.next"), disabled: !nextId, onclick: nextId ? () => goTo(nextId) : undefined }));
      } else {
        controls.push(button({ label: t("lesson.continue"), onclick: () => ctx.store.dispatch(advanceLessonStage(view.id, activeStage)) }));
      }
    } else if (isQuiz && stageDone && nextId) {
      controls.push(button({ label: t("lesson.next"), onclick: () => goTo(nextId) }));
    }

    return h("div", { class: "lesson-nav-row" }, [
      button({ label: t("lesson.exit"), variant: "secondary", href: `#/learn/${encodeURIComponent(view.skillId)}` }),
      h("div", { class: "lesson-nav-right" }, controls),
    ]);
  }

  function completionPanel() {
    return h("div", { class: "lesson-complete" }, [
      badge({ label: t("lesson.completeBadge"), tone: "good" }),
      h("h2", { class: "lesson-complete-head" }, t("lesson.completeHead", { title: view.title })),
      h("p", { class: "lede" }, t("lesson.completeBody", { skill: view.skillTitle })),
      h("div", { class: "action-row" }, [
        button({ label: t("lesson.completeBackSkill"), href: `#/learn/${encodeURIComponent(view.skillId)}` }),
        button({ label: t("lesson.completeTree"), href: "#/learn", variant: "secondary" }),
      ]),
    ]);
  }

  root.replaceChildren(h("div", { class: "app-content narrow-page lesson-page" }, [
    breadcrumbs([
      { label: t("nav.learn"), href: "#/learn" },
      { label: view.skillTitle, href: `#/learn/${encodeURIComponent(view.skillId)}` },
      { label: view.title },
    ]),
    h("header", { class: "lesson-head" }, [
      h("h1", { class: "lesson-title" }, view.title),
      h("p", { class: "lede" }, view.objective),
    ]),
    stageHost,
    navHost,
  ]));
  paint();
}

// --- Stage bodies ----------------------------------------------------------

function learnStage(data) {
  const blocks = Array.isArray(data.blocks) ? data.blocks : [];
  return h("div", { class: "learn-blocks" }, blocks.map(renderBlock));
}

function renderBlock(block) {
  switch (block.type) {
    case "text":
      return h("p", { class: "learn-text" }, block.body);
    case "code":
      return codeBlock({ code: block.code, caption: block.caption });
    case "terms":
      return h("dl", { class: "term-list" }, (block.items || []).flatMap((item) => [
        h("dt", {}, item.term),
        h("dd", {}, item.def),
      ]));
    case "callout":
      return h("div", { class: `callout is-${block.tone || "info"}` }, [
        block.title ? h("p", { class: "callout-title" }, block.title) : null,
        h("p", {}, block.body),
      ]);
    default:
      return null;
  }
}

function exampleStage(data) {
  return h("div", { class: "example-stage" }, [
    data.runnable
      ? codeRunner({ code: data.code, caption: t("lesson.tryIt") })
      : codeBlock({ code: data.code, caption: t("stage.example") }),
    Array.isArray(data.notes) && data.notes.length
      ? h("ul", { class: "note-list" }, data.notes.map((note) => h("li", {}, note)))
      : null,
  ]);
}

function visualizeStage(data) {
  return h("div", { class: "visualize-stage" }, [
    data.caption ? h("p", { class: "lede" }, data.caption) : null,
    h("ol", { class: "viz-steps" }, (data.steps || []).map((step) => h("li", { class: "viz-step" }, [
      codeBlock({ code: step.line }),
      step.note ? h("p", { class: "viz-note" }, step.note) : null,
      step.vars
        ? h("div", { class: "viz-vars" }, Object.entries(step.vars).map(([name, value]) => (
          h("span", { class: "viz-var" }, [
            h("code", {}, name),
            h("span", { class: "viz-var-eq", "aria-hidden": "true" }, "="),
            h("code", {}, String(value)),
          ])
        )))
        : null,
    ]))),
  ]);
}

function reviewStage(data) {
  const list = (title, items, cls) => (Array.isArray(items) && items.length
    ? h("div", { class: `review-group ${cls}` }, [
      h("h3", { class: "review-head" }, title),
      h("ul", {}, items.map((item) => h("li", {}, item))),
    ])
    : null);
  return h("div", { class: "review-stage" }, [
    data.summary ? h("p", { class: "lede" }, data.summary) : null,
    list(t("lesson.reviewRules"), data.rules, "is-rules"),
    list(t("lesson.reviewMistakes"), data.mistakes, "is-mistakes"),
    data.syntax && data.syntax.length
      ? h("div", { class: "review-group is-syntax" }, [
        h("h3", { class: "review-head" }, t("lesson.reviewSyntax")),
        codeBlock({ code: data.syntax.join("\n") }),
      ])
      : null,
  ]);
}
