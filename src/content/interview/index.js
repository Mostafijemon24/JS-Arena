import { resolveContent } from "../i18n/index.js";

// Interview Mode question bank. Same language-neutral schema as lesson
// questions (id, type, answer, code) with localized prose. These are concept +
// output + short-answer questions a beginner JS interview might ask, authored
// Bangla-first. The architecture supports a much larger bank later; this is a
// real starting set.
const QUESTIONS = [
  {
    id: "iv.scope.let-const",
    type: "multiple-choice",
    skillId: "foundations.variables",
    difficulty: "beginner",
    concept: "Scope (স্কোপ)",
    prompt: { bn: "কোন কীওয়ার্ড দিয়ে ঘোষণা করা ভেরিয়েবল ব্লক-স্কোপড নয়?" },
    options: ["let", "const", "var", "কোনোটিই নয়"],
    answer: 2,
    explanation: { bn: "var ফাংশন-স্কোপড, ব্লক-স্কোপড নয়। let ও const ব্লক-স্কোপড, তাই আধুনিক কোডে এগুলো ব্যবহার করা হয়।" },
    xp: 20,
  },
  {
    id: "iv.types.typeof-array",
    type: "multiple-choice",
    skillId: "foundations.data-types",
    difficulty: "beginner",
    concept: "Data Types (ডেটা টাইপ)",
    prompt: { bn: "typeof [] এর ফল কী?" },
    options: ["'array'", "'object'", "'list'", "'undefined'"],
    answer: 1,
    explanation: { bn: "অ্যারে আসলে object, তাই typeof [] হলো 'object'। অ্যারে চেনার জন্য Array.isArray() ব্যবহার করুন।" },
    xp: 20,
  },
  {
    id: "iv.equality.strict",
    type: "true-false",
    skillId: "foundations.operators",
    difficulty: "beginner",
    concept: "Equality (সমতা)",
    prompt: { bn: "0 == '' এর ফল true।" },
    answer: true,
    explanation: { bn: "== কোয়ের্সন করে: দুটোই 0-তে রূপান্তরিত হয়, তাই 0 == '' হলো true। এজন্যই === ব্যবহার করা নিরাপদ।" },
    xp: 20,
  },
  {
    id: "iv.predict.concat",
    type: "predict-output",
    skillId: "foundations.type-conversion",
    difficulty: "beginner",
    concept: "Coercion (কোয়ের্সন)",
    prompt: { bn: "নিচের কোডের আউটপুট কী?" },
    code: "console.log(1 + '2' + 3);",
    options: ["6", "'123'", "'15'", "NaN"],
    answer: 1,
    explanation: { bn: "বাম থেকে ডানে: 1 + '2' হয় '12' (স্ট্রিং জোড়া), এরপর '12' + 3 হয় '123'।" },
    xp: 20,
  },
  {
    id: "iv.predict.boolean",
    type: "predict-output",
    skillId: "foundations.type-conversion",
    difficulty: "intermediate",
    concept: "Falsy (ফলসি)",
    prompt: { bn: "নিচের কোডের আউটপুট কী?" },
    code: "console.log(Boolean(''));",
    options: ["true", "false", "''", "undefined"],
    answer: 1,
    explanation: { bn: "খালি স্ট্রিং একটি falsy মান, তাই Boolean('') হলো false।" },
    xp: 20,
  },
  {
    id: "iv.const.object",
    type: "true-false",
    skillId: "foundations.variables",
    difficulty: "intermediate",
    concept: "const (কনস্ট্যান্ট)",
    prompt: { bn: "const দিয়ে ঘোষিত একটি object-এর প্রপার্টি পরে বদলানো যায়।" },
    answer: true,
    explanation: { bn: "const শুধু বাইন্ডিং স্থির করে, মানের ভেতর নয়। তাই const obj = {}; obj.x = 1; বৈধ, কিন্তু obj = {} নয়।" },
    xp: 25,
  },
  {
    id: "iv.short.ternary",
    type: "short-answer",
    skillId: "foundations.operators",
    difficulty: "beginner",
    concept: "Operators (অপারেটর)",
    prompt: { bn: "যে অপারেটরটি 'শর্ত ? a : b' আকারে লেখা হয়, তার নাম কী? (ইংরেজিতে এক শব্দে লিখুন)" },
    answer: "ternary",
    aliases: ["conditional", "ternary operator"],
    explanation: { bn: "এটি ternary (conditional) অপারেটর: শর্ত সত্য হলে a, নয়তো b।" },
    xp: 25,
  },
  {
    id: "iv.predict.template",
    type: "predict-output",
    skillId: "foundations.template-literals",
    difficulty: "beginner",
    concept: "Template Literals (টেমপ্লেট লিটারেল)",
    prompt: { bn: "নিচের কোডের আউটপুট কী?" },
    code: "const n = 4;\nconsole.log(`${n * n}`);",
    options: ["'n * n'", "16", "8", "'16'"],
    answer: 1,
    explanation: { bn: "${n * n} মূল্যায়িত হয়ে 16 হয়; template literal তা স্ট্রিং হিসেবে ছাপায়, console.log দেখায় 16।" },
    xp: 20,
  },
  {
    id: "iv.types.undefined-null",
    type: "multiple-choice",
    skillId: "foundations.data-types",
    difficulty: "beginner",
    concept: "undefined vs null",
    prompt: { bn: "কোন বর্ণনাটি সঠিক?" },
    options: [
      { bn: "undefined মানে ইচ্ছাকৃত খালি, null মানে সেট করা হয়নি" },
      { bn: "null মানে ইচ্ছাকৃত খালি, undefined মানে সেট করা হয়নি" },
      { bn: "দুটো একই জিনিস" },
      { bn: "কোনোটিই আসল মান নয়" },
    ],
    answer: 1,
    explanation: { bn: "undefined = এখনো মান দেওয়া হয়নি; null = প্রোগ্রামার ইচ্ছাকৃতভাবে 'খালি' বসিয়েছেন।" },
    xp: 20,
  },
  {
    id: "iv.predict.increment",
    type: "predict-output",
    skillId: "foundations.operators",
    difficulty: "intermediate",
    concept: "Increment (ইনক্রিমেন্ট)",
    prompt: { bn: "নিচের কোডের আউটপুট কী?" },
    code: "let x = 5;\nconsole.log(x++);\nconsole.log(x);",
    options: ["5 তারপর 6", "6 তারপর 6", "5 তারপর 5", "6 তারপর 5"],
    answer: 0,
    explanation: { bn: "x++ পোস্ট-ইনক্রিমেন্ট: আগে বর্তমান মান 5 ফেরত দেয়, তারপর x হয় 6। তাই প্রথমে 5, পরে 6।" },
    xp: 25,
  },
  {
    id: "iv.short.strict-operator",
    type: "short-answer",
    skillId: "foundations.operators",
    difficulty: "beginner",
    concept: "Strict Equality (স্ট্রিক্ট ইকুয়ালিটি)",
    prompt: { bn: "টাইপ-রূপান্তর ছাড়াই মান ও টাইপ তুলনা করার অপারেটরটি লিখুন।" },
    answer: "===",
    aliases: ["strict equality"],
    explanation: { bn: "=== (strict equality) কোনো কোয়ের্সন ছাড়াই মান ও টাইপ উভয়ই মেলায়।" },
    xp: 20,
  },
  {
    id: "iv.types.nan",
    type: "true-false",
    skillId: "foundations.type-conversion",
    difficulty: "intermediate",
    concept: "NaN",
    prompt: { bn: "typeof NaN এর ফল 'number'।" },
    answer: true,
    explanation: { bn: "NaN মানে Not a Number, কিন্তু মজার ব্যাপার হলো এর টাইপ 'number'।" },
    xp: 25,
  },
];

export const interviewQuestions = QUESTIONS;

const BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));

export function interviewQuestionById(id) {
  const question = BY_ID.get(id);
  return question ? resolveContent(question) : null;
}

export function interviewQuestionsByIds(ids) {
  return (ids || []).map((id) => interviewQuestionById(id)).filter(Boolean);
}

export function rawInterviewQuestionById(id) {
  return BY_ID.get(id) || null;
}
