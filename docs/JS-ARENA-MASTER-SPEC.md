# JS Arena — Reference Audit, Product Specification, and Cursor Development Master Spec

Status: approved design source of truth for implementation.
Reference analyzed: `JS Arena (standalone).html` (bundled artifact, unpacked for this audit).
Implementation status: not started. Do not treat this document as code.

Conflict rule: keep the reference’s strongest visual ideas. When the reference and this specification disagree, this specification wins.

---

## A. Reference Audit

The attached file is a Claude artifact bundle, not a production app. A loader unpacks gzip assets, then mounts a single `DCLogic` React component inside a fake phone. React 18 UMD and a generated `dc-runtime` ship inside the bundle. All product data is hardcoded in one class. Nothing is persisted. The playground does not execute user code.

What is on screen today:

- Outer demo chrome: “JS ARENA · mobile”, theme pill, “↻ onboarding”.
- A 390×844 device bezel with a fake 9:41 status bar.
- Five destinations: Home, Learn, Practice, Progress, You.
- Drill-ins: onboarding, lesson, quiz, playground, debug lab, quick duel.
- One static lesson (Closures), three multiple-choice questions, one fake playground run, one debug “reveal solution”, one static duel.

### KEEP

- Dark-first developer palette and the existing light-theme token set.
- Amber accent `#ffc53d` with dark ink `#17140a`, used for the “JS” mark.
- Semantic colors: cyan for in progress, green for success, coral for weak or wrong, violet for quiz and battle.
- Typography pairing: Space Grotesk for UI, JetBrains Mono for code, labels, and stats.
- Compact brand lockup: amber rounded square, mono “JS”, wordmark “JS ARENA”.
- Five-item primary navigation. Do not replace it with a 19-item menu.
- Dashboard composition: greeting, streak, level, XP bar, today’s mission, continue card, weak areas.
- Skill grouping and node states: mastered, done, in progress, available, weak, locked.
- Lesson rhythm already visible: Learn, Example, Visualize, then practice.
- Quiz feedback that shows why, concept, and common mistake, not only correct or wrong.
- Practice hub as a grid of modes, with battle as a separate emphasized entry.
- Playground chrome: file tab, line numbers, Run, console, clear.
- Debug lab framing: category, broken code, XP, explanation of the bugs.
- Progress subsections: Skills, Activity, Badges, Ranks.
- Profile as an identity card: level, XP, streak, badges, battle record, settings rows.
- Short onboarding that captures level, goal, daily time, and difficulty.
- Restrained motion: `popIn`, `slideUp`, `pulseDot`, and `prefers-reduced-motion` support.
- Very subtle amber glow and hairline grid. Keep them quiet.

### IMPROVE

- Token usage. Many colors are hardcoded (`#e9ebef`, `#14171d`, `#6b7280`) instead of variables, so light mode does not actually restyle the page chrome.
- Skill tree. It is a wrapped chip list. It needs a real progression graph while keeping the same state colors.
- Lesson. One paragraph plus a static snippet. Turn it into the full Learn → Example → Visualize → Practice → Challenge → Review → Mastery Check flow without walls of text.
- Quiz. Three questions share one multiple-choice renderer. Keep the feedback panel. Add the required question types as data, not as new one-off screens.
- Playground. The editor is a styled static snippet and Run prints a canned console. Keep the chrome. Replace the fake run with isolated execution.
- Debug lab. “Reveal solution” skips Find → Understand → Fix → Explain. Keep the broken-code presentation.
- Battle. The “Live” duel is a still mock. Keep the score, timer, and question layout for a later realtime mode. MVP must not pretend a socket is connected.
- Weak areas and skill bars. The data shape is right. Wire them to real history and to a practice link.
- Onboarding. Choices are not saved and do not change the path. Persist them and use them as the initial learner profile.
- Gamification tone. Keep XP, streak, and badges. Replace decorative emoji with a small icon set. Do not inherit “Level 17” as the level model.
- Accessibility. Click targets exist, but focus rings, names, and non-color status are undefined.
- Spacing and radius. Values are ad hoc (8 through 46). Collapse them into the scale in section E.

### REBUILD

- Architecture. Leave the artifact runtime, `DCLogic`, inline-style render bag, and React UMD. MVP is HTML, CSS, and ES modules.
- Navigation. Boolean flags (`isDash`, `vQuiz`, `view`) become a real router.
- State. One `renderVals()` method that paints CSS from JavaScript becomes store, engines, and views.
- Content. Questions, missions, skills, leaderboard rows, and the lesson move out of the UI.
- Device frame. The product is a responsive application, not a phone screenshot.
- Level model. Six competency levels replace an inflated numeric level.
- Code execution. Canned console output is replaced by the sandbox in section K.
- Persistence. `localStorage` under a versioned key replaces in-memory demo state.

### REMOVE

- Bundler loader, thumbnail, and unpacking error sink.
- “· mobile” label, outer demo controls, fake status bar, and black device bezel.
- Prototype footnote: “Tap the skill tree → lesson → practice…”.
- React and `dc-runtime` as application dependencies.
- Hardcoded identity “Emon” as the only user. Demo copy may use a placeholder until the learner sets a name.
- Fake “Live” presence and a fake opponent score that updates from nothing.
- Canned playground output that does not come from the editor.
- Any question, lesson, or score literal inside a view component.

### ADD

Everything in sections 5–25 of the product command that the prototype only sketches or omits:

- Full curriculum and skill tree through Professional JavaScript.
- Remaining lesson stages, all quiz types, real playground, debug workflow, predict-output with stepping, visualizers.
- Adaptive difficulty, weakness detection, spaced review.
- Daily missions driven by rules, achievements with criteria, meaningful levels.
- Projects, interview mode, developer profile editing, settings that actually apply.
- Empty, loading, and error states.
- Light and dark themes that share one token system.
- Desktop and tablet layouts that are designed, not scaled phone UI.
- Content and progress schemas ready to move to an API later.

---

## B. Complete PRD

### Product vision

JS Arena is an interactive developer-learning platform. It trains people to become strong JavaScript developers through Learn → Practice → Challenge → Debug → Compete → Review → Master.

It is an original product. It does not copy the interface, branding, layout, or proprietary design of any existing learning or quiz product. The supplied artifact is the visual ancestor, not a template to clone.

### Goals

1. Take a learner from JavaScript beginner to frontend-ready JavaScript on an 8-week core track.
2. Make practice, debugging, and output prediction as important as reading.
3. Show honest skill evidence: accuracy, mastery, weaknesses, and review due dates.
4. Feel like a professional tool: fast, calm, dense enough for developers, usable on a phone for short sessions.
5. Ship an MVP that runs entirely in the browser and can later move to React, Node.js, PostgreSQL, WebSockets, and optional AI.

### Non-goals for MVP

- Accounts, passwords, servers, payments.
- Real multiplayer, matchmaking, or anti-cheat enforcement beyond local guards.
- A required AI tutor.
- React as the UI framework.
- Native apps.

### Users

| Persona | Needs | Product response |
| --- | --- | --- |
| Beginner | HTML/CSS, little or no JavaScript | Foundations first, more hints, shorter lessons, gentler defaults |
| Intermediate | Knows fundamentals, wants fluency | Array methods, DOM, async, fewer hints |
| Advanced | Studying language depth | Closures, `this`, prototypes, event loop, memory |
| Professional / interview | Job and interview readiness | Interview mode, debugging, performance, projects |

