# Wikipedia Data Pipeline

**Date:** 2026-08-17
**Status:** Working, LLM enrichment stubbed

---

## Purpose

Adding historical figures to `public/data/people.json` by hand is tedious and error-prone. This pipeline takes a CSV of names + Wikipedia slugs, fetches structured biographical data from Wikidata and Wikipedia (no API keys needed), and appends new entries to the JSON file.

Fields that require human judgment (`region`, `interestingFacts`) get empty defaults, with an `--enrich` LLM hook stubbed out for later.

---

## Files

```
scripts/
├── fetch_people.py          # Main pipeline script
└── input/
    └── people.csv           # Input CSV (add rows here)
```

---

## Usage

```bash
# Process all *.csv files in scripts/input/
python3 scripts/fetch_people.py

# Process specific file(s)
python3 scripts/fetch_people.py --input scripts/input/renaissance.csv
python3 scripts/fetch_people.py --input scripts/input/ancient.csv scripts/input/modern.csv

# Custom output path
python3 scripts/fetch_people.py --output path/to/people.json

# With LLM enrichment (stub — prints message and continues)
python3 scripts/fetch_people.py --enrich
```

By default, the script reads every `*.csv` file in `scripts/input/`. You can have as many CSV files as you like with any names — `ancient.csv`, `scientists.csv`, `batch3.csv`, etc.

The script is idempotent — running it twice with the same CSV adds nothing the second time.

---

## Input CSV Format

Place any number of `.csv` files in `scripts/input/`. Only `name` and `wikipedia_slug` are required columns. The other columns are optional — if omitted, they are derived automatically.

```csv
name,wikipedia_slug,difficulty,categories
Caravaggio,Caravaggio,,
Boudicca,Boudica,,
Akhenaten,Akhenaten,expert,Rulers
```

| Column | Required | Default if omitted |
|---|---|---|
| `name` | Yes | — |
| `wikipedia_slug` | Yes | — |
| `difficulty` | No | `medium` |
| `categories` | No | Derived from Wikidata occupations (see below) |

### Finding the Wikipedia slug

Go to the person's Wikipedia page. The slug is the last part of the URL:

```
https://en.wikipedia.org/wiki/Tycho_Brahe
                                ^^^^^^^^^^^ this part
```

Redirects work — `Boudica` redirects to `Boudicca` and the script handles it.

---

## How It Works

```
For each CSV row:
1. Wikipedia REST API  →  description + Wikibase entity ID (e.g. Q42207)
2. Wikidata SPARQL     →  birth year, death year, birth place (by entity ID)
3. Wikidata SPARQL     →  occupations (only if categories not in CSV)
4. Map occupations to game categories
5. Build people.json entry, skip if id already exists
```

### Why Wikipedia first?

Wikipedia's REST API handles article redirects (e.g. `Sor_Juana_Inés_de_la_Cruz` → `Juana Inés de la Cruz`) and returns the Wikibase entity ID. Querying Wikidata directly by slug fails on redirects and non-ASCII characters.

### Category derivation

When `categories` is left blank in the CSV, the script queries Wikidata for the person's occupations (P106) and maps them to game categories using a built-in lookup table:

| Wikidata occupation | Game category |
|---|---|
| painter, sculptor, architect, ... | Artists |
| composer, musician, singer, ... | Musicians |
| writer, poet, novelist, playwright, ... | Writers |
| philosopher | Philosophers |
| physicist, chemist, astronomer, ... | Scientists |
| inventor | Inventors |
| explorer, navigator | Explorers |
| pharaoh, king, emperor, sultan, ... | Rulers |
| military leader, general, admiral, ... | Military Leaders |
| politician, statesman, president, ... | Political Leaders |
| theologian, pope, bishop, ... | Religious Leaders |

A person can get multiple categories (e.g. Montesquieu → Writers, Political Leaders, Philosophers). If no occupations match, the fallback is `["Historical Figures"]`.

### Field mapping

| people.json field | Source |
|---|---|
| `id` | Generated from name (kebab-case, ASCII-folded) |
| `name` | CSV `name` column |
| `birthYear` | Wikidata P569, negative for BCE |
| `deathYear` | Wikidata P570, `null` if alive |
| `description` | Wikipedia `extract`, truncated to ~200 chars |
| `categories` | CSV if provided, otherwise derived from Wikidata P106 |
| `region` | `""` — fill manually or via `--enrich` later |
| `difficulty` | CSV if provided, otherwise `medium` |
| `birthPlace` | Wikidata P19 label |
| `wikipedia` | `https://en.wikipedia.org/wiki/{slug}` |
| `interestingFacts` | `[]` — fill manually or via `--enrich` later |

---

## Rate Limiting and Retries

- 0.5s delay between API calls
- Automatic retry (3 attempts, exponential backoff) on 429/502/503 errors
- No API keys required — both Wikidata SPARQL and Wikipedia REST are public

---

## Error Handling

| Scenario | Behavior |
|---|---|
| No Wikipedia article found | Skips entry, prints warning |
| No Wikidata entity | Skips entry, prints warning |
| No birth year in Wikidata | Skips entry (birth year is essential for the game) |
| Wikipedia API down | Retries 3 times, then skips |
| Wikidata rate limited | Retries with backoff, then skips |
| Entry ID already in people.json | Skips silently |

All warnings go to stderr. The script continues processing remaining entries.

---

## `--enrich` Flag (Stub)

When `--enrich` is passed with new entries to process, the script prints:

```
LLM enrichment not yet implemented. Skipping --enrich step.
```

The function signature (`enrich_with_llm`) is in place to wire up later for filling `region`, `interestingFacts`, and polishing `description`.

---

## Dependencies

Only `requests` + Python stdlib. No additional packages needed.
