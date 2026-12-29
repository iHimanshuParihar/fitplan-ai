<img width="1440" height="1365" alt="07-settings" src="https://github.com/user-attachments/assets/7f770046-acf7-4d69-97f2-43b2927aaefb" />
<img width="1440" height="1490" alt="06-profile" src="https://github.com/user-attachments/assets/31a5cfe5-f1d5-4194-a103-6cf4be7aaf01" />
<img width="1440" height="2059" alt="05-progress" src="https://github.com/user-attachments/assets/8fe4b14b-97b5-421b-9993-c66748ed5367" />
<img width="1440" height="1279" alt="04-workout" src="https://github.com/user-attachments/assets/d2c12a3b-2a29-43d8-ae68-f7e1558d2a7f" />
<img width="1440" height="1345" alt="03-diary" src="https://github.com/user-attachments/assets/e0165f45-b328-43aa-abbf-5e6dacab017d" />
<img width="1440" height="9908" alt="02-recipes" src="https://github.com/user-attachments/assets/70ac8efc-8d38-4072-9195-9d763c50b03a" />
<img width="1440" height="2536" alt="01-dashboard" src="https://github.com/user-attachments/assets/b70d601a-3cc8-4e39-8d0e-3c2e1cf8e9c5" />
# FitPlan AI

An offline-first, zero-dependency wellness web app combining calorie & macro tracking, **65 preloaded Indian recipes**, live hydration (cups), 30-day step history, automatic intermittent fasting, habits, an **HD anatomical muscle recovery map**, a **60fps animated workout player**, and a domain-locked **English / Hindi / Hinglish Voice Coach**.

## Key Features
- **5 Luxury Themes (Light & Dark)** — Warm Ivory & Obsidian, Midnight Navy & Gold, Porcelain & Cobalt, Sand & Terracotta, and Alabaster & Emerald (switchable live from the sidebar or Settings).
- **Dashboard & Daily Tracking** — Calories & macros, micronutrients & fiber estimate (fiber, sugar, sodium, water from food), sculpted cup hydration tracker, step tracker with 30-day sync & live pedometer, daily habits, Bio-Readiness score, and custom editable calorie/step/water goals.
- **Automatic Intermittent Fasting** — Choose `12:12`–`20:4` and your first meal time with a friendly Hour/Min/AM-PM picker & quick presets. The shimmering 24-hour timeline automatically transitions across *Eat Now*, *Digesting*, *Fasting*, *Fat Burning*, and *Deep Burn*.
- **Indian Recipes, Thali Builder & Weekly Grocery** — 65 dishes with real food photos, macros, water content, serving multiplier, Craving Cracker swaps, **Barcode Scanner** (OpenFoodFacts API), and a categorized 7-day **Weekly Grocery Checklist** with persistent check-off state.
- **Animated Workouts & Recovery** — 7-day workout planner, custom workout builder, **2-bone IK Canvas athlete animations**, **HD Front & Back Muscle Recovery Map** (72-hour fatigue tracker), and **5-minute Mobility & Stretch Sessions**.
- **Domain-Locked Voice Coach (English + Hindi/Hinglish)** — Log meals/water/steps/weight/measurements/habits, get ingredient-based recipe ideas, build pain-safe workouts (*knee, back, shoulder, wrist, ankle, neck*) with one-tap launch, and politely refuses off-topic prompts.
- **Local Multi-User Auth & Privacy** — Client-side salted SHA-256 Sign Up / Log In, isolated per-user `localStorage`, plus a one-click Demo Account. Settings includes theme gallery, units, reminders, permissions, Gemini AI key config, JSON/CSV exports, and **Log Out**.

## Run Locally
Open `index.html` directly in any browser, or serve locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000/`.
*(Optional: add a Gemini API key in **Settings** for AI photo estimation, custom plans, and enhanced coach responses.)*

## Files
- `index.html` — App shell & PWA markup
- `styles.css` — Full design system & 5 Light/Dark theme palettes
- `app.js` — Core views, state persistence, fasting engine, goals & Voice Actions bridge
- `features.js` — HD Muscle Recovery Map, Mobility Sessions, Weekly Grocery, Micronutrients & Barcode lookup
- `voice-agent.js` — Domain-locked Voice Coach with Hinglish NLU & neural/Gemini/browser TTS support
- `animations.js` — 60fps 2-bone IK Canvas workout character engine
- `recipes.js` — 65 preloaded Indian recipes & nutrition data
- `auth.js` — Multi-user salted SHA-256 auth & demo seed data
- `extras.js` — Bio-Readiness score, Indian Thali optimizer, Craving Cracker & Circadian rhythm
- `sw.js` & `manifest.webmanifest` — Offline service worker & PWA manifest
- `images/` — Editorial Indian food photography
