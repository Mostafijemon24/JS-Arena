export const primaryNav = [
  { id: "dashboard", href: "#/", label: "Home", icon: "home" },
  { id: "learn", href: "#/learn", label: "Learn", icon: "learn" },
  { id: "practice", href: "#/practice", label: "Practice", icon: "practice" },
  { id: "progress", href: "#/progress", label: "Progress", icon: "progress" },
  { id: "profile", href: "#/profile", label: "Profile", icon: "profile" },
];

export const routes = [
  {
    id: "onboarding",
    pattern: /^\/onboarding$/,
    load: () => import("../screens/onboarding.js"),
    title: "Welcome",
  },
  {
    id: "dashboard",
    pattern: /^\/$/,
    load: () => import("../screens/dashboard.js"),
    title: "Home",
  },
  {
    id: "learn",
    pattern: /^\/learn$/,
    load: () => import("../screens/learn.js"),
    title: "Learn",
  },
  {
    id: "learn",
    pattern: /^\/learn\/([^/]+)$/,
    load: () => import("../screens/skill-detail.js"),
    title: "Skill",
    params: (path) => {
      const match = path.match(/^\/learn\/([^/]+)$/);
      return { skillId: match ? decodeURIComponent(match[1]) : "" };
    },
  },
  {
    id: "learn",
    pattern: /^\/lesson\/([^/]+)$/,
    load: () => import("../screens/lesson.js"),
    title: "Lesson",
    params: (path) => {
      const match = path.match(/^\/lesson\/([^/]+)$/);
      return { lessonId: match ? decodeURIComponent(match[1]) : "" };
    },
  },
  {
    id: "practice",
    pattern: /^\/practice$/,
    load: () => import("../screens/practice.js"),
    title: "Practice",
  },
  {
    id: "practice",
    pattern: /^\/quiz$/,
    load: () => import("../screens/quiz.js"),
    title: "Quiz",
  },
  {
    id: "practice",
    pattern: /^\/quiz\/([^/]+)$/,
    load: () => import("../screens/quiz.js"),
    title: "Quiz",
    params: (path) => {
      const match = path.match(/^\/quiz\/([^/]+)$/);
      return { skillId: match ? decodeURIComponent(match[1]) : "" };
    },
  },
  {
    id: "practice",
    pattern: /^\/playground$/,
    load: () => import("../screens/playground.js"),
    title: "Playground",
  },
  {
    id: "practice",
    pattern: /^\/playground\/([^/]+)$/,
    load: () => import("../screens/playground.js"),
    title: "Playground",
    params: (path) => {
      const match = path.match(/^\/playground\/([^/]+)$/);
      return { key: match ? decodeURIComponent(match[1]) : "" };
    },
  },
  {
    id: "practice",
    pattern: /^\/debug$/,
    load: () => import("../screens/debug.js"),
    title: "Debug Lab",
  },
  {
    id: "practice",
    pattern: /^\/debug\/([^/]+)$/,
    load: () => import("../screens/debug.js"),
    title: "Debug Lab",
    params: (path) => {
      const match = path.match(/^\/debug\/([^/]+)$/);
      return { id: match ? decodeURIComponent(match[1]) : "" };
    },
  },
  {
    id: "practice",
    pattern: /^\/predict$/,
    load: () => import("../screens/predict.js"),
    title: "Predict Output",
  },
  {
    id: "practice",
    pattern: /^\/review$/,
    load: () => import("../screens/review.js"),
    title: "Review",
  },
  {
    id: "practice",
    pattern: /^\/projects$/,
    load: () => import("../screens/projects.js"),
    title: "Projects",
  },
  {
    id: "practice",
    pattern: /^\/projects\/([^/]+)$/,
    load: () => import("../screens/projects.js"),
    title: "Projects",
    params: (path) => {
      const match = path.match(/^\/projects\/([^/]+)$/);
      return { id: match ? decodeURIComponent(match[1]) : "" };
    },
  },
  {
    id: "practice",
    pattern: /^\/interview$/,
    load: () => import("../screens/interview.js"),
    title: "Interview",
  },
  {
    id: "progress",
    pattern: /^\/progress$/,
    load: () => import("../screens/progress.js"),
    title: "Progress",
  },
  {
    id: "profile",
    pattern: /^\/profile$/,
    load: () => import("../screens/profile.js"),
    title: "Profile",
  },
];

export function parseHash(hash) {
  const bare = !hash || hash === "#" ? "/" : String(hash).replace(/^#/, "");
  const path = bare.split("?")[0] || "/";
  const withSlash = path.startsWith("/") ? path : `/${path}`;
  if (withSlash.length > 1 && withSlash.endsWith("/")) return withSlash.slice(0, -1);
  return withSlash;
}

export function guardPath(path, hasProfile) {
  if (!hasProfile && path !== "/onboarding") return "/onboarding";
  if (hasProfile && path === "/onboarding") return "/";
  return path;
}

export function matchRoute(path) {
  return routes.find((route) => route.pattern.test(path)) ?? null;
}