The same interface serves all four. Copy density, default hints, and starting skill availability change with the learner profile. The visual system does not.

### Use cases

1. A new learner finishes onboarding and lands on a dashboard that already knows their goal and daily time.
2. They open the skill tree, start the next available skill, and move through a lesson without a long article.
3. They answer a mixed quiz and read why the answer is right or wrong.
4. They run code in the playground and read console output or a thrown error.
5. They repair a broken function in Debug Lab and explain the bug category.
6. They predict `setTimeout` ordering and step through the event loop.
7. They complete today’s mission and see XP and streak update.
8. They return two days later and get a spaced review, not a reset path.
9. They open Interview Mode and leave with a weakness report.
10. They build a small project against acceptance checks.

### User stories

- As a beginner, I can start at Variables and see later skills locked until I am ready.
- As an intermediate learner, I can skip ahead only when a skill is available, not by URL-tampering the mastery record without a check.
- As any learner, I can see which skills are weak and start practice for the weakest one in one action.
- As any learner, I can change theme, reduced motion, daily goal, and difficulty, and those settings survive reload.
- As an interview candidate, I can take a timed mixed session and read a report by topic.
- As a future multiplayer user, I can recognize duel UI now, while MVP stays honest that the opponent is local.

### Functional requirements

FR-1. Primary navigation exposes Dashboard, Learn, Practice, Progress, and Profile.
FR-2. Learn contains the skill tree, the active lesson, and projects.
FR-3. Practice contains quiz, challenges, predict output, debug lab, playground, visualizers, and interview mode.
FR-4. Progress contains skills, activity, review queue, achievements, and leaderboard.
FR-5. Profile contains identity, battle record, and a path to settings.
FR-6. Every skill has exactly one of: locked, available, in progress, completed, mastered, needs review.
FR-7. A lesson instance follows Learn, Example, Visualize, Practice, Challenge, Review, Mastery Check.
FR-8. Quiz content is data. Views render by `type`. Supported types: multiple choice, multiple select, true/false, predict output, fill in the code, code completion, find the bug, rearrange code, match concept, short answer, timed question (a modifier, not a separate content type).
FR-9. After an answer, the UI shows the learner’s answer, the correct answer, why, concept, common mistake, optional hint already used, a related example, and a next practice link.
FR-10. Playground provides an editor with line numbers and highlighting, Run, Reset, console, clear, errors, shortcuts, challenge mode, and example loading.
FR-11. User JavaScript runs only in the isolated runner from section K.
FR-12. Debug Lab records bug category, attempts, time, hints used, final solution, and score.
FR-13. Predict Output accepts an ordered prediction, then offers a stepped execution visualization.
FR-14. Visualizers exist for scope, call stack, event loop, promises, async/await, closure, `this`, prototype chain, array methods, DOM tree, event propagation, and fetch lifecycle. Each can step.
FR-15. Difficulty bands: beginner, easy, intermediate, advanced, expert, master. The engine adjusts them from accuracy, speed, repeated mistakes, hints, challenge results, and topic mastery.
FR-16. Skill scores are visible and drive recommendations.
FR-17. Spaced review intervals are configurable. Default: day 1 learn, day 2 review, day 4 practice, day 7 challenge, day 14 mastery check.
FR-18. Gamification includes XP, level, streak, achievements, badges, skill rating, battle rating, and leaderboard scopes.
FR-19. Levels are the six named competency levels in section J.
FR-20. Daily missions are a small checklist with XP. Completing items advances achievement progress.
FR-21. Leaderboards support friends, global, weekly, monthly, battle, and skill-based scopes. MVP may show local and seeded rows, clearly labeled, and must not rank by time spent alone.
FR-22. Projects have requirements, acceptance criteria, skills, difficulty, hints, test cases, and evaluation.
FR-23. Interview mode runs question, answer, follow-up, coding, evaluation, weakness report.
FR-24. Settings and progress persist locally.
FR-25. Content files contain no DOM.

### Non-functional requirements

NFR-1. First load of the shell is usable without a network after assets are cached. MVP may use system fonts as a fallback if webfonts fail.
NFR-2. Theme switch does not reload the page.
NFR-3. Keyboard access to every action. Visible focus. Respect `prefers-reduced-motion` and an in-app reduced-motion setting.
NFR-4. Color is never the only status signal.
NFR-5. User code cannot read application state, tokens, or `localStorage`.
NFR-6. A run that does not finish is terminated and reported as a timeout.
NFR-7. Views stay free of business rules. Engines stay free of DOM.
NFR-8. Adding a question does not require editing a component.
NFR-9. The module boundaries can later become React components and HTTP resources without rewriting the engines.
NFR-10. No new runtime framework in the MVP.

---

## C. Information Architecture

Primary navigation stays at five items, matching the reference. Everything else is a child, a drill-in, or a utility.

```text
Dashboard
Learn
  Skill tree
  Lesson player
  Projects
    Project brief
Practice
  Quiz session
  Challenges
  Predict output
  Debug lab
  Playground
  Visualizers
  Interview mode
  Duel (local MVP, realtime later)
Progress
  Skills
  Activity
  Review queue
  Achievements
  Leaderboard
Profile
  Settings
Onboarding (first run and replay)
```

Desktop: left rail with the five primaries, plus context header. The rail does not list every module.

Tablet: same five, rail collapsed to icons with labels on hover or a top bar.

Mobile: bottom bar with the same five. Drill-ins hide the bar when the task needs the full height (quiz answer, playground, debug, interview coding) and show a top back control. Dashboard, lists, and progress keep the bar.

Utility, not navigation:

- Theme, streak, and level live in the app header.
- Daily mission is a dashboard card and a Progress detail, not a sixth tab.
- Search is deferred. Skill tree filter is enough for MVP.

Routes (hash router, no server):

| Route | Screen |
| --- | --- |
| `#/onboarding` | Onboarding |
| `#/` | Dashboard |
| `#/learn` | Skill tree |
| `#/learn/:skillId` | Skill detail |
| `#/lesson/:lessonId` | Lesson player |
| `#/practice` | Practice hub |
| `#/quiz` | Quiz setup |
| `#/quiz/:sessionId` | Quiz session |
| `#/challenges` | Challenge list |
| `#/challenges/:id` | Challenge in playground |
| `#/predict` | Predict list |
| `#/predict/:id` | Predict session |
| `#/debug` | Debug list |
| `#/debug/:id` | Debug session |
| `#/playground` | Playground |
| `#/visualize` | Visualizer index |
| `#/visualize/:id` | Visualizer |
| `#/interview` | Interview setup and session |
| `#/battle` | Local duel |
| `#/projects` | Project list |
| `#/projects/:id` | Project workspace |
| `#/progress` | Progress, tab via query `?tab=` |
| `#/missions` | Daily missions |
| `#/leaderboard` | Leaderboard |
| `#/profile` | Profile |
| `#/settings` | Settings |

Unknown hashes render a not-found state inside the shell, with a link home.

---

## D. Screen Inventory

Shared rules for every screen:

- States: loading skeleton, empty, error with retry, ready, and a disabled state for actions that are not yet allowed.
- Navigation: primary nav plus a back control on drill-ins. Back returns to the parent route, not a boolean memory flag.
- Data: views read selectors. They do not write `localStorage`.
- Responsive: desktop uses a content column with a right rail when a second column helps (mission, skill score, timer). Tablet drops the rail under the main column. Mobile is a single column.

### D1. Onboarding

