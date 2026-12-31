# 🕰️ Clockwise Kids

> **Roll No / Repository:** [`demo-socs/25BCS075`](https://github.com/demo-socs/25BCS075)  
> **Android Package ID:** `com.clockwisekids.app`  
> **Version:** `v1.0.0`  
> **Platform:** Android (Capacitor 7) & Web / PWA  

---

## 1. Name of the App

**Clockwise Kids** — An interactive, colorful, offline-first educational mobile application designed to help children learn to read analog and digital clocks, understand daily routines, and solve elapsed-time challenges through guided lessons, touch games, voice assistance, and rewarding feedback.

---

## 2. Parameters

| Parameter | Specification |
|---|---|
| **App Name** | Clockwise Kids |
| **Package ID / App ID** | `com.clockwisekids.app` |
| **Target Users** | Children aged **3–5 yrs** (Little Sprout), **6–8 yrs** (Clock Explorer), and **9–12 yrs** (Time Master), plus Parents / Educators |
| **Supported Languages** | **English** (`en`, default), **Tamil** (`ta` / தமிழ்), **Hindi** (`hi` / हिन्दी) across UI & navigation (plus localized welcome greetings in Spanish & French) |
| **Color Palette & Theme** | Pastel blue, purple, yellow, pink, and green; **Light & Dark** high-contrast themes |
| **Accessibility** | Text size modes (`Normal` 16px, `Large` 18px, `XL` 20px), animation toggle (`On / Off`), voice read-aloud (`SpeechSynthesis`), large touch targets (`≥ 54px`) |
| **Screen Support** | Mobile-first responsive design (verified from narrow `320px–370px` Android phones to desktop phone-frame preview) |
| **Offline Capability** | 100% usable offline after install — bundled lessons, games, SVG art, Web Audio chimes, Service Worker (`public/sw.js`), and `localStorage` persistence |
| **Android SDK Levels** | `minSdkVersion 23`, `compileSdkVersion 35`, `targetSdkVersion 35` |
| **Build Toolchain** | React 19, Vite 6.4.6, Capacitor 7, Gradle 8.11.1 (`-bin`), Temurin JDK 21 |
| **Debug APK Output** | `android/app/build/outputs/apk/debug/app-debug.apk` (`4.03 MB`, SHA-256: `D094F5252C82D1D77DDDFBDB7F79A59699FFE5842E51864E8A97EBFF5A571257`) |

---

## 3. Sequence of Coding

Chronological progression of implementation commits on `main`:

| Step | Commit | Description |
|---|---|---|
| 1 | `bc807ce` | Initialize Clockwise Kids React, Vite, and Capacitor Android project (`com.clockwisekids.app`) |
| 2 | `544ffc4` | Add pastel theme, animated smiling clock mascot (`ClockMascot`), and 5-card Home screen |
| 3 | `4ec699d` | Merge remote `origin/main` initial commit cleanly |
| 4 | `3fda45e` | Build full navigation across Home, Learn, Practice, Daily Routine, Challenges, Rewards, Parent Dashboard & Settings with Android back button (`@capacitor/app`) |
| 5 | `15af59d` | Add local Child Profile editor (nickname, avatar, age group, language, personalized welcome — no login needed) |
| 6 | `9e4b88d` | Build 6 core clock lessons with visual examples and Previous/Next lesson navigation |
| 7 | `a99a01d` | Improve Analog Clock Simulator touch accuracy, AM/PM rollover, Random Time & Reset (`12:00`) controls |
| 8 | `6d0eeaa` | Add colorful clock illustration cards for Full Hours (`1:00`, `3:00`) and Half Hours (`2:30`, `4:30`) |
| 9 | `850e590` | Add Minute Learning Module (5-min, 10-min, quarter-hours & exact minutes) with highlighted tick marks |
| 10 | `469380a` | Upgrade **Read the Clock** game with 4 unique digital options, instant feedback, progress dots & star rewards |
| 11 | `1344be5` | Add 7-activity **Daily Routine Matching Game** (tap & drag-and-drop) |
| 12 | `3dfbb50` | Add **Order the Times** chronological game with drag/tap ordering, Easy/Difficult levels & explanations |
| 13 | `13e2f66` | Upgrade **Before & After** game with 15/30-min jumps and side-by-side clock demos |
| 14 | `7c342db` | Add **Elapsed Time Challenge** for activities (playing, studying, reading, drawing, baking) with dual clocks & step-by-step hints |
| 15 | `33f8458` | Add **10-Question Time Learning Quiz** with explanations, topic breakdown & retry results screen |
| 16 | `cc5e03d` | Add Reward System with **Time Beginner**, **Clock Explorer**, **Minute Master**, and **Time Champion** badges & achievement collection |
| 17 | `5d717e5` | Upgrade **Parent Dashboard** with accuracy donut chart, games bar chart, live answer tracking & randomized math verification |
| 18 | `5d7e96d` | Add **Detailed Learning Reports** with topic-wise progress, 7-day weekly activity chart & Print/PDF export |
| 19 | `2de54fd` | Add **Voice Assistance**, master volume slider, mute toggle, success/retry chimes & tap-to-speak digital clocks |
| 20 | `68fd740` | Add **Light/Dark Theme**, Text Size (`Normal` / `Large` / `XL`), Animations toggle & quick language picker in Settings |
| 21 | `ea64a77` | Add full **English / Tamil / Hindi** (`i18n.js`) translations across navigation, screens, lessons, games & settings |
| 22 | `4ea69f1` | Harden offline support with Service Worker (`sw.js`), `ErrorBoundary`, and safe `localStorage` sanitization |
| 23 | `f48cecf` | Verify logic/data integrity & polish narrow Android (`320px–370px`) responsive layouts |
| 24 | `cca6afa` | Configure Android adaptive vector icon, splash screen, status bar & predictive back compatibility |
| 25 | `8802a6a` | Switch Gradle wrapper to `gradle-8.11.1-bin` and build verified `app-debug.apk` |
| 26 | `01dc22c` | Add session keylogger log files under `setup/keylogger/` |

---

## 4. Technical Aspects

### Technology Stack
- **Frontend:** React 19, Vite 6 (JavaScript ES modules), Lucide React icons
- **Styling:** Custom CSS design system (`src/styles/index.css`) using CSS variables, `data-theme` (`light`/`dark`), `data-text-size`, `data-animations`, and `@media print` for PDF report export
- **Native Android Bridge:** Capacitor 7
  - `@capacitor/android@7.4.0`
  - `@capacitor/app@7.1.2` (hardware & gesture back navigation)
  - `@capacitor/haptics@7.0.5` (gentle touch vibration feedback)
  - `@capacitor/status-bar@7.0.6` (status bar styling matched to theme)
- **Audio & Voice:** Offline Web Audio API synthesizer (`tick`, `tap`, `correct` chime, `wrong` boop, `fanfare`) + browser `SpeechSynthesis` API with silent graceful fallback
- **State & Persistence:** React Context (`src/context/AppContext.jsx`) backed by `localStorage` (`clockwise_kids_state_v1`) with strict `sanitizeState()` validation against missing or corrupted data
- **Offline Caching:** Cache-first Service Worker (`public/sw.js`) for web/PWA installs; native Android bundles all assets locally inside `assets/public`
- **Error Handling:** React `ErrorBoundary` (`src/components/common/ErrorBoundary.jsx`) with recovery and safe data-repair actions

### Project Structure

```text
clockwisekids/
├── android/                  # Capacitor Android project (com.clockwisekids.app)
│   └── app/src/main/res/     # Custom adaptive clock icon, splash screen & styles
├── public/
│   ├── icon.svg              # Vector app icon
│   ├── manifest.json         # PWA manifest
│   └── sw.js                 # Offline-first Service Worker
├── setup/keylogger/          # Session logs (Windows & macOS)
├── src/
│   ├── components/
│   │   ├── clock/            # AnalogClock (interactive SVG), DigitalReadout
│   │   ├── common/           # TopBar, BottomNav, ClockMascot, ScreenBanner, Modals, ErrorBoundary
│   │   └── games/            # SetClock, ReadClock, MatchPairs, RoutineMatch, OrderTime, Before/After, DurationChallenge, MasterQuiz
│   ├── context/
│   │   └── AppContext.jsx    # Global state, sanitization, i18n tr(), Capacitor hooks
│   ├── data/                 # lessons.js, routines.js, badges.js, avatars.js, profileOptions.js, i18n.js
│   ├── screens/              # Home, Learn, LessonPlayer, Play, Sandbox, DailyRoutine, Progress, ParentDashboard, LearningReport, Settings
│   ├── styles/
│   │   └── index.css         # Pastel design tokens, dark mode, responsive & print styles
│   ├── utils/                # timeHelpers.js, sound.js, haptics.js
│   ├── App.jsx               # Stack navigation & Android back button integration
│   └── main.jsx              # Root mount + ErrorBoundary + SW registration
├── capacitor.config.json
├── index.html
├── package.json
└── vite.config.js
```

### Key Build Commands

```bash
# 1. Install dependencies
npm install

# 2. Run web development preview
npm run dev

# 3. Build production bundle & sync to Android
npm run build
npx cap sync android

# 4. Build installable Android Debug APK (requires JDK 17/21 & Android SDK)
cd android
./gradlew assembleDebug
```

---

## 5. End User Aspects

- **Welcoming Child-Friendly Interface:** Rounded pastel cards, friendly typography (`Fredoka` + `Nunito`), smooth bounce animations, and **Ticky** the animated smiling clock mascot with 6 poses (`happy`, `learn`, `play`, `lab`, `trophy`, `sleepy`).
- **Personalized Without Login:** Parents enter the child's nickname, avatar, age group (`3–5`, `6–8`, `9–12`), and preferred language (**English / Tamil / Hindi**) — saved locally with zero registration.
- **7 Guided Interactive Lessons:** Clock Numbers, Hour Hand, Minute Hand, Full Hours (`1:00`, `3:00`, `6:00`, `9:00`), Half Hours (`2:30`, `4:30`, `7:30`, `10:30`), 5 & 10-Minute Jumps (`2:05`, `2:15`, `2:30`, `4:20`), and Exact Minutes (`3:07`, `4:23`).
- **Touchscreen Analog Clock Simulator (Practice):** Drag pink (hour) and green (minute) hands smoothly with automatic AM/PM rollover, live digital readout, tap-to-speak audio, **Random Time**, **Reset (12:00)**, and `±5m / ±15m / +30m / ±1h` controls.
- **8 Interactive Games & Master Quiz:**
  - *10-Question Time Quiz* (all topics + breakdown + retry)
  - *Set the Clock* & *Read the Clock* (4 unique options, hints, progress dots)
  - *Match the Pair* (analog ↔ digital memory board)
  - *Daily Routine Matching* (Wake Up `7 AM`, Breakfast `8 AM`, School `9 AM`, Lunch `1 PM`, Play Time `4 PM`, Dinner `7 PM`, Sleep `9 PM` via tap or drag-and-drop)
  - *Order the Times* (chronological drag/tap sorting, Easy & Difficult)
  - *Before & After* (15/30-min jumps with side-by-side clock demos)
  - *Elapsed Time Challenge* (activity durations with dual clocks & step-by-step hints)
- **Rewards & Motivation:** Stars for every correct answer and completed lesson, confetti celebrations, daily star goals, streaks, levels, and 12 badges including **Time Beginner**, **Clock Explorer**, **Minute Master**, and **Time Champion**.
- **Parent Dashboard & Printable Reports:** Protected by a randomized math check (`a + b = ?`), featuring an Answer Accuracy donut chart, Games/Quizzes bar chart, lesson checklist, adjustable daily goal, topic-wise progress, 7-day weekly activity chart, and one-tap **Print / Export as PDF**.
- **Comfort & Controls:** Voice assistance, master volume slider, mute toggle, haptics, Light/Dark themes, text size (`Normal` / `Large` / `XL`), animation toggle, and grown-up-gated progress reset.

### How to Install the APK on Android
1. Copy `android/app/build/outputs/apk/debug/app-debug.apk` to your Android phone (or run `adb install -r android\app\build\outputs\apk\debug\app-debug.apk` via USB debugging).
2. Open it from the **Files** app, allow **Install unknown apps** if prompted, and tap **Install**.
3. Launch **Clockwise Kids** — works fully offline right after installation!

---

## 6. Outcomes

- **Complete Functional Application:** Delivered an end-to-end, offline-first educational app with **10 screens**, **7 guided lessons**, **8 interactive games/quizzes**, **3 full UI languages** (`134` translation keys each in EN/TA/HI), **12 badges**, and **voice assistance**.
- **Verified Logic & Data Integrity:** Passed automated checks for clock normalization, 24-hour round-trips (`0–23`), `addMinutes` wrap-around, `timeToWords`, SVG hand angles, unique quiz choice generation (150 iterations across difficulties), lesson/routine/badge validity, and 100% i18n key parity.
- **Verified Build & Installable APK:**
  - `npm run build` passed cleanly (`1680` modules, zero errors).
  - `npx cap sync android` passed with `@capacitor/app`, `@capacitor/haptics`, and `@capacitor/status-bar`.
  - Gradle `assembleDebug` succeeded (`166` actionable tasks) and generated a verified `4.03 MB` installable APK (`app-debug.apk`).
- **Version Control:** Tracked cleanly across **27+ commits** on [`demo-socs/25BCS075`](https://github.com/demo-socs/25BCS075) (`main` branch).
