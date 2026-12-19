<p align="center">
  <img src=".github/assets/banner.jpg" alt="JS Arena — Learn JavaScript. Practise it. Debug it. Master it — in Bangla first." width="100%">
</p>

<h1 align="center">JS Arena</h1>

<p align="center">
  <b>Learn JavaScript. Practise it. Debug it. Master it — in Bangla first.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/tests-196%20passing-brightgreen" alt="196 tests passing">
  <img src="https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black" alt="Vanilla JavaScript">
  <img src="https://img.shields.io/badge/Capacitor-8-119EFF?logo=capacitor&logoColor=white" alt="Capacitor 8">
  <img src="https://img.shields.io/badge/platforms-Android%20%C2%B7%20iOS%20%C2%B7%20Web-3DDC84" alt="Android and iOS">
  <img src="https://img.shields.io/badge/language-%E0%A6%AC%E0%A6%BE%E0%A6%82%E0%A6%B2%E0%A6%BE%20%2B%20English-006A4E" alt="Bangla first">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-proprietary-red" alt="Proprietary licence"></a>
</p>

<p align="center">
  <a href="#-learn">Learn</a> ·
  <a href="#-code-playground">Code Playground</a> ·
  <a href="#-debug-lab">Debug Lab</a> ·
  <a href="#-projects">Projects</a> ·
  <a href="#-interview-mode">Interview Mode</a>
</p>

<p align="center">
  <img src=".github/assets/screenshot-onboarding.png" alt="JS Arena onboarding on a phone, in Bangla" width="300">
</p>

---

**JS Arena** is a Bangla-first, interactive JavaScript learning platform designed to make programming easier to understand, practice, and master.

It is built around one simple learning rhythm:

> **Learn → Practice → Challenge → Debug → Review → Master**

Instead of simply watching tutorials, JS Arena puts the learner inside the learning process.

You learn a concept.
You write code.
You make mistakes.
You debug them.
You solve challenges.
You review your weak areas.
And you keep getting better.

---

## 🇧🇩 Built for Bangla Learners

Learning programming should not require struggling with a foreign-language interface.

JS Arena is designed primarily for Bengali-speaking learners.

The application provides:

- বাংলা interface
- বাংলা lesson explanations
- বাংলা quiz questions
- বাংলা feedback
- বাংলা practice instructions
- বাংলা project descriptions
- বাংলা interview questions

while keeping actual JavaScript syntax and important technical terminology in English.

For example:

**ভেরিয়েবল (Variables)**
**স্কোপ (Scope)**
**ফাংশন (Function)**
**অ্যারে (Array)**
**অবজেক্ট (Object)**

This approach helps learners understand concepts in Bangla while gradually becoming comfortable with the terminology used in real-world JavaScript development.

---

# 🚀 What You Can Do

## 📚 Learn

Follow a structured JavaScript skill tree containing **44 core skills** across major JavaScript concepts.

Learn through:

- Concept explanations
- Real code examples
- Visual explanations
- Interactive practice
- Quizzes
- Review
- Mastery

---

## 🧠 Quiz

Test your understanding with multiple question formats:

- Multiple Choice
- True / False
- Predict Output
- Code Completion
- Debug / Fix

Questions adapt to the learner's actual performance and skill level.

---

## 💻 Code Playground

Write and execute JavaScript directly inside JS Arena.

```js
const numbers = [1, 2, 3];

const doubled = numbers.map(n => n * 2);

console.log(doubled);
```

Run it.

See the output.

Experiment.

Learn.

The playground runs inside a sandboxed execution environment designed to isolate learner code from the main application.

---

## 🐛 Debug Lab

Because real developers don't just write code.

They fix it.

JS Arena provides broken JavaScript challenges where learners must:

1. Understand the problem
2. Find the bug
3. Fix the code
4. Run the solution
5. Verify the result

---

## 🔮 Predict Output

Before running code, predict what will happen.

Then let the sandbox reveal the actual result.

This helps develop one of the most important programming skills:

> **Thinking through code before executing it.**

---

## 📈 Progress

Track real learning activity:

- XP
- Level
- Streak
- Quiz accuracy
- Skills
- Mastery
- Weak areas
- Recent activity
- Achievements

No fake progress.

No fake achievements.

Everything is derived from actual learner activity.

---

## 🎯 Practice

Practice based on what you actually need.

Available practice modes include:

- Quick Practice
- Weak Area Practice
- Review
- Daily Practice
- Mixed Practice
- Skill Practice

The goal is simple:

> **Practice what helps you improve.**

---

## 🧩 Projects

Turn knowledge into something real.

Current project direction includes:

- Counter
- Calculator
- Todo List
- Quiz App
- Expense Tracker
- Weather Dashboard
- Notes App
- Mini CRM

Projects connect learning concepts with practical development.

---

## 🎤 Interview Mode

Prepare for real JavaScript interviews through:

- Concept questions
- Output prediction
- Coding questions
- Debugging questions

Each session records performance and highlights weak concepts.

---

# 🛡️ Secure Code Execution

Security is a core part of JS Arena.

Learner code runs inside a sandboxed environment:

```text
JS Arena
   │
   └── sandbox iframe
          │
          └── Worker
```

The sandbox uses:

```html
sandbox="allow-scripts"
```

without:

```text
allow-same-origin
```

The application has been tested against:

