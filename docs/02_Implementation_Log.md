# ChronoLogic — Implementation Log

**Date:** 2026-08-16
**Status:** MVP complete, not yet deployed

---

## What Was Built

A fully functional Vue 3 single-page application implementing the core ChronoPairs game loop. The architecture mirrors the LitMap project (`/home/ram/projects/LitMap/vue-app/`).

### Tech Stack

- **Vue 3** (Composition API, `<script setup>`)
- **Vite 5** (build tool, dev server)
- **Pinia** (state management)
- **Vue Router** (client-side routing, lazy-loaded views)
- **Tailwind CSS 3** (utility-first styling)
- **Lucide Vue** (icons)

### Project Structure

```
ChronoLogic/
├── package.json
├── vite.config.js            # @ alias → src/, vue-vendor chunk splitting
├── tailwind.config.js        # parchment/ink/accent/timeline color palette
├── postcss.config.js
├── vercel.json               # Vercel deployment config
├── index.html                # Libre Baskerville font loaded
├── public/
│   ├── favicon.svg           # Simple "CS" circle icon
│   └── data/people.json      # 109 historical figures (static data)
├── docs/
│   ├── 01_App_Idea.md        # Original concept document
│   └── 02_Implementation_Log.md  # This file
└── src/
    ├── main.js               # App init: Pinia + Router + error handler
    ├── App.vue               # Root: loads people data on mount, paper texture bg
    ├── style.css             # Tailwind directives + touch-target/safe-area utilities
    ├── router/index.js       # 4 routes (/, /play, /results, /settings)
    ├── stores/
    │   ├── people.js         # Loads people.json, exposes filtering getters
    │   └── game.js           # Round state, session scoring, difficulty/category settings
    ├── utils/
    │   ├── scoring.js        # Bucket definitions, gap calculation, score computation
    │   └── connections.js    # Generates connection text between two figures
    ├── views/
    │   ├── HomeView.vue      # Landing: title, difficulty picker, category chips, start button
    │   ├── GameView.vue      # Question phase + reveal phase (toggled by isRevealed state)
    │   ├── ResultsView.vue   # End-of-session stats + round history list
    │   └── SettingsView.vue  # Difficulty + category filters with pool size count
    └── components/game/
        ├── PersonCard.vue              # Name + categories (no dates shown during question)
        ├── AnswerButtons.vue           # 7 bucket buttons in a vertical list
        ├── TimelineVisualization.vue   # Horizontal lifespan bars with overlap highlighting
        ├── BiographyCard.vue           # Name, years, description, facts, Wikipedia link
        ├── ConnectionCard.vue          # "Mind-blown" connection fact with lightbulb icon
        └── ScoreDisplay.vue            # Score / streak / round counter in top bar
```

---

## Key Design Decisions

### Single GameView with state toggle (not separate routes)
The plan considered `/play` and `/reveal` as separate routes but recommended a single `GameView.vue` with `isRevealed` state. This was implemented — simpler, no awkward route transitions mid-round.

### Static JSON data (no API)
People data is a static file in `public/data/people.json`, fetched on app mount. Same pattern as LitMap's book data. No backend needed.

### Scoring system
- 7 answer buckets: Contemporaries, <50y, 50–100y, 100–250y, 250–500y, 500–1000y, 1000+y
- Exact match: 100 pts, off-by-1: 50 pts, off-by-2: 20 pts, more: 0 pts
- Streak multiplier: 1 + (streak × 0.1) on exact matches

### BCE year handling
Birth/death years for ancient figures use negative numbers (e.g., Cleopatra: birthYear -69, deathYear -30). The `formatYear()` helper renders these as "69 BCE". The gap/overlap calculations work correctly with negative years.

### Color palette (history/parchment theme)
- `parchment-50/100/200/300` — warm off-white backgrounds
- `ink-700/500/300` — dark brown text hierarchy
- `accent-teal` (#3D6960) — primary actions (buttons, positive feedback)
- `accent-copper` (#B8763E) — secondary accent (streaks, category chips)
- `timeline-barA` (#C17A3A), `timeline-barB` (#3D6960), `timeline-overlap` (#E8C547)

---

## People Database Stats

- **109 total figures**
- By difficulty: 41 easy, 47 medium, 21 expert
- 11 categories: Rulers (35), Scientists (23), Military Leaders (19), Writers (18), Philosophers (17), Political Leaders (12), Inventors (10), Religious Leaders (10), Explorers (7), Musicians (5), Artists (4)
- Regions covered: Ancient Egypt, Ancient Greece, Ancient Rome, Ancient China, India, Central Asia, Islamic Golden Age, Medieval Europe, Renaissance Europe, Modern Europe, Japan, Africa, Americas

---

## What Works

- `npm run dev` — app loads, home page renders
- Click "Start Playing" — two random people appear
- Select an answer bucket — reveals timeline, bios, connection fact, score
- Click "Next Pair" — new pair, score carries over
- Difficulty and category filtering works (on home page and settings page)
- Streak tracking and scoring
- Results page shows session summary and round history
- `npm run build` — production build succeeds (~39KB gzipped for vue-vendor, ~4KB for app code)

---

## What's NOT Done Yet

### Deployment
- `vercel.json` is configured but the app is not deployed anywhere
- Plan was to create a GitHub org named "ChronoLogic" and deploy to `chronologic.github.io`
- Alternative: deploy via Vercel

### Not in MVP scope (future)
- Events mode (Person vs Event, Event vs Event)
- Story mode (era progression)
- Daily Challenge
- Lightning / Survival modes
- Multiplayer
- Geography mode / maps
- Adaptive difficulty / spaced repetition
- Portraits / images
- Local storage persistence (scores, history)
- User accounts

### Polish items not yet addressed
- Animations on timeline bars (CSS transitions are in place but not tested)
- Transition animations between question/reveal phases
- Mobile testing and responsive tweaks
- Accessibility audit
- SPA fallback for GitHub Pages (404.html redirect trick)

---

## How to Resume

```bash
cd /home/ram/projects/ChronoLogic
npm run dev
# App runs at http://localhost:5173
```

### Next steps (in suggested order)
1. Create GitHub org "ChronoLogic" at https://github.com/organizations/plan
2. Create repo `chronologic.github.io` under the org
3. Set up GitHub Actions workflow for Pages deployment (or use Vercel)
4. Push code and verify deployment
5. Play-test and fix any UX issues
6. Add more expert-level figures (currently 21, target was 25)
