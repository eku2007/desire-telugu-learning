# DESIRE — Gamified Telugu Learning Application

**DESIRE** is a mobile-first, dark gaming-themed web app designed to take a complete beginner from **zero Telugu** to confident everyday conversation across **7 progressive RPG worlds**, interactive games, boss battles, listening/speaking labs, and Hinglish explanations.

## Quick Start (Beginner-Friendly)

1. Open this folder in your terminal.
2. Install packages:
   ```bash
   npm install
   ```
3. Start the app:
   ```bash
   npm run dev
   ```
4. Open the local URL shown in your terminal (usually `http://localhost:5173`).

> **No Firebase account is needed!** DESIRE works completely offline right out of the box using Guest Mode and `localStorage` persistence.

## What's Inside

- **7 Progressive Learning Worlds** (XP + Boss Battle locked progression):
  1. Telugu Newbie (vowels, consonants, greetings, yes/no, intro)
  2. Word Explorer (numbers, family, food, colors, places, verbs)
  3. Sentence Builder (pronouns, SOV present tense, questions, negatives)
  4. Conversation Rookie (daily routines, friends, shopping)
  5. Telugu Speaker (past & future tense, spoken expressions)
  6. Telugu Pro (conjunctions, workplace & travel fluency)
  7. Telugu Hero (opinions, storytelling, final hero mastery)
- **9 Playable Game Modes**: Word Match, Quiz Battle, Sentence Builder, Fill the Blank, Listening Challenge, Speaking Challenge, Conversation Quest, Boss Battle, Daily Challenge (with spaced revision).
- **Full Gamification**: XP, Levels (with level-up celebration), Coins, Daily Streaks, Hearts (auto-regen + coin refill), Daily Missions (claimable rewards), Achievements & Badges, Vocabulary Vault.
- **PWA Support**: Installable manifest (`public/manifest.webmanifest`) and offline app-shell caching (`public/sw.js`).

## Optional Firebase Setup (Cloud Sync)

When you are ready to connect Firebase Authentication & Cloud Firestore:

1. Create a free project at [console.firebase.google.com](https://console.firebase.google.com).
2. Install the SDK:
   ```bash
   npm install firebase
   ```
3. Copy `.env.example` to `.env` and fill in your `VITE_FIREBASE_*` keys.
4. Restart `npm run dev` — the Settings screen will automatically detect that Firebase is configured.

## Project Structure

```text
src/
  components/    # Reusable UI (AppShell, AvatarBadge, SpeakButton, NoHeartsModal)
  context/       # GameContext (XP, levels, streaks, hearts, missions, spaced revision)
  data/
    worlds/      # Structured Telugu curriculum (Worlds 1-7)
    curriculum.js
    conversations.js
    gamification.js
  pages/         # All 16 interactive screens
  services/      # audio.js (TTS/SFX/SpeechRecognition), storage.js, firebase.js
  styles/        # Dark gaming design system (tokens.css, global.css, components.css)
```
