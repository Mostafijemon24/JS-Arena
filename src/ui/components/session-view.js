import { h } from "../dom.js";
import { button } from "./button.js";
import { quizRunner } from "./quiz-runner.js";
import { sectionHeader } from "./chrome.js";
import { t } from "../../content/i18n/index.js";

// A reusable "run a set of questions" view used by Practice, Quiz, Review, and
// Interview. It renders a titled card with a back action and embeds the shared
// quiz runner, which owns the question-by-question flow and reports once via
// onFinish. This component is purely presentational; the caller decides what to
// do with the result (persist via the store, show a summary, etc.).
export function sessionView({ title, questions, mode = "practice", passScore = 0.8, onFinish, onBack, backLabel }) {
  return h("div", { class: "app-content narrow-page" }, [
    h("header", { class: "page-head session-head" }, [
      sectionHeader({ id: "session-title", title, level: 1 }),
      onBack
        ? button({ label: backLabel || t("practice.back"), variant: "quiet", onclick: onBack })
        : null,
    ]),
    h("section", { class: "card" }, [
      quizRunner({ questions, mode, passScore, onFinish }),
    ]),
  ]);
}