- Purpose: set starting level, goal, daily minutes, difficulty, and display name.
- Layout: centered card, step label, title, one question, option list, progress dots, back and continue. Preserve the reference’s step rhythm.
- Components: `StepDots`, `ChoiceList`, `Button`.
- Interactions: one selection per step, continue disabled until a choice exists, final step writes the learner profile and opens the dashboard.
- States: incomplete step, complete step, last step label “Start learning”.
- Responsive: card max 440px. On small screens the card is full width with page padding.
- Data: `profiles/me`, curriculum entry skill id derived from level.

### D2. Dashboard

- Purpose: answer “what should I do today?”
- Layout: header with greeting, streak, level name, XP bar. Then today’s mission, continue card, weak areas. Desktop may place mission and continue side by side.
- Components: `StatChip`, `XpBar`, `MissionList`, `ContinueCard`, `WeaknessList`.
- Interactions: mission row opens the matching activity. Continue opens the current lesson. Weakness row opens targeted practice. “Review” opens the review queue.
- States: new user with an empty mission still shows the generated mission. No streak yet shows “Start your streak”.
- Data: profile, mission for the local date, next lesson, weakest three skills, xp snapshot.

### D3. Skill tree

- Purpose: show the path and what is unlocked.
- Layout: vertical track of groups. Desktop can show the track as a column with nodes in rows. Each node shows name and state. A legend uses text plus color.
- Groups, in order: Foundations, Control Flow, Functions, Arrays & Objects, Modern JavaScript, DOM, Browser APIs, Async JavaScript, Modules, Advanced JavaScript, Professional JavaScript.
- Components: `SkillTree`, `SkillNode`, `Legend`.
- Interactions: available, in progress, completed, mastered, and needs review open the skill. Locked nodes do not navigate and expose “Locked” to assistive tech.
- States: all six skill states. Empty is impossible after seed content loads. Error if content fails to parse.
- Data: skills, learner skill records.

### D4. Skill detail

- Purpose: summarize one skill before or between lessons.
- Layout: title, state, score, lesson list, recommended action.
- Components: `ScoreBar`, `List`, `Button`.
- Interactions: start or resume lesson, practice this skill, review if due.
- Data: one skill, its lessons, mastery record.

### D5. Lesson player

- Purpose: run one lesson through the seven stages.
- Layout: top bar with skill name, stage label, and progress. Body changes by stage. A single primary action advances. Code and diagrams sit above short copy. No long article.
- Stages: Learn (idea plus one interaction), Example (annotated snippet), Visualize (embedded mini visualizer or link), Practice (one or two questions), Challenge (harder item), Review (recall prompt), Mastery Check (gated questions).
- Components: `StageHeader`, `ProseBlock` (short), `CodeBlock`, `QuizRenderer`, `Button`.
- Interactions: next stage, hint, run example in playground, exit to skill tree with progress saved.
- States: in progress, stage complete, mastery passed, mastery failed with a review recommendation.
- Data: lesson document, attempt record.

### D6. Practice hub

- Purpose: choose a way to train.
- Layout: title, 2-column card grid on mobile, more columns on desktop. Cards: Quiz, Predict Output, Playground, Debug Lab, Challenges, Visualizers, Interview. A full-width duel card sits under them, using the violet emphasis from the reference, labeled as a local duel in MVP.
- Components: `ModeCard`, `BattleBanner`.
- Interactions: each card routes to its module.
- Data: none beyond static mode definitions and optional “recommended because closures are weak”.

### D7. Quiz setup and session

- Purpose: deliver a question set and teach from the result.
- Setup: topic, difficulty, length, timed toggle. Defaults from the adaptive engine.
- Session layout: index, type kicker, prompt, optional code, answer control, then feedback panel, then the primary button. Preserve the reference’s check-then-next pattern.
- Feedback panel: your answer, correct answer, why, concept, common mistake, hint if used, related example, next practice.
- Results: score, XP gained, skills touched, link to the weakest item in the set.
- Components: `QuizProgress`, `QuestionView`, `FeedbackPanel`, `Choice`, `CodeBlank`, `ReorderList`, `MatchGrid`.
- States: unanswered, selected, revealed, last question, empty bank for a filter.
- Data: question records, session attempt. UI does not embed question text.

### D8. Challenges

- Purpose: harder coding tasks than a quiz item.
- Layout: list with difficulty and skill, then the playground in challenge mode with the prompt docked.
- Interactions: run tests, reset starter code, submit for evaluation.
- Data: challenge documents, attempt, test results from the runner.

### D9. Code playground

- Purpose: a small developer tool.
- Layout: prompt column optional. Editor with gutter. Toolbar: Run, Reset, load example. Console below or beside on a wide screen. Errors styled as errors, not alerts.
- Interactions: Run (Ctrl or Cmd Enter), Reset confirms if the buffer is dirty, clear console, insert example.
- States: idle, running, success, runtime error, timeout, sandbox failure.
- Data: draft in `localStorage`, optional challenge id.

### D10. Debug lab

- Purpose: Find → Understand → Fix → Explain.
- Layout: category chip, prompt, broken code in the editor, test or expected behavior, hint control, explanation field, submit.
- Interactions: edit, run, request hint (costs score), submit fix, write a short explanation, reveal a model solution only after a submit or an explicit give-up.
- Tracked: category, attempts, elapsed time, hints, submitted source, score.
- Categories: syntax, logic, runtime, type, scope, async, DOM, API.
- Data: debug challenge, attempt.

### D11. Predict output

- Purpose: reason about execution before seeing it.
- Layout: code, ordered output builder or text lines, submit, then a stepper for the trace.
- Interactions: submit prediction, then next and previous step through the trace. Compare predicted lines with actual lines.
- Data: predict item with code, expected lines, and a trace script (data, not arbitrary explanation hidden in the view).

### D12. Visualizers

- Purpose: step through a concept.
- Layout: index of the twelve visualizers. Player: diagram, step controls, one-sentence caption, related lesson link.
- Interactions: first, previous, next, last. Keyboard arrows.
- Data: visualizer definition: frames with a caption and a structured diagram model. The player does not special-case each concept beyond a diagram renderer per family (stack, queue, object graph, tree, timeline).

### D13. Daily missions

- Purpose: a short daily contract.
- Layout: date, checklist, XP per item, completion state. Same row pattern as the dashboard.
- Interactions: open the activity, claim is automatic when the activity is completed.
- Data: generated mission set for the local day.

### D14. Progress

- Purpose: evidence of skill.
- Layout: segmented control as in the reference: Skills, Activity, Review, Achievements, Ranks. Skills are labeled bars. Activity is a 7-day strip plus a recent list. Review lists due items. Achievements and ranks can deep-link to their full screens.
- Data: skill scores, xp events, review queue, achievement states.

### D15. Achievements

- Purpose: professional milestones, not toys.
- Layout: grid. Locked items stay legible at reduced emphasis and say what is left.
- Data: achievement catalog plus unlock records.

### D16. Leaderboard

- Purpose: compare rating, not hours online.
- Layout: scope switcher: Friends, Global, Weekly, Monthly, Battle, Skill. Skill scope asks which skill. Rows show rank, name, level name, and the scope’s metric.
- MVP data: the local learner plus a clearly labeled sample board in settings or an empty friends list. Do not present sample humans as a live network.
- Empty friends: “Friends appear when accounts exist.”

### D17. Projects

