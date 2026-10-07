import { selectProjects, selectProject } from "../state/selectors.js";
import { startProject, toggleProjectMilestone } from "../state/actions.js";
import { button } from "../ui/components/button.js";
import { card } from "../ui/components/card.js";
import { badge } from "../ui/components/badge.js";
import { breadcrumbs } from "../ui/components/chrome.js";
import { codeBlock } from "../ui/components/code-block.js";
import { toggleField } from "../ui/components/fields.js";
import { meter } from "../ui/components/meter.js";
import { h } from "../ui/dom.js";
import { t } from "../content/i18n/index.js";

function statusBadge(project) {
  if (project.complete) return badge({ label: t("projects.completed"), tone: "good" });
  if (project.started) return badge({ label: t("projects.inProgress"), tone: "info" });
  return badge({ label: t("projects.notStarted"), tone: "neutral" });
}

function listView(store) {
  const view = selectProjects(store.getState());
  return h("div", { class: "app-content narrow-page" }, [
    h("header", { class: "page-head" }, [
      h("p", { class: "kicker" }, t("projects.kicker")),
      h("h1", {}, t("projects.title")),
      h("p", { class: "lede" }, t("projects.subtitle")),
    ]),
    h("ul", { class: "challenge-list" }, view.list.map((project) => (
      h("li", {}, [
        h("a", { class: "challenge-row", href: `#/projects/${encodeURIComponent(project.id)}` }, [
          h("div", { class: "challenge-row-main" }, [
            h("span", { class: "challenge-row-title" }, project.title),
            badge({ label: t(`difficulty.${project.difficulty}`), tone: "neutral" }),
          ]),
          h("div", { class: "challenge-row-meta" }, [
            statusBadge(project),
            h("span", { class: "challenge-row-sub" }, t("projects.progressLabel", { done: project.done, total: project.total })),
          ]),
        ]),
      ])
    ))),
  ]);
}

function detailView(store) {
  const id = ctxRef.params?.id;
  const project = selectProject(store.getState(), id);
  if (!project) {
    return h("div", { class: "app-content narrow-page" }, [
      breadcrumbs([{ label: t("nav.projects"), href: "#/projects" }, { label: t("projects.title") }]),
      card({ children: [h("p", { class: "empty-title" }, t("projects.notFound"))] }),
    ]);
  }

  const milestoneList = h("div", { class: "milestone-list" }, project.milestones.map((m) => (
    toggleField({
      id: `ms-${m.id}`,
      label: m.label,
      checked: m.done,
      onchange: (next) => store.dispatch(toggleProjectMilestone(project.id, m.id, next)),
    })
  )));

  return h("div", { class: "app-content narrow-page" }, [
    breadcrumbs([{ label: t("nav.projects"), href: "#/projects" }, { label: project.title }]),
    card({
      children: [
        h("div", { class: "practice-card-head" }, [
          h("h1", {}, project.title),
          badge({ label: t(`difficulty.${project.difficulty}`), tone: "neutral" }),
        ]),
        h("p", { class: "lede" }, project.summary),
        project.complete ? h("p", { class: "quiz-feedback is-good", role: "status" }, t("projects.completedBanner")) : null,

        h("h2", { class: "field-label" }, t("projects.goalLabel")),
        h("p", {}, project.goal),

        h("h2", { class: "field-label" }, t("projects.requirementsLabel")),
        h("ul", { class: "bullet-list" }, project.requirements.map((r) => h("li", {}, r))),

        project.skillLinks.length
          ? h("div", {}, [
            h("h2", { class: "field-label" }, t("projects.conceptsLabel")),
            h("div", { class: "chip-row" }, project.skillLinks.map((s) => (
              h("a", { class: "chip", href: `#/learn/${encodeURIComponent(s.id)}` }, s.title)
            ))),
          ])
          : null,

        h("h2", { class: "field-label" }, t("projects.milestonesLabel")),
        h("p", { class: "stat-row" }, t("projects.progressLabel", { done: project.done, total: project.total })),
        meter({ value: project.done, min: 0, max: Math.max(1, project.total), label: t("projects.progressLabel", { done: project.done, total: project.total }), tone: project.complete ? "good" : "accent" }),
        milestoneList,

        project.starter
          ? h("div", {}, [
            h("h2", { class: "field-label" }, t("projects.starterLabel")),
            codeBlock({ code: project.starter }),
          ])
          : null,

        project.hints.length
          ? h("div", {}, [
            h("h2", { class: "field-label" }, t("projects.hintsLabel")),
            h("ul", { class: "bullet-list" }, project.hints.map((hint) => h("li", {}, hint))),
          ])
          : null,

        h("div", { class: "action-row" }, [
          project.started
            ? null
            : button({ label: t("projects.start"), onclick: () => store.dispatch(startProject(project.id)) }),
          button({ label: t("projects.openPlayground"), href: `#/playground/${encodeURIComponent(project.id)}`, variant: "secondary" }),
        ].filter(Boolean)),
      ].filter(Boolean),
    }),
  ]);
}

let ctxRef = null;

export default function render(root, ctx) {
  ctxRef = ctx;
  const id = ctx.params?.id || null;
  root.replaceChildren(id ? detailView(ctx.store) : listView(ctx.store));
}
