import { optionLabel } from "../content/onboarding.js";
import { resetApp, updateSettings } from "../state/actions.js";
import { selectLearner, selectSnapshot, selectProjectStats, selectAchievements } from "../state/selectors.js";
import { badge } from "../ui/components/badge.js";
import { button } from "../ui/components/button.js";
import { card } from "../ui/components/card.js";
import { confirmReset } from "../ui/components/confirm-reset.js";
import { sectionHeader } from "../ui/components/chrome.js";
import { selectField, toggleField } from "../ui/components/fields.js";
import { h } from "../ui/dom.js";
import { t, LOCALES, localeName } from "../content/i18n/index.js";

function themeOptions() {
  return [
    { value: "dark", label: t("profile.themeDark") },
    { value: "light", label: t("profile.themeLight") },
    { value: "system", label: t("profile.themeSystem") },
  ];
}

function difficultyLabel(mode) {
  const key = `difficulty.${mode}`;
  const translated = t(key);
  return translated === key ? t("difficulty.adaptive") : translated;
}

function minutesLabel(value) {
  if (value === 10) return t("profile.min10");
  if (value === 30) return t("profile.min30");
  if (value === 60) return t("profile.min60");
  if (value == null) return t("profile.minOpen");
  return t("learn.minutes", { n: value });
}

function row(label, value) {
  return h("div", { class: "stat-row" }, [
    h("dt", {}, label),
    h("dd", {}, value),
  ]);
}

function statsCard(state) {
  const snapshot = selectSnapshot(state);
  const projects = selectProjectStats(state);
  return card({
    labelledBy: "profile-stats",
    children: [
      sectionHeader({ id: "profile-stats", title: t("profile.statsTitle") }),
      h("div", { class: "stat-chips" }, [
        h("div", { class: "stat-chip" }, [h("span", { class: "stat-chip-value" }, String(snapshot.lessonsCompleted)), h("span", { class: "stat-chip-label" }, t("profile.statLessons"))]),
        h("div", { class: "stat-chip" }, [h("span", { class: "stat-chip-value" }, String(snapshot.skillsPracticed)), h("span", { class: "stat-chip-label" }, t("profile.statSkills"))]),
        h("div", { class: "stat-chip" }, [h("span", { class: "stat-chip-value" }, String(projects.completedCount)), h("span", { class: "stat-chip-label" }, t("profile.statProjects"))]),
        h("div", { class: "stat-chip" }, [h("span", { class: "stat-chip-value" }, String(snapshot.xp)), h("span", { class: "stat-chip-label" }, t("profile.statXp"))]),
      ]),
      button({ label: t("profile.viewProgress"), href: "#/progress", variant: "secondary" }),
    ],
  });
}

function achievementsCard(state) {
  const ach = selectAchievements(state);
  return card({
    labelledBy: "profile-ach",
    children: [
      sectionHeader({ id: "profile-ach", title: t("profile.achievementsTitle") }),
      h("p", { class: "lede" }, t("profile.achievementsSummary", { earned: ach.earnedCount, total: ach.total })),
      ach.earnedCount === 0
        ? h("p", { class: "code-output-note" }, t("profile.achievementsNone"))
        : h("ul", { class: "achievement-grid" }, ach.list.filter((a) => a.earned).map((a) => (
          h("li", { class: "achievement is-earned" }, [
            h("span", { class: "achievement-title" }, a.title),
            h("span", { class: "achievement-body" }, a.body),
          ])
        ))),
    ],
  });
}

export default function render(root, ctx) {
  const state = ctx.store.getState();
  const profile = state.profile;
  const learner = selectLearner(state);
  const theme = selectField({
    id: "theme-choice",
    label: t("profile.theme"),
    value: state.settings.theme,
    options: themeOptions(),
    onchange: (event) => ctx.store.dispatch(updateSettings({ theme: event.target.value })),
  });
  const language = selectField({
    id: "language-choice",
    label: t("profile.language"),
    value: state.settings.locale || "bn",
    options: LOCALES.map((code) => ({ value: code, label: localeName(code) })),
    onchange: (event) => ctx.store.dispatch(updateSettings({ locale: event.target.value })),
  });
  root.replaceChildren(h("div", { class: "app-content narrow-page" }, [
    h("header", { class: "page-head profile-head" }, [
      h("div", { class: "avatar", "aria-hidden": "true" }, learner.initials),
      h("div", {}, [
        h("p", { class: "kicker" }, learner.level.name),
        h("h1", {}, profile?.displayName || learner.name),
        h("p", { class: "lede" }, t("profile.xpStreak", { xp: learner.level.total, streak: learner.streakLabel })),
      ]),
    ]),
    card({
      labelledBy: "profile-details",
      children: [
        sectionHeader({ id: "profile-details", title: t("profile.title") }),
        h("dl", { class: "stat-list" }, [
          row(t("profile.goal"), optionLabel("goal", profile?.goal)),
          row(t("profile.startingPoint"), optionLabel("level", profile?.selfLevel)),
          row(t("profile.dailyTime"), minutesLabel(profile?.dailyMinutes)),
          row(t("profile.difficulty"), badge({
            label: difficultyLabel(state.settings.difficultyMode),
            tone: "accent",
          })),
        ]),
      ],
    }),
    statsCard(state),
    achievementsCard(state),
    card({
      labelledBy: "profile-device",
      children: [
        sectionHeader({ id: "profile-device", title: t("profile.device") }),
        language.root,
        theme.root,
        toggleField({
          id: "motion-toggle",
          label: t("profile.reduceMotion"),
          checked: state.settings.reducedMotion === true,
          onchange: (value) => ctx.store.dispatch(updateSettings({ reducedMotion: value })),
        }),
        h("p", { class: "lede" }, t("profile.resetNote")),
        button({
          label: t("profile.reset"),
          variant: "danger",
          onclick: () => confirmReset(() => ctx.store.dispatch(resetApp())),
        }),
      ],
    }),
  ]));
}