- Purpose: build something with acceptance checks.
- List groups: Beginner (Counter, Todo, Calculator), Intermediate (Weather, Expense Tracker, Quiz App, Movie Search), Advanced (Kanban, Dashboard, API Client), Expert (Mini CRM, Realtime Dashboard, Advanced Application).
- Brief: requirements, acceptance criteria, skills, difficulty, hints, tests.
- Workspace: instructions plus playground or a DOM preview runner.
- Evaluation: pass and fail per criterion, then XP.
- Data: project documents, submission.

### D18. Interview mode

- Purpose: simulate a frontend JavaScript interview.
- Flow: question → answer → follow-up → coding → evaluation → weakness report.
- Topics available: fundamentals, functions, scope, closures, arrays, objects, DOM, promises, async/await, event loop, ES6+, browser, performance, coding.
- Layout: one prompt at a time, timer optional, coding step reuses the playground.
- Report: topic scores, repeated mistakes, recommended lessons.
- Data: interview script, session transcript in local storage.

### D19. Developer profile

- Purpose: a developer identity.
- Layout: avatar (initials or uploaded data URL), name, level name, XP, streak, skill scores, achievements, battle record, projects completed, learning stats (questions, accuracy, reviews). No cartoon frame.
- Interactions: edit name and avatar, open settings, open a project.
- Data: profile, aggregates from attempts.

### D20. Settings

- Purpose: control the product.
- Rows: theme (dark, light, system), daily goal, difficulty (including adaptive), sound (off in MVP if no sounds ship), reduced motion, review interval preset, reset progress with a typed confirm.
- Data: settings object. Reset clears the storage key and returns to onboarding.

### D21. Battle (MVP local)

- Purpose: practice the duel layout without a network.
- Layout: two scores, question index, timer, choices. Copy says “Local duel”, not “Live”.
- Opponent: a seeded profile that answers from a scripted accuracy. Results write a local battle record and battle rating.
- Data: question set, duel state, rating event.

### D22. Not found and fatal error

- Purpose: recover.
- Layout: short message inside the shell, link to dashboard, and a retry when the failure is content load.

---

## E. Design System

Evolve the reference tokens. Do not invent a second brand.

### Color

Dark is the developer default.

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| `--bg` | `#0a0b0e` | `#e9ebee` | App background |
| `--bg-2` | `#0e1014` | `#f4f5f7` | Sunken tracks, code gutters |
| `--surface` | `#14171d` | `#ffffff` | Cards |
| `--surface-2` | `#1a1e26` | `#f1f3f5` | Selected and inset |
| `--elev` | `#20252f` | `#ffffff` | Popovers |
| `--border` | `rgba(255,255,255,.08)` | `rgba(10,14,20,.10)` | Hairlines |
| `--border-strong` | `rgba(255,255,255,.15)` | `rgba(10,14,20,.16)` | Controls |
| `--text` | `#e9ebef` | `#141a22` | Primary text |
| `--muted` | `#99a0ab` | `#5a626d` | Secondary |
| `--faint` | `#6b7280` | `#8a929d` | Tertiary, locked |
| `--accent` | `#ffc53d` | `#e4a613` | Brand, primary button, current |
| `--accent-ink` | `#17140a` | `#1a1403` | Text on accent |
| `--info` | `#5ec8e8` | `#1f93bd` | In progress |
| `--good` | `#58cc86` | `#2f9d5b` | Success, mastered done |
| `--bad` | `#f06a4d` | `#d64a2c` | Error, weak |
| `--violet` | `#a99bff` | `#6a5bd6` | Quiz and duel accents |
| `--shadow` | `0 10px 30px rgba(0,0,0,.45)` | `0 10px 30px rgba(20,26,34,.14)` | Overlays only |

Page backdrop may keep a quiet amber radial glow and a 40px hairline grid at about 1.5% white in dark mode. Do not increase it.

Code syntax, from the reference playground:

| Token | Value | Use |
| --- | --- | --- |
| `--code-bg` | `#0b0d11` | Editor and snippets |
| `--code-text` | `#cdd3dc` | Default code |
| `--code-comment` | `#5c6370` | Comments |
| `--code-keyword` | `#c792ea` | Keywords |
| `--code-string` | `#c3e88d` | Strings |
| `--code-number` | `#f78c6c` | Numbers |
| `--code-name` | `#82aaff` | Identifiers and output values |

Status always pairs a color with a word or icon: Mastered, Done, In progress, Available, Needs review, Locked, Correct, Incorrect.

### Typography

- UI: `"Space Grotesk", system-ui, sans-serif`.
- Mono: `"JetBrains Mono", ui-monospace, monospace`.
- Scale: 11, 12, 13, 14, 15, 18, 22, 28. Kickers at 11px mono, tracking slightly open. Titles at 22 or 28, weight 600. Body 14 or 15, line-height 1.5. Code 12.5 or 13, line-height 1.6.
- Do not use a third family.

### Spacing

4, 8, 12, 16, 20, 24, 32, 40. Card padding 14 to 16. Page padding 16 on mobile, 24 on tablet, 32 on desktop. Section gap 16 to 20.

### Radius

- 8: mark, small controls.
- 10: icon buttons.
- 12: inputs and list rows.
- 16: cards.
- 999: pills.
- Phone bezel radii are not product radii.

### Shadow

One elevation shadow, used for dialogs and menus. Cards are separated with border, not stacked shadows.

### Buttons

- Primary: accent fill, accent-ink text, radius 12, height 40.
- Secondary: surface, strong border, text color.
- Quiet: no fill, muted text.
- Danger: bad border and text, used for reset.
- Disabled: surface-2, faint text, no pointer.
- Focus: 2px accent outline, 2px offset.

### Inputs

Height 40, radius 12, border strong, background surface. Error border uses `--bad` plus an error message. Labels sit above the field.

### Cards

Surface, 1px border, radius 16, padding 16. Interactive cards get a border-strong hover and a focus ring. They do not lift.

### Badges

Mono 11px, pill, quiet tint of the semantic color at low alpha, text in the semantic color. Examples: `PREDICT OUTPUT`, `LOGIC ERROR`, `WEEK 5`.

### Progress

Track `--bg-2`, height 6 or 8, radius 4. Fill uses the semantic color. Always expose a percentage as text.

### Modals

Centered, max 480px, surface, radius 16, shadow, backdrop `rgba(0,0,0,.55)`. Escape closes. Focus moves inside and returns on close.

### Tooltips

Only for icon-only controls. Delay 400ms. Also provide an accessible name so the tooltip is not required.

### Code blocks

`--code-bg`, radius 12, mono, horizontal scroll, optional gutter. Do not use a light code theme in dark mode.

### Motion

120 to 180ms ease-out for panels. No looping motion except a running indicator. Reduced motion removes transforms and animation.

---

## F. Component Architecture

Components render DOM. They receive data and callbacks. They do not import the store directly if a screen can pass props. Screens may subscribe to the store.

| Component | Responsibility |
| --- | --- |
| `AppShell` | Header, nav, route outlet, theme attribute |
| `Icon` | Inline SVG only, no emoji as UI |
| `Button`, `IconButton` | Actions |
| `Card`, `ModeCard` | Surfaces |
| `Kicker` | Mono label |
| `StatChip` | XP, streak, level |
| `XpBar`, `ScoreBar` | Meters with text |
| `ChoiceList` | Onboarding and single choice |
| `MissionList` | Checklist rows |
| `SkillTree`, `SkillNode`, `Legend` | Path |
| `StageHeader` | Lesson stage |
| `CodeBlock`, `Editor` | Read-only highlight and editable buffer |
| `ConsolePane` | Runner output |
| `QuestionView` | Switches on question type |
| `FeedbackPanel` | Post-answer teaching |
| `TracePlayer` | Predict and visualizer steps |
| `Dialog` | Confirm and short forms |
| `Tabs` | Progress and leaderboard scopes |
| `EmptyState`, `ErrorState`, `Skeleton` | Non-ready states |

