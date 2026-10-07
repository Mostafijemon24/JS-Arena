import { selectSkill } from "../state/selectors.js";
import { badge } from "../ui/components/badge.js";
import { button } from "../ui/components/button.js";
import { card } from "../ui/components/card.js";
import { breadcrumbs, sectionHeader } from "../ui/components/chrome.js";
import { emptyState } from "../ui/components/empty-state.js";
import { meter } from "../ui/components/meter.js";
import { skillStateMeta, difficultyLabel } from "../ui/components/skill-node.js";
import { h } from "../ui/dom.js";
import { t } from "../content/i18n/index.js";

function notFound(root) {
  document.title = `${t("skillDetail.notFoundTitle")} · JS Arena`;
  root.replaceChildren(h("div", { class: "app-content narrow-page" }, [
    breadcrumbs([{ label: t("nav.learn"), href: "#/learn" }, { label: t("skillDetail.notFoundCrumb") }]),
    card({
      labelledBy: "missing-skill",
      children: [
        sectionHeader({ id: "missing-skill", title: t("skillDetail.notFoundTitle") }),
        emptyState({
          title: t("skillDetail.notFoundTitle"),
          body: t("skillDetail.notFoundBody"),
        }),
        button({ label: t("skillDetail.back"), href: "#/learn", variant: "secondary" }),
      ],
    }),
  ]));
}

function prereqRow(item) {
  const meta = skillStateMeta(item.status);
  return h("li", { class: "prereq-row" }, [
    h("a", { class: "prereq-link", href: `#/learn/${encodeURIComponent(item.id)}` }, item.title),
    badge({ label: meta.label, tone: meta.tone }),
  ]);
}

export default function render(root, ctx) {
  const skill = selectSkill(ctx.store.getState(), ctx.params?.skillId);
  if (!skill) {
    notFound(root);
    return;
  }
  document.title = `${skill.title} · JS Arena`;
  const meta = skillStateMeta(skill.status);
  const locked = skill.status === "locked";
  const showScore = !locked && skill.score > 0;

  const overview = card({
    labelledBy: "skill-overview",
    children: [
      h("div", { class: "skill-detail-head" }, [
        h("h1", { id: "skill-overview", class: "skill-detail-title" }, skill.title),
        h("span", { class: "skill-node-badges" }, [
          badge({ label: meta.label, tone: meta.tone }),
          skill.isWeak ? badge({ label: t("learn.weak"), tone: "bad" }) : null,
        ]),
      ]),
      h("p", { class: "lede" }, skill.summary),
      h("p", { class: "skill-node-meta" }, [
        h("span", { class: "skill-node-diff" }, difficultyLabel(skill.difficulty)),
        h("span", { "aria-hidden": "true" }, "·"),
        h("span", {}, t("learn.minutes", { n: skill.estMinutes })),
      ]),
      showScore
        ? meter({ value: skill.score, min: 0, max: 100, label: t("learn.scoreAria", { n: Math.round(skill.score) }), tone: skill.isWeak ? "bad" : "good" })
        : null,
    ],
  });

  // When the skill has real lessons, the primary action starts the first one.
  // Otherwise the button stays honestly disabled with a note; locked skills
  // explain which prerequisite is missing. No dead buttons.
  const firstLesson = skill.hasLessons ? skill.lessonIds[0] : null;
  const startLabel = skill.status === "in-progress" ? t("skillDetail.resumeLesson") : t("skillDetail.startLesson");
  const action = card({
    labelledBy: "skill-action",
    children: [
      sectionHeader({ id: "skill-action", title: t("skillDetail.lessons") }),
      locked
        ? emptyState({
          title: t("skillDetail.lockedTitle"),
          body: skill.prerequisites.length
            ? t("skillDetail.lockedBodyWith", { list: skill.prerequisites.map((p) => p.title).join(", ") })
            : t("skillDetail.lockedBody"),
        })
        : skill.hasLessons
          ? null
          : emptyState({
            title: t("skillDetail.noLessonTitle"),
            body: t("skillDetail.noLessonBody"),
          }),
      h("div", { class: "action-row" }, [
        firstLesson && !locked
          ? button({ label: startLabel, href: `#/lesson/${encodeURIComponent(firstLesson)}`, block: true })
          : button({ label: startLabel, disabled: true, block: true }),
        button({ label: t("skillDetail.practiceSkill"), href: `#/quiz/${encodeURIComponent(skill.id)}`, variant: "secondary", block: true }),
      ]),
    ],
  });

  const children = [overview, action];

  if (skill.prerequisites.length) {
    children.push(card({
      labelledBy: "skill-prereqs",
      children: [
        sectionHeader({ id: "skill-prereqs", title: t("skillDetail.prerequisites") }),
        h("ul", { class: "prereq-list" }, skill.prerequisites.map(prereqRow)),
      ],
    }));
  }
  if (skill.related.length) {
    children.push(card({
      labelledBy: "skill-related",
      children: [
        sectionHeader({ id: "skill-related", title: t("skillDetail.related") }),
        h("ul", { class: "prereq-list" }, skill.related.map(prereqRow)),
      ],
    }));
  }

  root.replaceChildren(h("div", { class: "app-content narrow-page" }, [
    breadcrumbs([
      { label: t("nav.learn"), href: "#/learn" },
      { label: skill.groupTitle, href: "#/learn" },
      { label: skill.title },
    ]),
    ...children,
  ]));
}
