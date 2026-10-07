import { resolveContent } from "../i18n/index.js";

// Predict-Output activity items. The learner reads real JavaScript, predicts
// the console output, then the secure sandbox runs it so they can compare. Code
// and `expected` output are language-neutral; the explanation is localized.
// `expected` is the exact console output used for deterministic grading; the
// sandbox run shows the authentic result alongside it.
const ITEMS = [
  {
    id: "predict.variables.reassign",
    skillId: "foundations.variables",
    concept: "reassignment",
    code: "let score = 10;\nscore = score + 5;\nconsole.log(score);",
    expected: "15",
    explanation: { bn: "score শুরুতে 10, এরপর 10 + 5 অ্যাসাইন হয়ে 15 হয়।" },
    xp: 15,
  },
  {
    id: "predict.types.typeof-null",
    skillId: "foundations.data-types",
    concept: "typeof null",
    code: "console.log(typeof null);",
    expected: "object",
    explanation: { bn: "ভাষার একটি ঐতিহাসিক খামখেয়ালি: typeof null হলো 'object', 'null' নয়।" },
    xp: 15,
  },
  {
    id: "predict.operators.precedence",
    skillId: "foundations.operators",
    concept: "operator precedence",
    code: "console.log(2 + 3 * 4);",
    expected: "14",
    explanation: { bn: "গুণ যোগের আগে চলে, তাই 3 * 4 = 12, এরপর 2 + 12 = 14।" },
    xp: 15,
  },
  {
    id: "predict.operators.remainder",
    skillId: "foundations.operators",
    concept: "remainder",
    code: "console.log(10 % 3);",
    expected: "1",
    explanation: { bn: "% ভাগশেষ দেয়: 10 ÷ 3 = 3 ভাগশেষ 1।" },
    xp: 15,
  },
  {
    id: "predict.conversion.concat",
    skillId: "foundations.type-conversion",
    concept: "string + number",
    code: "console.log('5' + 3);",
    expected: "53",
    explanation: { bn: "এক পাশ স্ট্রিং হলে + জোড়া লাগায়, তাই '5' + 3 হয় '53'।" },
    xp: 15,
  },
  {
    id: "predict.conversion.number",
    skillId: "foundations.type-conversion",
    concept: "Number()",
    code: "console.log(Number('42') + 1);",
    expected: "43",
    explanation: { bn: "Number('42') আগে 42-তে রূপান্তর করে, এরপর 42 + 1 = 43।" },
    xp: 15,
  },
  {
    id: "predict.template.interpolate",
    skillId: "foundations.template-literals",
    concept: "interpolation",
    code: "const name = 'Ada';\nconsole.log(`Hi, ${name}!`);",
    expected: "Hi, Ada!",
    explanation: { bn: "${name} name-এর মান 'Ada' দিয়ে প্রতিস্থাপিত হয়।" },
    xp: 15,
  },
  {
    id: "predict.template.expression",
    skillId: "foundations.template-literals",
    concept: "expression in template",
    code: "console.log(`Sum: ${2 + 3}`);",
    expected: "Sum: 5",
    explanation: { bn: "${2 + 3} মূল্যায়িত হয়ে 5 হয়, তাই 'Sum: 5' ছাপে।" },
    xp: 15,
  },
];

export const predicts = ITEMS;

const BY_ID = new Map(ITEMS.map((item) => [item.id, item]));

export function predictById(id) {
  const item = BY_ID.get(id);
  return item ? resolveContent(item) : null;
}

export function rawPredictById(id) {
  return BY_ID.get(id) || null;
}

function normalize(value) {
  return String(value == null ? "" : value).trim().replace(/\s+/g, " ");
}

// Grades a predicted output against the expected output. Lenient on surrounding
// whitespace but otherwise exact. Pure and testable.
export function gradePredict(expected, predicted) {
  return normalize(expected) === normalize(predicted);
}