Screen modules compose these. Engines are not components.

---

## G. Data Architecture

Storage key: `jsarena.v1`.

```json
{
  "version": 1,
  "profile": {},
  "settings": {},
  "skills": {},
  "lessons": {},
  "attempts": [],
  "reviews": [],
  "xpEvents": [],
  "achievements": {},
  "missions": {},
  "battles": [],
  "projects": {},
  "drafts": {},
  "interview": []
}
```

Models:

- Profile: `id`, `displayName`, `avatar` (initials or data URL), `createdAt`, `goal`, `selfLevel`, `dailyMinutes`, `timezone`.
- Settings: `theme` (`dark` | `light` | `system`), `difficultyMode` (`beginner` | `easy` | `intermediate` | `advanced` | `expert` | `master` | `adaptive`), `reducedMotion`, `reviewPreset`, `sound`.
- Skill record: `skillId`, `state`, `score` (0–100), `correct`, `wrong`, `hints`, `avgTimeMs`, `updatedAt`.
- Lesson record: `lessonId`, `stage`, `completedStages`, `masteryPassed`, `updatedAt`.
- Attempt: `id`, `kind` (`quiz` | `challenge` | `debug` | `predict` | `interview` | `project`), `contentId`, `skillId`, `correct`, `timeMs`, `hints`, `difficulty`, `xp`, `at`, plus kind-specific fields (`selected`, `source`, `explanation`, `tests`).
- Review item: `skillId`, `stage` (`learn` | `review` | `practice` | `challenge` | `mastery`), `dueAt`, `doneAt`.
- XP event: `at`, `amount`, `reason`, `skillId`.
- Achievement record: `id`, `unlockedAt`, `progress`.
- Mission day: `date`, `items[]` with `id`, `kind`, `target`, `progress`, `xp`, `done`.
- Battle: `id`, `mode`, `opponentId`, `correct`, `opponentCorrect`, `ratingBefore`, `ratingAfter`, `at`.
- Project submission: `projectId`, `status`, `checks[]`, `updatedAt`.
- Draft: `key`, `source`, `updatedAt`.

Selectors derive level, streak, weakness ranking, and mission completion. Derived values are not stored except as a cache that is rebuilt on load.

Migration: if `version` is missing or newer, do not crash. Unknown newer versions show an error. Older versions pass through a `migrate(data)` function.

Future API mapping, not built now: these objects become resources. Attempts append. Content is read-only from the server. The store’s `persist` and `load` functions are the only I/O boundary to replace.

---

## H. Content Architecture

Content lives in `src/content` as ES modules that export plain data. No functions that touch DOM. IDs are stable strings.

### Skill

```json
{
  "id": "foundations.variables",
  "track": "core",
  "group": "foundations",
  "title": "Variables",
  "summary": "Declare and bind values.",
  "order": 1,
  "prerequisites": [],
  "lessonIds": ["lesson.variables.intro"],
  "objective": "Choose let or const and predict a binding."
}
```

### Lesson

```json
{
  "id": "lesson.variables.intro",
  "skillId": "foundations.variables",
  "title": "let and const",
  "minutes": 8,
  "stages": {
    "learn": { "blocks": [] },
    "example": { "code": "", "notes": [] },
    "visualize": { "visualizerId": "scope" },
    "practice": { "questionIds": [] },
    "challenge": { "questionIds": [] },
    "review": { "prompt": "", "questionIds": [] },
    "mastery": { "questionIds": [], "passScore": 0.8 }
  }
}
```

Blocks are short: `{ "type": "text" | "code" | "callout", "body": "" }`. A learn stage should stay under about 80 words before an example.

### Question

```json
{
  "id": "q.eventloop.acb",
  "type": "predict-output",
  "topic": "event-loop",
  "skillId": "async.event-loop",
  "difficulty": "intermediate",
  "prompt": "What does this log, in order?",
  "code": "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nconsole.log('C');",
  "options": ["A B C", "A C B", "C A B", "B A C"],
  "answer": 1,
  "explanation": "Synchronous logs run first. The timeout callback runs after the stack clears.",
  "hint": "setTimeout does not run inside the current call stack.",
  "commonMistake": "Assuming a zero delay runs immediately.",
  "concept": "Event loop",
  "exampleId": "ex.eventloop.order",
  "xp": 20,
  "timeLimitSec": 45,
  "tags": ["async", "event-loop"],
  "objective": "Order synchronous logs ahead of a macrotask."
}
```

Type-specific fields:

- `multiple-choice`: `options[]`, `answer` index.
- `multiple-select`: `options[]`, `answer` index array.
- `true-false`: `answer` boolean.
- `predict-output`: `options` or `lines[]` expected.
- `fill-code` and `code-completion`: `template` with blanks, `answer` strings.
- `find-bug`: `code`, `answer` describing the fault, optional `patch`.
- `rearrange`: `fragments[]`, `answer` order.
- `match`: `pairs[]`.
- `short-answer`: `answer` normalized strings, accepted aliases.
- Timed: set `timeLimitSec`. Omit it for untimed.

`answer` is data used by the grader. The view may show it only after reveal.

### Debug challenge

```json
{
  "id": "debug.sum.off-by-one",
  "category": "logic",
  "skillId": "foundations.operators",
  "difficulty": "easy",
  "prompt": "Return the sum of an array.",
  "starter": "function sum(arr) {\n  let total;\n  for (let i = 0; i <= arr.length; i++) total += arr[i];\n  return total;\n}",
  "tests": [{ "call": "sum([1,2,3])", "expect": 6 }],
  "bugs": [
    { "summary": "total starts undefined, so the sum becomes NaN." },
    { "summary": "i <= arr.length reads past the end." }
  ],
  "hints": ["Initialize the accumulator.", "Check the loop bound."],
  "xp": 60
}
```

### Challenge and project

Challenge: `id`, `title`, `skillIds`, `difficulty`, `prompt`, `starter`, `tests[]`, `hints[]`, `xp`.

Project adds `requirements[]`, `acceptance[]` (each with a check id and a description), `tier` (`beginner` | `intermediate` | `advanced` | `expert`).

### Predict item

Question fields plus `trace`: an array of frames `{ "id", "caption", "stack", "queue", "output" }` for the stepper.

### Week map

| Week | Skills |
| --- | --- |
| 1 | Variables, data types, operators, type conversion, template literals |
| 2 | if/else, ternary, switch, loops, for, while, for...of |
| 3 | Functions, parameters, return, arrow functions, scope, callbacks, closures |
| 4 | Arrays, objects, destructuring, spread, rest |
| 5 | map, filter, reduce, find, some, every, sort |
| 6 | DOM selectors, manipulation, events, delegation, forms, localStorage |
| 7 | Promises, async/await, fetch, JSON, error handling, event loop |
| 8 | Modules, debugging, performance, a project, interview practice |

Seed the MVP with the full skill graph and at least one lesson plus a handful of questions for Weeks 1 and 5, including the reference’s closure, event-loop, `var` loop, and `map` items, rewritten as content records. Other weeks may ship as locked outline nodes with lessons marked `available: false` until content exists. Do not fake mastery.

