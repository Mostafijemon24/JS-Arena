import { onboardingSteps } from "../content/onboarding.js";
import { createProfile } from "../state/actions.js";
import { button } from "../ui/components/button.js";
import { textField } from "../ui/components/fields.js";
import { h } from "../ui/dom.js";
import { L, t } from "../content/i18n/index.js";

const blank = () => ({
  step: 0,
  displayName: "",
  selfLevel: "",
  goal: "",
  daily: "",
  difficulty: "",
});

let draft = blank();
let mount = null;

export function resetOnboardingDraft() {
  draft = blank();
}

function currentStep() {
  return onboardingSteps[draft.step];
}

function choiceValue() {
  const step = currentStep();
  if (step.type === "name") return draft.displayName.trim();
  return draft[step.key];
}

function stepValid() {
  const step = currentStep();
  if (step.type === "name") {
    const name = draft.displayName.trim();
    return name.length >= 1 && name.length <= 40;
  }
  return Boolean(choiceValue());
}

function payload() {
  const time = onboardingSteps.find((step) => step.id === "time");
  const minutes = time.options.find((option) => option.id === draft.daily)?.minutes ?? null;
  return {
    displayName: draft.displayName.trim(),
    selfLevel: draft.selfLevel,
    goal: draft.goal,
    dailyMinutes: minutes,
    difficultyMode: draft.difficulty,
  };
}

function paint(options = {}) {
  if (!mount) return;
  mount.root.replaceChildren(view());
  if (options.focusTitle) document.getElementById("step-title")?.focus();
}

function move(nextStep) {
  draft.step = nextStep;
  paint({ focusTitle: true });
}

function finish() {
  if (!stepValid()) return;
  mount.ctx.store.dispatch(createProfile(payload()));
}

function view() {
  const step = currentStep();
  const last = draft.step === onboardingSteps.length - 1;
  return h("div", { class: "app-content narrow" }, [
    h("section", { class: "card onboard" }, [
      h("p", { class: "kicker" }, t("onboarding.stepOf", { n: draft.step + 1, total: onboardingSteps.length })),
      h("h1", { id: "step-title", tabindex: "-1" }, L(step.title)),
      h("p", { class: "lede" }, L(step.sub)),
      step.type === "name" ? nameField() : choiceField(step),
      h("div", { class: "dots", "aria-hidden": "true" }, onboardingSteps.map((item, index) => (
        h("span", { class: index <= draft.step ? "dot is-active" : "dot" })
      ))),
      h("div", { class: "onboard-actions" }, [
        button({
          label: t("onboarding.back"),
          variant: "secondary",
          disabled: draft.step === 0,
          onclick: () => move(draft.step - 1),
        }),
        button({
          id: "onboard-next",
          label: last ? t("onboarding.start") : t("onboarding.continue"),
          disabled: !stepValid(),
          onclick: () => (last ? finish() : move(draft.step + 1)),
        }),
      ]),
    ]),
  ]);
}

function syncNext() {
  const button = document.getElementById("onboard-next");
  if (button) button.disabled = !stepValid();
}

function nameField() {
  return textField({
    id: "display-name",
    label: t("onboarding.displayName"),
    value: draft.displayName,
    maxlength: "40",
    autocomplete: "nickname",
    autocapitalize: "words",
    oninput: (event) => {
      draft.displayName = event.target.value;
      syncNext();
    },
    onkeydown: (event) => {
      if (event.key === "Enter" && stepValid()) {
        event.preventDefault();
        move(draft.step + 1);
      }
    },
  }).root;
}

function choiceField(step) {
  return h("div", { class: "choices", role: "radiogroup", "aria-labelledby": "step-title" }, (
    step.options.map((option) => h("label", { class: "choice" }, [
      h("input", {
        type: "radio",
        name: step.key,
        value: option.id,
        checked: draft[step.key] === option.id,
        onchange: () => {
          draft[step.key] = option.id;
          syncNext();
        },
      }),
      h("span", { class: "choice-copy" }, [
        h("span", { class: "choice-label" }, L(option.label)),
        h("span", { class: "choice-meta" }, L(option.meta)),
      ]),
    ]))
  ));
}

export default function render(root, ctx) {
  mount = { root, ctx };
  root.replaceChildren(view());
}
