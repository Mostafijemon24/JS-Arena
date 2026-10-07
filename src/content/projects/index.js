import { resolveContent } from "../i18n/index.js";

// Project briefs. Each project is a real build target with a goal, concrete
// requirements, concepts practiced (linked to real curriculum skills), and
// milestones the learner checks off as they complete them. Milestone state is
// stored per learner — completion is their own honest progress, never faked.
// Prose is localized; starter code stays real JavaScript.
const PROJECTS = [
  {
    id: "project.counter",
    difficulty: "beginner",
    title: { bn: "কাউন্টার অ্যাপ" },
    summary: { bn: "প্লাস/মাইনাস বোতাম দিয়ে একটি সংখ্যা বাড়ানো-কমানোর ছোট অ্যাপ।" },
    goal: { bn: "একটি সংখ্যা দেখান এবং দুটি বোতাম দিয়ে তা বাড়ানো ও কমানো যাক। রিসেট বোতামও থাকুক।" },
    skillIds: ["foundations.variables", "foundations.operators", "dom.events"],
    requirements: [
      { bn: "একটি count ভেরিয়েবল রাখুন যা শুরুতে 0।" },
      { bn: "'+' বোতামে ক্লিক করলে count 1 বাড়বে।" },
      { bn: "'−' বোতামে ক্লিক করলে count 1 কমবে।" },
      { bn: "প্রতিবার আপডেটের পর নতুন মান স্ক্রিনে দেখান।" },
    ],
    milestones: [
      { id: "state", label: { bn: "count ভেরিয়েবল ও UI তৈরি" } },
      { id: "increment", label: { bn: "বাড়ানো-কমানোর লজিক কাজ করছে" } },
      { id: "reset", label: { bn: "রিসেট বোতাম যোগ করা" } },
    ],
    starter: "let count = 0;\n\nfunction increment() {\n  // count 1 বাড়ান এবং UI আপডেট করুন\n}\n\nfunction decrement() {\n  // count 1 কমান এবং UI আপডেট করুন\n}",
    hints: [
      { bn: "প্রতিটি বোতামের জন্য একটি করে ফাংশন লিখে count পরিবর্তন করুন, তারপর টেক্সট আপডেট করুন।" },
    ],
    xp: 60,
  },
  {
    id: "project.calculator",
    difficulty: "beginner",
    title: { bn: "ক্যালকুলেটর" },
    summary: { bn: "যোগ, বিয়োগ, গুণ ও ভাগ করার একটি সাধারণ ক্যালকুলেটর।" },
    goal: { bn: "দুটি সংখ্যা ও একটি অপারেটর নিয়ে ফল হিসাব করে দেখান।" },
    skillIds: ["foundations.operators", "foundations.type-conversion", "control-flow.conditions"],
    requirements: [
      { bn: "দুটি সংখ্যা ইনপুট নিন।" },
      { bn: "+, −, ×, ÷ এর মধ্যে একটি অপারেটর বেছে নেওয়া যাক।" },
      { bn: "ইনপুট স্ট্রিংকে Number() দিয়ে সংখ্যায় রূপান্তর করুন।" },
      { bn: "শূন্য দিয়ে ভাগের ক্ষেত্রে সুন্দর বার্তা দেখান।" },
    ],
    milestones: [
      { id: "inputs", label: { bn: "ইনপুট ও অপারেটর নেওয়া" } },
      { id: "operations", label: { bn: "চারটি অপারেশন কাজ করছে" } },
      { id: "edge", label: { bn: "শূন্য দিয়ে ভাগ হ্যান্ডেল করা" } },
    ],
    starter: "function calculate(a, operator, b) {\n  const x = Number(a);\n  const y = Number(b);\n  // operator অনুযায়ী ফল ফেরত দিন\n}",
    hints: [
      { bn: "operator মেলাতে if/else বা switch ব্যবহার করুন।" },
    ],
    xp: 70,
  },
  {
    id: "project.todo",
    difficulty: "intermediate",
    title: { bn: "টু-ডু লিস্ট" },
    summary: { bn: "কাজ যোগ করা, সম্পন্ন চিহ্নিত করা ও মুছে ফেলার তালিকা।" },
    goal: { bn: "একটি অ্যারেতে কাজ জমা রাখুন এবং তা স্ক্রিনে তালিকা আকারে দেখান।" },
    skillIds: ["arrays-objects.arrays", "array-methods.map", "array-methods.filter", "dom.events"],
    requirements: [
      { bn: "কাজগুলো একটি অ্যারেতে রাখুন।" },
      { bn: "নতুন কাজ যোগ করা যাক।" },
      { bn: "একটি কাজ 'সম্পন্ন' চিহ্নিত করা যাক।" },
      { bn: "একটি কাজ মুছে ফেলা যাক।" },
    ],
    milestones: [
      { id: "add", label: { bn: "কাজ যোগ করা কাজ করছে" } },
      { id: "render", label: { bn: "অ্যারে থেকে তালিকা রেন্ডার করা" } },
      { id: "complete", label: { bn: "সম্পন্ন টগল করা" } },
      { id: "delete", label: { bn: "কাজ মুছে ফেলা" } },
    ],
    starter: "let todos = [];\n\nfunction addTodo(text) {\n  // todos অ্যারেতে নতুন কাজ যোগ করুন\n}\n\nfunction render() {\n  // todos থেকে তালিকা তৈরি করুন\n}",
    hints: [
      { bn: "মুছতে filter() আর তালিকা তৈরি করতে map() ব্যবহার করুন।" },
    ],
    xp: 90,
  },
  {
    id: "project.quiz",
    difficulty: "intermediate",
    title: { bn: "কুইজ অ্যাপ" },
    summary: { bn: "প্রশ্ন দেখিয়ে উত্তর যাচাই করে স্কোর গোনার অ্যাপ।" },
    goal: { bn: "কয়েকটি প্রশ্নের একটি অ্যারে নিয়ে একে একে দেখান এবং সঠিক উত্তরের স্কোর রাখুন।" },
    skillIds: ["arrays-objects.objects", "control-flow.conditions", "array-methods.map"],
    requirements: [
      { bn: "প্রতিটি প্রশ্ন একটি object হিসেবে রাখুন (prompt, options, answer)।" },
      { bn: "প্রশ্ন একে একে দেখান।" },
      { bn: "উত্তর সঠিক হলে স্কোর বাড়ান।" },
      { bn: "শেষে মোট স্কোর দেখান।" },
    ],
    milestones: [
      { id: "data", label: { bn: "প্রশ্নের ডেটা কাঠামো তৈরি" } },
      { id: "flow", label: { bn: "প্রশ্ন থেকে প্রশ্নে যাওয়া" } },
      { id: "score", label: { bn: "স্কোর গোনা ও দেখানো" } },
    ],
    starter: "const questions = [\n  { prompt: 'typeof 42?', options: ['number', 'string'], answer: 0 },\n];\nlet score = 0;\nlet index = 0;",
    hints: [
      { bn: "বর্তমান প্রশ্ন ট্র্যাক করতে একটি index ভেরিয়েবল রাখুন।" },
    ],
    xp: 100,
  },
  {
    id: "project.expense",
    difficulty: "intermediate",
    title: { bn: "খরচ ট্র্যাকার" },
    summary: { bn: "খরচ যোগ করে মোট ও বাকি টাকা হিসাব করার অ্যাপ।" },
    goal: { bn: "খরচের একটি তালিকা রাখুন এবং reduce দিয়ে মোট হিসাব করে দেখান।" },
    skillIds: ["arrays-objects.objects", "array-methods.reduce", "array-methods.filter"],
    requirements: [
      { bn: "প্রতিটি খরচ { title, amount } object হিসেবে রাখুন।" },
      { bn: "নতুন খরচ যোগ করা যাক।" },
      { bn: "reduce দিয়ে মোট খরচ হিসাব করুন।" },
      { bn: "ক্যাটাগরি বা পরিমাণ অনুযায়ী ফিল্টার করা যাক।" },
    ],
    milestones: [
      { id: "add", label: { bn: "খরচ যোগ করা" } },
      { id: "total", label: { bn: "reduce দিয়ে মোট হিসাব" } },
      { id: "filter", label: { bn: "তালিকা ফিল্টার করা" } },
    ],
    starter: "let expenses = [];\n\nfunction total() {\n  return expenses.reduce((sum, item) => sum + item.amount, 0);\n}",
    hints: [
      { bn: "মোট বের করতে reduce()-এ accumulator 0 থেকে শুরু করুন।" },
    ],
    xp: 110,
  },
  {
    id: "project.weather",
    difficulty: "advanced",
    title: { bn: "ওয়েদার ড্যাশবোর্ড" },
    summary: { bn: "নির্দিষ্ট ডেটা থেকে আবহাওয়ার তথ্য সাজিয়ে দেখানোর অ্যাপ।" },
    goal: { bn: "একটি object/অ্যারে ডেটা থেকে শহরভিত্তিক আবহাওয়া সুন্দরভাবে উপস্থাপন করুন।" },
    skillIds: ["arrays-objects.objects", "array-methods.map", "foundations.template-literals"],
    requirements: [
      { bn: "কয়েকটি শহরের আবহাওয়া ডেটা object আকারে রাখুন।" },
      { bn: "map দিয়ে প্রতিটি শহরের কার্ড তৈরি করুন।" },
      { bn: "template literal দিয়ে পরিপাটি টেক্সট বানান।" },
    ],
    milestones: [
      { id: "data", label: { bn: "ডেটা কাঠামো তৈরি" } },
      { id: "cards", label: { bn: "map দিয়ে কার্ড রেন্ডার" } },
      { id: "format", label: { bn: "template literal দিয়ে ফরম্যাট" } },
    ],
    starter: "const cities = [\n  { name: 'Dhaka', temp: 31, sky: 'Clear' },\n];\n\nfunction card(city) {\n  return `${city.name}: ${city.temp}°C`;\n}",
    hints: [
      { bn: "প্রতিটি কার্ডের টেক্সট template literal দিয়ে তৈরি করুন।" },
    ],
    xp: 120,
  },
  {
    id: "project.notes",
    difficulty: "advanced",
    title: { bn: "নোটস অ্যাপ" },
    summary: { bn: "নোট লেখা, সম্পাদনা, মুছে ফেলা ও সংরক্ষণের অ্যাপ।" },
    goal: { bn: "নোটগুলো একটি অ্যারেতে রাখুন এবং localStorage-এ সংরক্ষণ করুন।" },
    skillIds: ["arrays-objects.arrays", "array-methods.filter", "dom.local-storage"],
    requirements: [
      { bn: "নোট যোগ, সম্পাদনা ও মুছে ফেলা যাক।" },
      { bn: "নোটগুলো localStorage-এ সংরক্ষণ করুন।" },
      { bn: "পেজ রিলোড করলেও নোট থেকে যাক।" },
    ],
    milestones: [
      { id: "crud", label: { bn: "যোগ/সম্পাদনা/মুছে ফেলা" } },
      { id: "persist", label: { bn: "localStorage-এ সংরক্ষণ" } },
      { id: "restore", label: { bn: "রিলোডের পর পুনরুদ্ধার" } },
    ],
    starter: "let notes = JSON.parse(localStorage.getItem('notes') || '[]');\n\nfunction save() {\n  localStorage.setItem('notes', JSON.stringify(notes));\n}",
    hints: [
      { bn: "অ্যারেকে JSON.stringify দিয়ে সংরক্ষণ করুন, JSON.parse দিয়ে ফেরত আনুন।" },
    ],
    xp: 130,
  },
  {
    id: "project.crm",
    difficulty: "advanced",
    title: { bn: "মিনি CRM" },
    summary: { bn: "যোগাযোগ/কাস্টমার তালিকা খুঁজে ও সাজিয়ে দেখানোর অ্যাপ।" },
    goal: { bn: "কাস্টমারদের একটি তালিকা রাখুন এবং খোঁজা, সাজানো ও ফিল্টার করা যাক।" },
    skillIds: ["arrays-objects.objects", "array-methods.filter", "array-methods.sort", "array-methods.find"],
    requirements: [
      { bn: "প্রতিটি কাস্টমার object আকারে রাখুন (name, email, status)।" },
      { bn: "নাম দিয়ে খোঁজা যাক।" },
      { bn: "নাম বা স্ট্যাটাস অনুযায়ী সাজানো যাক।" },
      { bn: "স্ট্যাটাস অনুযায়ী ফিল্টার করা যাক।" },
    ],
    milestones: [
      { id: "list", label: { bn: "কাস্টমার তালিকা রেন্ডার" } },
      { id: "search", label: { bn: "খোঁজা কাজ করছে" } },
      { id: "sort", label: { bn: "সাজানো ও ফিল্টার করা" } },
    ],
    starter: "const customers = [\n  { name: 'Ada', email: 'ada@mail.com', status: 'active' },\n];\n\nfunction search(query) {\n  return customers.filter((c) => c.name.includes(query));\n}",
    hints: [
      { bn: "খুঁজতে filter() আর সাজাতে sort() ব্যবহার করুন।" },
    ],
    xp: 140,
  },
];

export const projects = PROJECTS;

const BY_ID = new Map(PROJECTS.map((p) => [p.id, p]));

export function projectById(id) {
  const project = BY_ID.get(id);
  return project ? resolveContent(project) : null;
}

export function rawProjectById(id) {
  return BY_ID.get(id) || null;
}