---

## I. Learning Engine

Pure functions in `src/engine`. Given state and content, return the next state patch. No DOM.

### Progression

- A skill is `locked` while any prerequisite is not `completed` or `mastered`.
- The first skill in Foundations is `available` after onboarding.
- Opening a lesson sets the skill to `in progress`.
- Finishing the mastery check at or above `passScore` sets `completed`.
- `mastered` requires completed, score at least 90, and a later review passed.
- `needs review` overrides the badge when a review is due, without deleting completion.

Self-reported advanced learners may start with Foundations through Control Flow marked completed only if they pass a short placement check. Skipping without a check is not allowed.

### Mastery

Score for a skill is an exponential moving average of recent correctness, range 0–100.

- Correct: move toward 100.
- Wrong: move toward 0.
- Hint used: count as a weaker correct or a partial wrong, defined as 0.5 weight toward 0.
- Speed does not change the score by itself. It changes difficulty.

### Adaptive difficulty

Bands in order: beginner, easy, intermediate, advanced, expert, master.

Start band from onboarding. Adaptive mode then:

- Last 5 items at least 80% and fast (under half the time limit) and no hint: raise one band.
- Last 5 under 60%, or two repeats of the same mistake tag, or hints on 3 of 5: lower one band.
- Challenge failure lowers the next quiz band one step and schedules a practice review.
- Manual difficulty in settings pins the band until the learner returns to adaptive.

### Weakness detection

Rank skills with at least 3 attempts by ascending score. Surface the bottom three on the dashboard. A skill with no attempts is “not practiced”, not weak. Recommendation deep-links to practice filtered by that `skillId`.

### Spaced review

Default offsets after the learn day: +1 day review, +3 days practice (day 4), +6 days challenge (day 7), +13 days mastery check (day 14). Store due dates. Settings presets: tight (half), default, relaxed (double). Completing the matching activity marks that stage done and schedules the next. Overdue items sort to the top of the review queue and set `needs review`.

---

## J. Gamification Engine

Tone: quiet, precise, developer-facing. No confetti, no mascots, no cartoon levels.

### XP

Award on the event, once per qualifying completion:

| Event | XP |
| --- | --- |
| Quiz item correct | question `xp` or 15 |
| Lesson stage | 10 |
| Lesson mastery | 40 |
| Debug solved | challenge `xp` |
| Challenge tests pass | challenge `xp` |
| Daily mission item | item `xp` |
| Review on time | 15 |
| Local duel finished | 20 plus 10 if the learner score is higher |

Do not award XP for opening a screen or for time spent.

### Levels

| Level | Name | XP required |
| --- | --- | --- |
| 1 | JavaScript Rookie | 0 |
| 2 | Code Explorer | 400 |
| 3 | JS Builder | 1000 |
| 4 | JavaScript Developer | 2000 |
| 5 | Advanced Developer | 4000 |
| 6 | JavaScript Master | 7000 |

Level never decreases. The bar shows progress to the next threshold. Master additionally requires at least half of Advanced and Professional skills at mastered before the title is shown. Until then, a learner who has the XP shows “Advanced Developer” and a note that Master needs skill evidence. This keeps the title tied to competency.

### Streak

A local calendar day with at least one qualifying learning event (lesson stage, answered quiz item, debug submit, review) increments the streak. A missed day resets to 0. The dashboard shows the count and the word “day streak”.

### Achievements

Catalog entries have `id`, `name`, `description`, `criteria` as data the engine evaluates (`streak>=7`, `skillMastered:closures`, `quizPerfect`, `battleWin`, `xp>=1000`). Locked and unlocked states match the reference grid, without joke copy.

Seed from the reference, rewritten:

- 7-day streak
- Async set cleared
- Perfect quiz round
- First duel win
- 1,000 XP
- Closure skills mastered

### Ratings

- Skill rating: the skill score, shown as a percent.
- Battle rating: start at 1000. Local duel adjusts by a small Elo-like step using the seeded opponent rating. Label it “Local rating” until a server exists.

### Leaderboard

Sort key is the scope metric: total XP for global and monthly, XP since period start for weekly, battle rating for battle, skill score for a skill. Time spent is not a column. Friends and live global scopes render empty states in MVP. A “Sample board” may exist behind an explicit toggle for layout testing and must be labeled sample.

---

## K. Code Playground Architecture

User code is untrusted.

### Choice

Use a sandboxed iframe with `sandbox="allow-scripts"` and no `allow-same-origin`. The iframe loads `sandbox.html` from the same app. Because `allow-same-origin` is absent, its origin is opaque. It cannot read the parent DOM, parent `localStorage`, or app globals.

Inside that iframe, run user code in a `Worker` created from a blob so an infinite loop can be terminated with `worker.terminate()` without freezing the parent. The parent owns a timer, default 1000ms, configurable per challenge up to 3000ms.

### Protocol

Messages, structured clone only:

- Parent → sandbox: `{ type: "run", id, source, timeoutMs }`
- Sandbox → parent: `{ type: "console", id, level, args }`
- `{ type: "result", id }`
- `{ type: "error", id, message, stack }`
- `{ type: "timeout", id }`

The sandbox stringifies args. It does not pass functions or DOM nodes. The parent ignores messages whose `id` does not match the active run.

Console is captured by wrapping `console` in the worker. `debugger` is not supported and is documented as a limitation.

### Restricted environment

The worker global should expose `console`, standard language built-ins, `JSON`, `Math`, `Date`, `Promise`, `queueMicrotask`, `setTimeout`, and `clearTimeout`. Do not expose `fetch`, `XMLHttpRequest`, `WebSocket`, `localStorage`, `indexedDB`, `importScripts`, or the parent `postMessage` except the worker’s own port. DOM challenges use a second iframe with a minimal preview document, still without `allow-same-origin`, and a different message type `run-dom`. The preview iframe must not receive the app’s storage or tokens.

### Limitations

- This is isolation, not a perfect security boundary. A browser bug could still escape a sandbox. The MVP must still avoid putting secrets in the client.
- Timers and microtasks can be cut off when the worker is terminated, so async traces may show “timed out” rather than a full run.
- Syntax highlighting in the editor can be a small local tokenizer. Do not send code to a third party.
- `eval` inside the worker still runs in the worker. That is acceptable because the worker is already the isolated realm.

Reset restores starter or example source. Challenge mode loads starter, shows tests, and runs the same protocol with an appended test harness string that the app generates. The harness, not the user, reports pass and fail. User code must not be able to mark tests passed by writing to the parent.

---

## L. Future Battle Architecture

Not part of the MVP implementation. The MVP duel calls a `BattleGateway` interface with a `LocalBattleGateway`. A later `SocketBattleGateway` can replace it.

Future shape:

```text
Client UI
  → BattleGateway
    → WebSocket /battles
      → Node.js room
        → PostgreSQL for rating and history
```

Modes to design for, not build: Quick Duel (5), Knowledge Battle (20), Code Race, Output Battle, Boss Battle.

Server authority later:

- Room id, both sockets, presence, reconnect token.
- Server picks the question ids and start timestamp. Clients render the same ids.
- Server clock for the timer. Client display is cosmetic.
- Scores submitted as answer ids. Server grades. Client score is not trusted.
- Reconnect within 20 seconds resumes the room. After that, the match is abandoned.
- Anti-cheat later: server grading, per-question deadlines, no client-held answer key, rate limits. Do not pretend the MVP has this. The MVP local gateway holds answers because there is no server. That is an accepted MVP limit and a reason not to call it ranked online play.

