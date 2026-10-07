import { selectSkillTree } from "../state/selectors.js";
import { sectionHeader } from "../ui/components/chrome.js";
import { skillLegend } from "../ui/components/skill-legend.js";
import { skillNode } from "../ui/components/skill-node.js";
import { h } from "../ui/dom.js";
import { t } from "../content/i18n/index.js";

export default function render(root, ctx) {
  const tree = selectSkillTree(ctx.store.getState());
  root.replaceChildren(h("div", { class: "app-content" }, [
    h("header", { class: "page-head" }, [
      h("p", { class: "kicker" }, t("learn.kicker")),
      h("h1", {}, t("learn.title")),
      h("p", { class: "lede" }, t("learn.intro")),
    ]),
    skillLegend(),
    ...tree.groups.map((group) => (
      h("section", { class: "skill-group", "aria-labelledby": `group-${group.id}` }, [
        sectionHeader({ id: `group-${group.id}`, title: group.title }),
        h("div", { class: "skill-grid" }, group.skills.map((skill) => (
          skillNode(skill, { href: `#/learn/${encodeURIComponent(skill.id)}` })
        ))),
      ])
    )),
  ]));
}
