import { selectDashboard, selectReviewQueue } from "../state/selectors.js";
import { badge } from "../ui/components/badge.js";
import { button } from "../ui/components/button.js";
import { card } from "../ui/components/card.js";
import { sectionHeader } from "../ui/components/chrome.js";
import { statChip, xpIndicator } from "../ui/components/indicators.js";
import { missionList } from "../ui/components/mission-list.js";
import { weaknessList } from "../ui/components/weakness-list.js";
import { h } from "../ui/dom.js";
import { t } from "../content/i18n/index.js";

function statusCard(view) {
  const level = view.level;
  const remaining = level.nextAt == null ? null : level.nextAt - level.total;
  const maxed = remaining == null;
  return card({
    labelledBy: "status-title",
    children: [
      sectionHeader({ id: "status-title", kicker: t("dashboard.statusKicker"), title: level.name }),
      h("div", { class: "stat-chips" }, [
        statChip({ label: t("dashboard.statLevel"), value: `${level.level}` }),
        statChip({ label: t("dashboard.statXp"), value: `${level.total}` }),
        statChip({ label: t("dashboard.statStreak"), value: view.streakLabel }),
      ]),
      xpIndicator({
        value: maxed ? 1 : level.total,
        min: maxed ? 0 : level.floorXp,
        max: maxed ? 1 : level.nextAt,
        detail: maxed ? t("dashboard.topLevel") : t("dashboard.nextLevel"),
        label: maxed ? t("dashboard.xpTotal", { n: level.total }) : t("dashboard.xpToGo", { n: remaining }),
        tone: "accent",
      }),
    ],
  });
}

function missionCard(view) {
  return card({
    labelledBy: "mission-title",
    children: [
      sectionHeader({ id: "mission-title", title: t("dashboard.missionTitle") }),
      missionList({
        mission: view.mission,
        empty: {
          title: t("dashboard.missionEmptyTitle"),
          body: t("dashboard.missionEmptyBody"),
        },
      }),
    ],
  });
}

function continueCard(view) {
  // Points at the learner's real position: a lesson in progress resumes where
  // they left off, otherwise the first available skill's lesson starts fresh.
  const cont = view.continueLesson;
  const body = cont
    ? h("p", { class: "lede" }, cont.resume
      ? t("dashboard.continueResume", { title: cont.title })
      : t("dashboard.continueNext", { title: cont.title }))
    : h("p", { class: "lede" }, t("dashboard.continueEmpty"));
  return card({
    labelledBy: "continue-title",
    children: [
      sectionHeader({ id: "continue-title", title: t("dashboard.continueTitle") }),
      body,
      button({
        label: cont ? (cont.resume ? t("dashboard.resumeLesson") : t("dashboard.startLesson")) : t("dashboard.openTree"),
        href: cont ? `#/lesson/${encodeURIComponent(cont.lessonId)}` : "#/learn",
      }),
    ],
  });
}

function weaknessCard(view, ctx) {
  return card({
    labelledBy: "weak-title",
    children: [
      sectionHeader({ id: "weak-title", title: t("dashboard.weakTitle") }),
      weaknessList({
        weaknesses: view.weaknesses,
        label: (id) => view.weaknesses.find((item) => item.skillId === id)?.title || id,
        empty: {
          title: t("dashboard.weakEmptyTitle"),
          body: t("dashboard.weakEmptyBody"),
        },
        onPractice: () => ctx.navigate("#/practice"),
      }),
    ],
  });
}

function snapshotCard(view) {
  const s = view.snapshot;
  const row = (label, value) => h("div", { class: "stat-row" }, [
    h("dt", {}, label),
    h("dd", {}, String(value)),
  ]);
  return card({
    labelledBy: "snapshot-title",
    children: [
      sectionHeader({ id: "snapshot-title", title: t("dashboard.snapshotTitle") }),
      h("dl", { class: "stat-list" }, [
        row(t("dashboard.snapshotXp"), s.xp),
        row(t("dashboard.snapshotQuestions"), s.questionsAnswered),
        row(t("dashboard.snapshotSkills"), s.skillsPracticed),
        row(t("dashboard.snapshotLessons"), s.lessonsCompleted),
      ]),
    ],
  });
}

function quickActions() {
  return card({
    labelledBy: "quick-title",
    children: [
      sectionHeader({ id: "quick-title", title: t("dashboard.quickTitle") }),
      h("div", { class: "action-grid" }, [
        button({ label: t("dashboard.browseSkills"), href: "#/learn", variant: "secondary", block: true }),
        button({ label: t("dashboard.openPractice"), href: "#/practice", variant: "secondary", block: true }),
        button({ label: t("dashboard.openPlayground"), href: "#/playground", variant: "secondary", block: true }),
        button({ label: t("dashboard.openDebug"), href: "#/debug", variant: "secondary", block: true }),
        button({ label: t("dashboard.openPredict"), href: "#/predict", variant: "secondary", block: true }),
        button({ label: t("dashboard.openProjects"), href: "#/projects", variant: "secondary", block: true }),
        button({ label: t("dashboard.openInterview"), href: "#/interview", variant: "secondary", block: true }),
      ]),
    ],
  });
}

function reviewCard(review) {
  return card({
    labelledBy: "review-title",
    children: [
      sectionHeader({ id: "review-title", title: t("dashboard.reviewTitle") }),
      review.count > 0
        ? h("p", { class: "lede" }, t("dashboard.reviewBody", { n: review.count }))
        : h("p", { class: "code-output-note" }, t("dashboard.reviewEmpty")),
      button({
        label: t("dashboard.startReview"),
        href: "#/review",
        variant: review.count > 0 ? "primary" : "secondary",
        disabled: review.count === 0,
      }),
    ],
  });
}

export default function render(root, ctx) {
  const view = selectDashboard(ctx.store.getState());
  const review = selectReviewQueue(ctx.store.getState());
  root.replaceChildren(h("div", { class: "app-content" }, [
    h("header", { class: "page-head" }, [
      h("h1", {}, `${view.greeting}, ${view.name}`),
      h("p", { class: "lede" }, t("dashboard.subtitle")),
    ]),
    statusCard(view),
    h("div", { class: "dashboard-grid" }, [
      missionCard(view),
      h("div", { class: "stack" }, [continueCard(view), weaknessCard(view, ctx)]),
    ]),
    h("div", { class: "dashboard-grid" }, [
      reviewCard(review),
      snapshotCard(view),
    ]),
    quickActions(),
  ]));
}
