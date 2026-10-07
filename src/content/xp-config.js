// Centralized reward values. Engines read these; screens never hardcode XP.
export const XP_RULES = {
  lessonStage: 10, // completing a teaching stage (learn, example, visualize, review)
  lessonMastery: 40, // passing the mastery check
  quizCorrect: 15, // default per correct quiz item when the item has no xp
  reviewOnTime: 15,
};