---

## M. Future AI Mentor Architecture

AI is optional and off in the MVP. No AI SDK in the MVP bundle.

Later interface:

```text
MentorClient.explain({ skillId, questionId, learnerAnswer, context })
  → POST /mentor
    → model provider
```

Rules for the future design:

- The app remains fully usable with the client disabled.
- Prompts include the question and the learner’s answer, not the whole storage dump.
- The mentor may explain and hint. It does not silently mark an answer correct.
- Responses are labeled as generated.
- If the request fails, show the authored explanation from content.

---

## N. Security

### Client MVP

- No secrets in the repository or in `localStorage`.
- User code only in the sandbox from section K.
- Do not use `eval` or `new Function` in the parent window.
- Sanitize any string rendered as HTML. Prefer `textContent`. If a template is used, escape interpolated content.
- Avatar data URLs: accept only `image/*`, cap size (for example 200KB), and ignore other MIME types.
- Reset progress is explicit.
- Content is local. If content is later fetched, treat it as data, not as script tags.
- Dependencies: none required for MVP. Do not add a package that executes remote code.

### Future server

- Authentication and authorization on every progress and battle route.
- Server-side grading for ranked play.
- Rate limits on run and mentor endpoints.
- Parameterized queries. No client-supplied SQL.
- CSP that disallows parent-page inline event handlers once the build allows it.
- Sandbox execution on the server for ranked code races, with the same timeout and API limits.

---

## O. Accessibility

- Target WCAG 2.2 AA for the MVP shell and learning flows.
- Semantic regions: `header`, `nav`, `main`. One `h1` per screen.
- Buttons and links have accessible names. Icon buttons include visually hidden text or `aria-label`.
- Focus order matches visual order. A skip link jumps to `main`.
- Focus is visible on dark and light backgrounds.
- Modals trap focus and restore it.
- Status is text plus color. Skill state is in the accessible name.
- Quiz options are a radiogroup or checkbox group, not anonymous divs.
- Timer changes use polite live regions, not assertive every second. Result announcements are assertive once.
- Code scroll regions are keyboard reachable.
- Contrast: body text at least 4.5:1 against its background. Accent ink on accent meets 4.5:1 (the reference pairing `#17140a` on `#ffc53d` does).
- Hit targets at least 40px on touch for primary actions.
- Reduced motion honored from the system and from settings.
- Zoom to 200% does not clip the primary action.

---

## P. Performance

- Ship ES modules without a framework runtime.
- Route-level modules load on first visit when straightforward (`import()` for playground, visualizers, interview). Shell, tokens, and dashboard are on the initial path.
- Content for the active week loads with the route. Do not parse the entire future bank into the dashboard.
- Persist debounced (about 200ms) so typing in the editor does not write every keystroke synchronously beyond the draft.
- Editor highlighting runs on the visible buffer. Do not block the keypress on the runner.
- Images: none required beyond optional avatar.
- Fonts: `font-display: swap`. System mono and sans are the fallback.
- Animations only on opacity and transform, and only when motion is allowed.
- Target: dashboard interactive quickly on a modest laptop. A quiz answer reveal is immediate. Runner overhead is dominated by the timeout, not by UI work.

---

## Q. Testing

MVP tests are runnable with Node’s built-in test runner (`node --test`) for pure modules. No browser framework is required for phase 1. UI checks can be small DOM tests if happy-dom or a similar tool is added later. Do not add that dependency in phase 1.

### Unit

- Grading for every question type.
- Skill state transitions.
- Adaptive band changes.
- Review due dates.
- XP totals, level thresholds, streak day boundary.
- Achievement criteria.
- Storage migrate and corrupt JSON handling.
- Sandbox message validation (reject mismatched ids). Pure tests can cover the validator without a browser.

### Integration

- Onboarding writes a profile and an available first skill.
- Answering a question appends an attempt, updates the skill score, and awards XP once.
- Daily mission progress increments from that attempt.
- Reset clears the key.

### UI

- Each primary route renders its heading.
- Empty, error, and ready states for dashboard, quiz, and leaderboard.
- Theme attribute switches tokens.
- Back from a drill-in returns to the parent.

### Accessibility

- Keyboard completion of one quiz question.
- Dialog focus trap.
- Icon button names.
- Reduced motion disables CSS animation.

### Code execution

- A sandboxed run of `console.log(1+1)` returns a console message. Manual or browser test.
- A `while(true)` loop ends in timeout and the UI recovers.
- Parent `localStorage` is unchanged and unreadable from the worker (assert by attempting access and expecting a failure).

---

# CURSOR DEVELOPMENT MASTER SPEC

This section is the implementation contract. Follow it literally. Do not invent a parallel structure.

## Product invariants

1. Visual ancestor is the JS Arena artifact: amber mark, dark surfaces, Space Grotesk, JetBrains Mono, five-item nav, mission and skill language.
2. Product behavior follows this document when the artifact is only a prototype.
3. MVP stack: HTML, CSS, ES2022 modules. No React.
4. Layers stay separated: UI → state → engines → data → content.
5. No backend, WebSocket client, or AI client in the MVP.
6. User code never runs in the parent realm.

## Folder structure

```text
index.html
sandbox.html
README.md
docs/JS-ARENA-MASTER-SPEC.md
src/main.js
src/app/router.js
src/app/shell.js
src/app/routes.js
src/styles/tokens.css
src/styles/base.css
src/styles/components.css
src/styles/screens.css
src/state/store.js
src/state/persistence.js
src/state/selectors.js
src/state/actions.js
src/engine/ids.js
src/engine/grade.js
src/engine/progression.js
src/engine/mastery.js
src/engine/adaptive.js
src/engine/weakness.js
src/engine/review.js
src/engine/xp.js
src/engine/streak.js
src/engine/achievements.js
src/engine/missions.js
src/engine/rating.js
src/content/skills.js
src/content/lessons.js
src/content/questions.js
src/content/debug.js
src/content/challenges.js
src/content/projects.js
src/content/visualizers.js
src/content/achievements.js
src/content/interview.js
src/playground/protocol.js
src/playground/host.js
src/playground/worker-source.js
src/ui/dom.js
src/ui/icons.js
src/ui/components/*.js
src/screens/*.js
src/utils/date.js
src/utils/escape.js
tests/engine/*.test.js
tests/state/*.test.js
```

Create files only when the active phase needs them. Phase 1 creates the skeleton and the store boundary, not every screen.

## File responsibilities

| Path | Responsibility |
| --- | --- |
| `index.html` | Document, root node, module entry, no app logic |
| `sandbox.html` | Isolated runner page only |
| `src/main.js` | Boot: load state, apply theme, start router |
| `src/app/router.js` | Hash parse, dynamic import of screens, render into outlet |
| `src/app/shell.js` | Header, primary nav, outlet, skip link |
| `src/app/routes.js` | Route table |
| `src/styles/tokens.css` | Custom properties for dark, light, code |
| `src/styles/base.css` | Reset, typography, focus, reduced motion |
| `src/styles/components.css` | Buttons, cards, bars, lists |
| `src/styles/screens.css` | Screen layout only |
| `src/state/persistence.js` | `load`, `save`, `migrate`, key `jsarena.v1` |
| `src/state/store.js` | Subscribe, getState, dispatch |
| `src/state/actions.js` | Intent names and payload checks |
| `src/state/selectors.js` | Derived level, streak, weaknesses, mission view |
| `src/engine/*` | Pure rules |
| `src/content/*` | Authoritative learning data |
| `src/playground/*` | Isolation protocol and host |
| `src/ui/dom.js` | `h(tag, attrs, children)` that escapes text |
| `src/ui/components/*` | Reusable view functions |
| `src/screens/*` | One screen module each, default export `render(root, ctx)` |
| `src/utils/escape.js` | HTML escape |
| `tests/**` | Node test runner |

