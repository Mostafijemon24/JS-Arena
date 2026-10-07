import { h } from "../dom.js";
import { button } from "./button.js";
import { badge } from "./badge.js";
import { codeBlock } from "./code-block.js";
import { grade } from "../../engine/grade.js";
import { masteryResult } from "../../engine/mastery.js";
import { t } from "../../content/i18n/index.js";

// A self-contained question runner for practice / quiz / mastery stages. It
// manages its own local flow (one question at a time, immediate feedback) by
// repainting its own root, and only reports to the caller once, when the
// learner leaves the result screen. The lesson screen then persists the real
// answers. Nothing is faked: every reported answer reflects a real submission.
//
// onFinish(result) where result = { mode, answers:[{questionId, correct, hint}],
//   total, correct, score, passed }.
export function quizRunner({ questions, mode = "practice", passScore = 0.8, onFinish }) {
  const root = h("div", { class: "quiz-runner" }, []);
  const items = Array.isArray(questions) ? questions.filter(Boolean) : [];

  if (items.length === 0) {
    root.append(
      h("p", { class: "empty-title" }, t("quiz.noQuestionsTitle")),
      h("p", { class: "empty-body" }, t("quiz.noQuestionsBody")),
    );
    return root;
  }

  const state = {
    index: 0,
    response: null,
    hintUsed: false,
    revealed: false,
    answers: [], // { questionId, correct, hint }
  };

  function setResponse(value) {
    state.response = value;
  }

  function paint() {
    if (state.index >= items.length) {
      root.replaceChildren(resultView());
      return;
    }
    root.replaceChildren(questionView(items[state.index]));
  }

  function questionView(question) {
    const graded = state.revealed ? grade(question, state.response) : null;
    const inputs = inputFor(question, graded);

    const feedback = state.revealed
      ? h("div", { class: `quiz-feedback is-${graded.correct ? "good" : "bad"}`, role: "status" }, [
        h("p", { class: "quiz-feedback-head" }, graded.correct ? t("quiz.correct") : t("quiz.wrong")),
        question.explanation ? h("p", {}, question.explanation) : null,
        !graded.correct && question.commonMistake
          ? h("p", { class: "quiz-feedback-mistake" }, t("quiz.mistakePrefix", { m: question.commonMistake }))
          : null,
      ])
      : null;

    // Choice-style questions gate "Check" on a selection (clicking an option
    // repaints, so the button refreshes). Text questions don't repaint on every
    // keystroke to preserve focus, so we leave Check enabled for them.
    const needsSelection = ["multiple-choice", "predict-output", "multiple-select", "true-false"].includes(question.type);
    const hasSelection = Array.isArray(state.response)
      ? state.response.length > 0
      : state.response != null && state.response !== "";
    const canCheck = needsSelection ? hasSelection : true;
    const isLast = state.index === items.length - 1;

    const controls = state.revealed
      ? [button({ label: isLast ? t("quiz.seeResults") : t("quiz.nextQuestion"), onclick: next })]
      : [
        question.hint && !state.hintUsed
          ? button({ label: t("quiz.showHint"), variant: "quiet", onclick: showHint })
          : null,
        button({ label: t("quiz.check"), onclick: check, disabled: !canCheck }),
      ];

    return h("div", { class: "quiz-question" }, [
      h("div", { class: "quiz-progress-line" }, [
        h("span", { class: "quiz-count" }, t("quiz.countOf", { i: state.index + 1, n: items.length })),
        badge({ label: modeLabel(mode), tone: mode === "mastery" ? "violet" : "info" }),
      ]),
      h("p", { class: "quiz-prompt" }, question.prompt),
      question.code ? codeBlock({ code: question.code }) : null,
      question.template ? codeBlock({ code: question.template, caption: t("lesson.reviewSyntax") }) : null,
      state.hintUsed && question.hint && !state.revealed
        ? h("p", { class: "quiz-hint", role: "note" }, question.hint)
        : null,
      inputs,
      h("div", { class: "quiz-controls" }, controls.filter(Boolean)),
      feedback,
    ]);
  }

  function inputFor(question, graded) {
    const disabled = state.revealed;
    switch (question.type) {
      case "multiple-choice":
      case "predict-output":
        return choiceList(question.options || [], disabled, graded, false);
      case "multiple-select":
        return choiceList(question.options || [], disabled, graded, true);
      case "true-false":
        return choiceList([t("quiz.optTrue"), t("quiz.optFalse")], disabled, graded, false, true);
      case "code-completion":
      case "fill-code":
      case "short-answer":
      case "find-bug":
        return textInput(question, disabled);
      default:
        return h("p", { class: "quiz-hint" }, t("quiz.unsupported"));
    }
  }

  function choiceList(options, disabled, graded, multi, boolMode = false) {
    // A group of toggle buttons (aria-pressed) rather than a radiogroup: each
    // option is a focusable button with a text name and pressed state, which is
    // a reliable, color-independent pattern across screen readers.
    return h("ul", { class: "quiz-options", role: "group", "aria-label": t("quiz.optionsLabel") }, options.map((label, i) => {
      const value = boolMode ? i === 0 : i;
      const selected = multi
        ? Array.isArray(state.response) && state.response.includes(value)
        : state.response === value || (boolMode && state.response === value);
      let tone = "";
      if (graded) {
        const correctValue = graded.expected;
        const isCorrect = boolMode ? value === correctValue
          : multi ? Array.isArray(correctValue) && correctValue.includes(value)
            : i === correctValue;
        if (isCorrect) tone = " is-correct";
        else if (selected) tone = " is-wrong";
      } else if (selected) {
        tone = " is-selected";
      }
      return h("li", {}, [
        h("button", {
          type: "button",
          class: `quiz-option${tone}`,
          disabled: disabled || undefined,
          "aria-pressed": selected ? "true" : "false",
          onclick: () => {
            if (disabled) return;
            if (multi) {
              const current = Array.isArray(state.response) ? [...state.response] : [];
              const at = current.indexOf(value);
              if (at === -1) current.push(value); else current.splice(at, 1);
              setResponse(current);
            } else {
              setResponse(value);
            }
            paint();
          },
        }, String(label)),
      ]);
    }));
  }

  function textInput(question, disabled) {
    const field = h("input", {
      class: "quiz-input",
      type: "text",
      value: typeof state.response === "string" ? state.response : "",
      disabled: disabled || undefined,
      "aria-label": t("quiz.answerAria"),
      autocomplete: "off",
      spellcheck: "false",
      oninput: (event) => setResponse(event.target.value),
    });
    return h("div", { class: "quiz-input-wrap" }, [field]);
  }

  function showHint() {
    state.hintUsed = true;
    paint();
  }

  function check() {
    const question = items[state.index];
    const result = grade(question, state.response);
    state.answers.push({
      questionId: question.id,
      correct: result.correct,
      hint: state.hintUsed,
      xp: question.xp || 0,
      skillId: question.skillId,
    });
    state.revealed = true;
    paint();
  }

  function next() {
    state.index += 1;
    state.response = null;
    state.hintUsed = false;
    state.revealed = false;
    paint();
  }

  function resultView() {
    const summary = masteryResult(state.answers, passScore);
    const isMastery = mode === "mastery";
    const passed = isMastery ? summary.passed : true;

    const headline = isMastery
      ? (passed ? t("quiz.masteryPassed") : t("quiz.masteryFailed"))
      : t("quiz.stageComplete");

    const report = () => onFinish && onFinish({
      mode,
      answers: state.answers.map(({ questionId, correct, hint, xp, skillId }) => ({ questionId, correct, hint, xp, skillId })),
      total: summary.total,
      correct: summary.correct,
      score: summary.score,
      passed,
    });

    const retry = () => {
      // Report the real attempt first (so the data is recorded), then the
      // lesson screen re-renders a fresh runner for another try.
      report();
    };

    const continueLabel = isMastery
      ? (passed ? t("quiz.completeLesson") : t("quiz.tryAgain"))
      : t("quiz.continue");

    return h("div", { class: `quiz-result is-${passed ? "good" : "bad"}` }, [
      h("p", { class: "quiz-result-head" }, headline),
      h("p", { class: "quiz-result-score" }, t("quiz.scoreLine", { c: summary.correct, t: summary.total })),
      isMastery && !passed
        ? h("p", { class: "quiz-result-note" }, t("quiz.needToPass", { n: Math.ceil(passScore * summary.total) }))
        : null,
      h("div", { class: "quiz-controls" }, [
        button({ label: continueLabel, onclick: isMastery && !passed ? retry : report }),
      ]),
    ]);
  }

  paint();
  return root;
}

function modeLabel(mode) {
  if (mode === "mastery") return t("quiz.modeMastery");
  if (mode === "quiz") return t("quiz.modeQuiz");
  return t("quiz.modePractice");
}
