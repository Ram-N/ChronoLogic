# ChronoSense — Quick Start

History education game: guess how far apart two historical figures lived.

## Run It

```bash
cd /home/ram/projects/ChronoSense
npm run dev
```

App opens at http://localhost:5173

## Build for Production

```bash
npm run build        # outputs to dist/
npm run preview      # preview the production build locally
```

## Project Layout

```
src/
├── views/           # 4 pages: Home, Game, Results, Settings
├── stores/          # people.js (data), game.js (state + scoring)
├── components/game/ # PersonCard, AnswerButtons, Timeline, Bio, Connection, Score
├── utils/           # scoring.js (buckets + gap calc), connections.js (fun facts)
└── router/          # 4 lazy-loaded routes: / /play /results /settings
public/data/         # people.json — 109 historical figures (static, no API)
docs/                # 01_App_Idea.md, 02_Implementation_Log.md
```

## Game Flow

1. **Home** (`/`) — pick difficulty + categories, click Start
2. **Play** (`/play`) — see two names, pick a time-gap bucket
3. **Reveal** (same page) — timeline visualization, bios, connection fact, score
4. **Results** (`/results`) — session stats, round history, play again

## Key Files to Edit

| What | Where |
|---|---|
| Add/edit historical figures | `public/data/people.json` |
| Scoring logic & buckets | `src/utils/scoring.js` |
| Connection text templates | `src/utils/connections.js` |
| Game state & round logic | `src/stores/game.js` |
| Timeline visualization | `src/components/game/TimelineVisualization.vue` |
| Colors & theme | `tailwind.config.js` |

## People Data Format

Each entry in `public/data/people.json`:

```json
{
  "id": "leonardo-da-vinci",
  "name": "Leonardo da Vinci",
  "birthYear": 1452,
  "deathYear": 1519,
  "description": "Renaissance polymath...",
  "categories": ["Artists", "Inventors", "Scientists"],
  "region": "Renaissance Europe",
  "difficulty": "easy",
  "birthPlace": "Vinci, Italy",
  "wikipedia": "https://en.wikipedia.org/wiki/Leonardo_da_Vinci",
  "interestingFacts": ["Fact 1", "Fact 2"]
}
```

BCE dates use negative numbers (e.g., Cleopatra: `birthYear: -69`).

## No Tests Yet

There are no automated tests. To verify manually:

1. `npm run dev` — home page loads, shows figure count
2. Click Start — two names appear with 7 answer buttons
3. Pick an answer — timeline, bios, and score appear
4. Click Next Pair — new round, score carries over
5. Change difficulty/categories — filtered set is used
6. `npm run build` — builds without errors

## Deployment

Not yet deployed. Options:

- **GitHub Pages**: Create org "ChronoSense", repo `chronosense.github.io`, add GH Actions workflow
- **Vercel**: `vercel.json` is already configured, just connect the repo

## Troubleshooting

**Blank page / no figures**: Check browser console. `people.json` must be at `public/data/people.json` (served as `/data/people.json`).

**Build fails**: Run `npm install` first. Requires Node 18+.

**Styles missing**: Tailwind processes `src/style.css`. Make sure `postcss.config.js` and `tailwind.config.js` exist.