## Component hierarchy

```text
AppShell
  SkipLink
  Header
    BrandMark
    StreakChip
    LevelChip
    ThemeToggle
  PrimaryNav
  Main
    Screen
      screen-specific components
```

Screens call components. Components call `dom.js`. Only `host.js` talks to the sandbox.

## State architecture

```text
UI event
  → action
    → engine (pure)
      → next state
        → persistence
          → subscribers render
```

`dispatch(action)` is synchronous. Actions look like `{ type, payload }`. Unknown types throw in development and no-op in a guard that logs once.

Initial state is the persisted document or a seed `{ version: 1, profile: null, ...empty collections }`. `profile: null` means onboarding is required.

Do not store derived XP totals if they can be reduced from `xpEvents`. Selectors compute them. Streak may be derived by scanning qualifying events by local date.

## Routing

- Hash only.
- `routes.js` maps a pattern to a loader `() => import("../screens/dashboard.js")`.
- Params are passed into `render`.
- Navigating does not mutate learning state.
- First visit with `profile === null` redirects to `#/onboarding` except that route itself.

## Engine architecture

Engines export pure functions:

- `grade(question, response) -> { correct, expected, given }`
- `nextSkillState(record, event) -> record`
- `nextDifficulty(history, settings) -> band`
- `weakestSkills(records, limit) -> skillId[]`
- `scheduleReview(event, preset, now) -> reviewItem`
- `awardXp(event) -> xpEvent | null`
- `levelFor(totalXp, masteryEvidence) -> { level, name, nextAt }`
- `streakFor(events, today) -> number`
- `evaluateAchievements(catalog, state) -> patches`
- `missionFor(date, settings) -> mission`
- `applyMissionProgress(mission, event) -> mission`

Screens must not reimplement these formulas.

## Coding conventions

- ES modules, strict mode by default.
- No `var`. Prefer `const`.
- Functions are small and named.
- No default exports except screen modules and `main` is a named boot.
- Content and state are JSON-serializable.
- Times are ISO strings or epoch milliseconds. Be consistent: store epoch milliseconds.
- IDs from `engine/ids.js`, prefix plus random or incremental.
- Comments only for non-obvious constraints, especially sandbox limits.
- Do not add a bundler, React, Tailwind, or a CSS framework.
- CSS uses the tokens in section E. No new hex colors in screen CSS unless they are token definitions.
- Class names: `block__element` is unnecessary. Use short names prefixed by component: `.btn`, `.card`, `.skill-node`, `.is-locked`.
- State modifiers: `.is-active`, `.is-locked`, `.is-correct`, `.is-wrong`.

## Naming conventions

- Files: kebab-case.
- Functions and variables: camelCase.
- Content ids: dotted lowercase (`async.event-loop`).
- CSS custom properties: `--token-name`.
- Actions: `domain/event` (`quiz/answer`, `lesson/advance`, `settings/update`).
- Test files: `*.test.js` next to the domain under `tests/`.

## Responsive rules

- Breakpoints: 720px tablet, 1100px desktop.
- Below 720: bottom nav, single column, drill-ins may hide the nav.
- 720 to 1099: top or icon rail, stacked secondary column.
- 1100 and up: left rail 220px, content max 1120px, optional right rail 300px.
- Editors: at least 240px tall on mobile. Console at least 120px.
- Do not render the phone bezel at any width.

## Accessibility requirements

Apply section O on every phase that renders UI. Phase 1 includes the skip link, focus ring, and `lang="en"` even before feature screens exist.

## Acceptance criteria

A phase is complete only when:

- The phase’s files exist and match this structure.
- UI for that phase works with keyboard and pointer.
- State and data for that phase survive reload when they are supposed to.
- Empty, loading, and error states exist where the phase shows data.
- Layout works at 390, 768, and 1280 widths.
- Relevant unit tests pass.
- The console has no errors on the phase’s paths.
- Earlier phases still work.
- User code, if the phase has any, runs only in the sandbox.

## Implementation order

Do not skip ahead. Each phase may create only the files it needs, leaving a clear seam for the next.

### Phase 1 — Project foundation

`index.html`, `src/main.js`, router, shell with five nav items and an outlet, token and base CSS, empty state document, persistence, store, migrate, escape helper, a placeholder screen for each primary route, onboarding redirect when no profile, Node tests for persistence and escape. No lesson or quiz logic.

### Phase 2 — Design system

Components and component CSS: button, card, kicker, bars, inputs, dialog, tabs, empty and error states. Light and dark. No new product flows.

### Phase 3 — App shell

Header brand, streak and level placeholders from selectors, theme toggle that persists, skip link, responsive nav, focus management on route change.

### Phase 4 — Dashboard

Real layout from section D2 using selectors. Mission and weakness may be empty states until later engines exist. Continue card can point at the first skill once content metadata exists.

### Phase 5 — Skill tree

Content skills for the full track. Nodes and states from progression. Locked behavior. Skill detail route.

### Phase 6 — Lesson engine

Lesson documents for the seeded lessons. Stage player. Progress saved.

### Phase 7 — Quiz engine

Question schema, grader, all types at least minimally, session flow, feedback panel.

### Phase 8 — Progress engine

Skill scores, activity, review queue data, progress screen.

### Phase 9 — XP, level, streak

Award rules, six levels, streak, visible on dashboard and profile shell chips.

### Phase 10 — Code playground

Editor, console, sandbox, timeout, shortcuts, reset, examples.

### Phase 11 — Debug lab

Workflow, categories, attempt tracking, hints, score.

### Phase 12 — Predict output

Prediction then trace player.

### Phase 13 — Visualizers

Index and stepped frames for the listed concepts. Start with scope, call stack, and event loop. Others can ship as framed captions if the diagram family is shared.

### Phase 14 — Achievements

Catalog, evaluation, grid.

### Phase 15 — Daily missions

Generator, dashboard list, mission screen, XP.

### Phase 16 — Weakness detection

Ranking and dashboard recommendations wired to practice.

### Phase 17 — Responsive refinement

Pass every shipped screen at the three widths. Fix overflow, nav, and editor layout.

### Phase 18 — Accessibility

Pass section O on shipped flows. Fix contrast, names, and focus.

### Phase 19 — Testing

Fill the test matrix in section Q for shipped engines and critical UI.

### Phase 20 — Production hardening

Corrupt storage, double-award XP, sandbox timeout recovery, unknown route, reduced motion, no console errors, README with how to run.

## Quality rule

A feature is not complete because it renders. It is complete when UI, state, data, edge cases, loading, empty, error, responsive behavior, and accessibility for that feature work, tests for its pure logic pass, the console is clean, and existing features still work.

## Final standard

The product should feel like a serious commercial developer-learning platform and like the next version of the supplied JS Arena reference: same mark, same dark precision, same mission and skill language, with real learning systems underneath.

The learner should feel: “I am not studying JavaScript. I am becoming a JavaScript developer.”
