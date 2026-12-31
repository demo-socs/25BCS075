# 🕰️ Clockwise Kids

An interactive, mobile-first educational application that helps kids master analog and digital clocks, daily routines, AM/PM, and elapsed time — built with **React**, **Vite (JavaScript)**, and **Capacitor** for Android (`com.clockwisekids.app`).

---

## ✨ Key Features

- **Interactive Draggable Analog Clock:** Smooth touch/pointer dragging for both the **red hour hand** and **teal minute hand**, with automatic hour carry-over past 12, optional 05–55 minute ring, quarter-hour "pizza slice" overlays, and hand labels.
- **6 Guided Lessons (`Learn` tab):**
  1. Meet the Clock (hour vs. minute hand)
  2. O'Clock Hours (`:00`)
  3. Half Past (`:30`)
  4. Quarter Hours (`:15` & `:45`)
  5. Counting by 5s
  6. AM, PM & Daily Life
- **5 Arcade Mini-Games (`Play` tab)** with Easy / Medium / Hard difficulty:
  - **Set the Clock** — Drag hands to match the target time
  - **Read the Clock** — Multiple-choice analog-to-digital quiz
  - **Match the Pair** — Analog & digital memory matching board
  - **Daily Routines** — Match meals, school, play, and bedtime to real clocks
  - **Time Travel** — Elapsed time jumps (+15m, +30m, +45m, +1h, +1.5h)
- **Clock Lab (`Lab` tab):** Free-play sandbox with dynamic AM/PM sky backdrop (morning, afternoon, evening, night), 12h/24h toggle, spoken time narration (`speechSynthesis`), real-time button, and quick time jump controls.
- **Rewards & Progress (`Awards` tab):** Offline-first `localStorage` persistence, daily star goals, streaks, learner levels, 8 avatar choices, 12 unlockable stickers, sound/haptics toggles, and a grown-up math gate before resetting progress.
- **100% Offline Audio & Haptics:** Synthesized Web Audio API chimes/ticks plus safe Capacitor Haptics & StatusBar integration.

---

## 📁 Project Structure

```text
clockwisekids/
├── android/                  # Capacitor Android project (com.clockwisekids.app)
├── public/
│   ├── icon.svg              # Vector app icon
│   └── manifest.json         # Web app manifest
├── src/
│   ├── components/
│   │   ├── clock/            # AnalogClock, DigitalReadout
│   │   ├── common/           # TopBar, BottomNav, ProgressBar, ConfettiBurst, Modals
│   │   └── games/            # SetClock, ReadClock, MatchPairs, Routine, ElapsedTime
│   ├── context/
│   │   └── AppContext.jsx    # Global state, localStorage persistence & Capacitor hooks
│   ├── data/                 # lessons.js, badges.js, routines.js, avatars.js
│   ├── screens/              # Home, Learn, LessonPlayer, Play, Sandbox, Progress
│   ├── styles/
│   │   └── index.css         # Mobile-first design tokens & animations
│   ├── utils/                # timeHelpers.js, sound.js, haptics.js
│   ├── App.jsx
│   └── main.jsx
├── capacitor.config.json     # appId: com.clockwisekids.app
├── index.html
├── package.json
└── vite.config.js
```

---

## 🚀 Getting Started

### Run Web Preview
```bash
npm install
npm run dev
```

### Build Production Bundle
```bash
npm run build
```

### Sync & Open Android (Capacitor)
```bash
npm run cap:sync
npm run cap:open
```

Android package ID is configured in `capacitor.config.json` as:
```
com.clockwisekids.app
```

---

## 🛠️ Tech Stack

- **UI:** React 19 + Vite 6 (JavaScript)
- **Icons:** Lucide React
- **Native Shell:** Capacitor 7 (`@capacitor/core`, `@capacitor/android`, `@capacitor/haptics`, `@capacitor/status-bar`)
- **Audio:** Web Audio API + Speech Synthesis API
- **Persistence:** Offline-first `localStorage`