- Parent DOM access
- Parent storage access
- `localStorage`
- `sessionStorage`
- IndexedDB
- `fetch`
- XMLHttpRequest
- WebSocket
- `importScripts`
- Infinite loops
- Runtime errors
- Syntax errors
- Excessive console output

The goal is to let learners experiment freely without giving learner code access to the application itself.

---

# 📱 Mobile Application

JS Arena is packaged as a real mobile application using **Capacitor**.

```text
JS Arena
   ↓
HTML / CSS / ES Modules
   ↓
Capacitor WebView
   ↓
Android / iOS
```

### Android

- Installable application
- Debug APK
- Emulator verified
- Offline verified
- WebView verified
- Playground verified
- Sandbox security verified
- Persistence verified

### iOS

The iOS project is **generated** and ready for Xcode-based build and device verification. (Building and running on a device/simulator requires full Xcode on macOS.)

See [`docs/MOBILE.md`](docs/MOBILE.md) for the complete mobile build guide (JDK 21, Android, iOS, Capacitor sync, app-icon generation).

---

# 📴 Offline First

JS Arena is designed around a local-first architecture.

Core learning functionality works without an internet connection — fonts are self-hosted and there are no runtime network dependencies.

Learner data such as:

- Profile
- Progress
- XP
- Streak
- Achievements
- Practice history
- Project progress
- Playground drafts

is stored locally.

This makes JS Arena useful even when an internet connection isn't available.

---

# 🧱 Architecture

JS Arena intentionally keeps the application simple and extensible.

```text
UI
 ↓
State
 ↓
Engine
 ↓
Content
 ↓
Utilities
```

The project separates:

- UI
- Application state
- Learning engines
- Curriculum content
- Localization
- Utilities
- Sandbox execution

This makes the learning system easier to extend without turning the application into an unmaintainable monolith.

---

# 🌐 Localization

The application uses a centralized i18n architecture.

Current default:

```text
বাংলা
```

The architecture is prepared for future English localization without duplicating business logic.

---

# 🧪 Quality & Testing

Current test status:

```text
196 / 196 tests passing
```

Additional validation includes:

- JavaScript syntax validation (`node --check`, all source files)
- Responsive testing
- Browser QA
- Android emulator verification
- Sandbox security testing
- Accessibility checks
- Persistence testing
- Offline testing
- Data-integrity testing
- Cross-system state consistency testing

Verified responsive sizes include:

```text
390px
768px
1280px
```

---

# 🛠️ Tech Stack

### Frontend

- HTML5
- CSS3
- Modern JavaScript
- ES Modules (no framework, no bundler)

### Mobile

- Capacitor 8
- Android
- iOS

### Architecture

- Local-first
- State-driven UI
- Modular content system
- Sandboxed JavaScript execution

### Testing

- Node Test Runner
- Browser QA
- Android Emulator
- Security regression tests

---

# 🚀 Development

Install dependencies:

```bash
npm install
```

Run the web application:

```bash
npm run dev:web
```

Build the web application:

```bash
npm run build:web
```

Run tests:

```bash
npm test
```

Validate JavaScript:

```bash
npm run check
```

---

# 🤖 Android

Android requires **JDK 21** for the current Capacitor setup.

Build:

```bash
npm run android:build
```

Install:

```bash
npm run android:install
```

Open Android Studio:

```bash
npm run android:open
```

---

# 🍎 iOS

Full **Xcode** is required.

Open the iOS project:

```bash
npm run ios:open
```

Build:

```bash
npm run ios:build
```

---

# 🗺️ Roadmap

The core learning experience is complete.

Future possibilities include:

- 🌐 Cloud accounts
- ☁️ Cloud progress synchronization
- 👥 Friends
- ⚔️ Real-time coding battles
- 🏆 Global leaderboard
- 🤖 AI learning mentor
- 📚 Larger question bank
- 🧠 Advanced adaptive learning
- ⚛️ React learning track
- 🔷 TypeScript learning track
- 🎓 Certificates

The current goal is to keep the core learning experience simple, reliable, and genuinely useful.

---

# 💡 Philosophy

JS Arena is built around a simple belief:

> **Programming is not learned by watching code.
> Programming is learned by writing it, breaking it, fixing it, and trying again.**

So the platform doesn't ask:

**"How much content did you watch?"**

It asks:

**"What can you actually build?"**

---

# ❤️ Why JS Arena?

Because learning JavaScript shouldn't feel like memorizing a textbook.

It should feel like entering an arena.

You learn a skill.

You face a challenge.

You make a mistake.

You debug it.

You solve it.

You level up.

And then—

**you face the next challenge.**

### ⚡ Learn.
### 🧠 Think.
### 💻 Code.
### 🐛 Debug.
### 🏆 Master.

**Welcome to JS Arena.**

---

<div align="center">

### Author

**Md Mostafijur Rahman (Mostafij Emon)**<br>
Lead Website Designer &amp; full-stack developer · Dhaka, Bangladesh

[![Portfolio](https://img.shields.io/badge/Portfolio-mostafijemon.com-0D152C?style=flat-square)](https://mostafijemon.com)
[![GitHub](https://img.shields.io/badge/GitHub-Mostafijemon24-181717?style=flat-square&logo=github)](https://github.com/Mostafijemon24)
[![Email](https://img.shields.io/badge/Email-hello%40mostafijemon.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:hello@mostafijemon.com)

If this project is useful to you, please give it a ⭐. It helps other people find it.

</div>
