import { selectProgress, selectAchievements } from "../state/selectors.js";
import { card } from "../ui/components/card.js";
import { sectionHeader } from "../ui/components/chrome.js";
import { statChip } from "../ui/components/indicators.js";
import { meter } from "../ui/components/meter.js";
import { badge } from "../ui/components/badge.js";
import { emptyState } from "../ui/components/empty-state.js";
import { h } from "../ui/dom.js";
import { t } from "../content/i18n/index.js";

const DIST_ORDER = ["mastered", "completed", "in-progress", "available", "needs-review", "locked"];
const DIST_TONE = {
  mastered: "violet",
  completed: "good",
  "in-progress": "info",
  available: "accent",
  "needs-review": "bad",
  locked: "neutral",
};

function skillRow(item, tone) {
  return h("li", { class: "score-row" }, [
    h("span", { class: "score-row-title" }, item.title),
    meter({ value: item.score, min: 0, max: 100, label: t("learn.scoreAria", { n: item.score }), tone }),
    h("span", { class: "score-row-value" }, `${item.score}%`),
  ]);
}

function overallCard(view) {
  return card({
    children: [
      sectionHeader({ id: "progress-overall", title: t("progress.overall") }),
      h("div", { class: "stat-chips" }, [
        statChip({ label: t("progress.statLevel"), value: `${view.level.level}` }),
        statChip({ label: t("progress.statXp"), value: `${view.xp}` }),
        statChip({ label: t("progress.statStreak"), value: `${view.streak}` }),
      ]),
      h("dl", { class: "stat-list" }, [
        h("div", { class: "stat-row" }, [h("dt", {}, t("progress.statLessons")), h("dd", {}, String(view.lessonsCompleted))]),
        h("div", { class: "stat-row" }, [h("dt", {}, t("progress.statSkills")), h("dd", {}, String(view.skillsPracticed))]),
        h("div", { class: "stat-row" }, [h("dt", {}, t("progress.statQuestions")), h("dd", {}, String(view.questionsAnswered))]),
      ]),
    ],
  });
}

function accuracyCard(view) {
  return card({
    children: [
      sectionHeader({ id: "progress-accuracy", title: t("progress.accuracyTitle") }),
      view.accuracy == null
        ? h("p", { class: "code-output-note" }, t("progress.accuracyEmpty"))
        : h("div", {}, [
          h("p", { class: "quiz-result-score" }, t("progress.accuracyLine", { n: Math.round(view.accuracy * 100), count: view.accuracyCount })),
          meter({ value: Math.round(view.accuracy * 100), min: 0, max: 100, label: t("progress.accuracyTitle"), tone: "good" }),
        ]),
    ],
  });
}

function skillsCard(view) {
  return card({
    children: [
      sectionHeader({ id: "progress-strong", title: t("progress.strongTitle") }),
      view.strongest.length
        ? h("ul", { class: "score-list" }, view.strongest.map((s) => skillRow(s, "good")))
        : h("p", { class: "code-output-note" }, t("progress.strongEmpty")),
      sectionHeader({ id: "progress-weak", title: t("progress.weakTitle") }),
      view.weakest.length
        ? h("ul", { class: "score-list" }, view.weakest.map((s) => skillRow(s, "bad")))
        : h("p", { class: "code-output-note" }, t("progress.weakEmpty")),
    ],
  });
}

function distributionCard(view) {
  const total = Object.values(view.distribution).reduce((sum, n) => sum + n, 0) || 1;
  return card({
    children: [
      sectionHeader({ id: "progress-dist", title: t("progress.distributionTitle") }),
      h("ul", { class: "dist-list" }, DIST_ORDER.map((status) => {
        const count = view.distribution[status] || 0;
        return h("li", { class: "dist-row" }, [
          h("span", { class: "dist-label" }, t(`skillState.${status}`)),
          meter({ value: count, min: 0, max: total, label: t(`skillState.${status}`), tone: DIST_TONE[status] }),
          h("span", { class: "dist-value" }, String(count)),
        ]);
      })),
    ],
  });
}

function recentCard(view) {
  return card({
    children: [
      sectionHeader({ id: "progress-recent", title: t("progress.recentTitle") }),
      view.recent.length
        ? h("ul", { class: "activity-list" }, view.recent.map((s) => (
          h("li", { class: "activity-row" }, t("progress.recentLine", { mode: t(`mode.${s.mode}`), c: s.correct, t: s.total }))
        )))
        : h("p", { class: "code-output-note" }, t("progress.recentEmpty")),
    ],
  });
}

function achievementsCard(ach) {
  return card({
    children: [
      sectionHeader({ id: "progress-ach", title: t("achievements.title") }),
      h("p", { class: "lede" }, t("achievements.subtitle", { earned: ach.earnedCount, total: ach.total })),
      h("ul", { class: "achievement-grid" }, ach.list.map((a) => (
        h("li", { class: `achievement${a.earned ? " is-earned" : " is-locked"}` }, [
          h("span", { class: "achievement-title" }, a.title),
          h("span", { class: "achievement-body" }, a.earned ? a.body : t("achievements.locked")),
        ])
      ))),
    ],
  });
}

export default function render(root, ctx) {
  const view = selectProgress(ctx.store.getState());
  const ach = selectAchievements(ctx.store.getState());

  if (!view.hasActivity) {
    root.replaceChildren(h("div", { class: "app-content narrow-page" }, [
      h("header", { class: "page-head" }, [
        sectionHeader({ id: "progress-title", title: t("progress.title"), level: 1 }),
      ]),
      card({ children: [emptyState({ title: t("progress.emptyTitle"), body: t("progress.emptyBody") })] }),
      achievementsCard(ach),
    ]));
    return;
  }

  root.replaceChildren(h("div", { class: "app-content narrow-page" }, [
    h("header", { class: "page-head" }, [
      sectionHeader({ id: "progress-title", title: t("progress.title"), level: 1 }),
      h("p", { class: "lede" }, t("progress.subtitle")),
    ]),
    overallCard(view),
    accuracyCard(view),
    skillsCard(view),
    distributionCard(view),
    recentCard(view),
    achievementsCard(ach),
  ]));
}
