import { L, t } from "./i18n/index.js";

// Onboarding steps. Structural fields (id, key, type, option ids, minutes) stay
// language-neutral; learner-facing text is stored as localized leaves and
// resolved at read time, so English can be added later without edits here.
export const onboardingSteps = [
  {
    id: "name",
    title: { bn: "আপনাকে কী নামে ডাকব?" },
    sub: { bn: "এই নামটি শুধু এই ডিভাইসে থাকবে।" },
    type: "name",
  },
  {
    id: "level",
    title: { bn: "আপনি কতটুকু JavaScript জানেন?" },
    sub: { bn: "এটি আপনার শুরুর অবস্থান ঠিক করবে।" },
    type: "choice",
    key: "selfLevel",
    options: [
      { id: "brand-new", label: { bn: "একদম নতুন" }, meta: { bn: "HTML ও CSS জানি, JavaScript খুব কম" } },
      { id: "basics", label: { bn: "কিছু বেসিক জানি" }, meta: { bn: "ভেরিয়েবল, ফাংশন ও অ্যারে" } },
      { id: "comfortable", label: { bn: "স্বচ্ছন্দ" }, meta: { bn: "ইতিমধ্যেই JavaScript লিখি" } },
      { id: "advanced", label: { bn: "অ্যাডভান্সড" }, meta: { bn: "ভাষার খুঁটিনাটি ও কঠিন বাগ" } },
    ],
  },
  {
    id: "goal",
    title: { bn: "আপনার লক্ষ্য কী?" },
    sub: { bn: "এটি আপনি প্রথমে কোন পথ দেখবেন তা ঠিক করে।" },
    type: "choice",
    key: "goal",
    options: [
      { id: "frontend", label: { bn: "ফ্রন্টএন্ড ডেভেলপার হওয়া" }, meta: { bn: "একটি ধারাবাহিক পথ" } },
      { id: "react", label: { bn: "React-এর প্রস্তুতি" }, meta: { bn: "JavaScript থেকে সেতুবন্ধন" } },
      { id: "interviews", label: { bn: "ইন্টারভিউতে ভালো করা" }, meta: { bn: "অনুশীলন ও ব্যাখ্যা" } },
      { id: "improve", label: { bn: "শুধু উন্নতি করা" }, meta: { bn: "একটি উন্মুক্ত পথ" } },
    ],
  },
  {
    id: "time",
    title: { bn: "প্রতিদিন কত সময়?" },
    sub: { bn: "এটি পরে আপনার দৈনিক মিশনের আকার ঠিক করবে।" },
    type: "choice",
    key: "daily",
    options: [
      { id: "10", label: { bn: "10 মিনিট" }, meta: { bn: "হালকা" }, minutes: 10 },
      { id: "30", label: { bn: "30 মিনিট" }, meta: { bn: "ধারাবাহিক" }, minutes: 30 },
      { id: "60", label: { bn: "1 ঘণ্টা" }, meta: { bn: "মনোযোগী" }, minutes: 60 },
      { id: "open", label: { bn: "যত সময় লাগে" }, meta: { bn: "কোনো দৈনিক সীমা নেই" }, minutes: null },
    ],
  },
  {
    id: "difficulty",
    title: { bn: "পছন্দের কঠিনতা?" },
    sub: { bn: "এটি পরে বদলাতে পারবেন।" },
    type: "choice",
    key: "difficulty",
    options: [
      { id: "easy", label: { bn: "সহজ" }, meta: { bn: "বেশি হিন্ট" } },
      { id: "intermediate", label: { bn: "ভারসাম্যপূর্ণ" }, meta: { bn: "মাঝামাঝি" } },
      { id: "advanced", label: { bn: "চ্যালেঞ্জিং" }, meta: { bn: "কম হিন্ট" } },
      { id: "adaptive", label: { bn: "অ্যাডাপটিভ" }, meta: { bn: "প্রস্তাবিত" } },
    ],
  },
];

export function optionLabel(stepId, optionId) {
  const step = onboardingSteps.find((item) => item.id === stepId);
  const option = step?.options?.find((item) => item.id === optionId);
  return option ? L(option.label) : t("profile.notSet");
}
