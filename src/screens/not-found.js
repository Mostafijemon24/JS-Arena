import { button } from "../ui/components/button.js";
import { card } from "../ui/components/card.js";
import { breadcrumbs, sectionHeader } from "../ui/components/chrome.js";
import { h } from "../ui/dom.js";
import { t } from "../content/i18n/index.js";

export default function render(root) {
  root.replaceChildren(h("div", { class: "app-content narrow-page" }, [
    breadcrumbs([
      { href: "#/", label: t("notFound.crumbHome") },
      { label: t("notFound.crumbMissing") },
    ]),
    h("header", { class: "page-head" }, [
      sectionHeader({ kicker: t("notFound.kicker"), title: t("notFound.title"), level: 1 }),
    ]),
    card({
      children: [
        h("p", { class: "lede" }, t("notFound.body")),
        button({ label: t("notFound.backHome"), href: "#/" }),
      ],
    }),
  ]));
}
