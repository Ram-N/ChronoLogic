#!/usr/bin/env python3
"""Fetch biographical data from Wikidata/Wikipedia and append to people.json."""

import argparse
import csv
import json
import re
import sys
import time
import unicodedata
from pathlib import Path
from urllib.parse import quote

import requests

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
PEOPLE_JSON = PROJECT_ROOT / "public" / "data" / "people.json"
INPUT_DIR = SCRIPT_DIR / "input"

WIKIDATA_SPARQL = "https://query.wikidata.org/sparql"
WIKIPEDIA_SUMMARY = "https://en.wikipedia.org/api/rest_v1/page/summary"

USER_AGENT = "ChronoSense/1.0 (https://github.com/chronosense; educational project)"

REQUEST_DELAY = 0.5  # seconds between API calls

# Maps Wikidata occupation labels to ChronoSense game categories.
# First match wins, so order matters (more specific before general).
OCCUPATION_TO_CATEGORY = {
    # Rulers
    "pharaoh": "Rulers", "king": "Rulers", "queen regnant": "Rulers",
    "queen consort": "Rulers", "emperor": "Rulers", "empress": "Rulers",
    "sultan": "Rulers", "caliph": "Rulers", "monarch": "Rulers",
    "ruler": "Rulers", "shogun": "Rulers", "chief": "Rulers",
    "khan": "Rulers",
    # Military Leaders
    "military leader": "Military Leaders", "general": "Military Leaders",
    "admiral": "Military Leaders", "military officer": "Military Leaders",
    "military commander": "Military Leaders", "warlord": "Military Leaders",
    "warrior": "Military Leaders", "conqueror": "Military Leaders",
    # Political Leaders
    "politician": "Political Leaders", "statesman": "Political Leaders",
    "head of state": "Political Leaders", "president": "Political Leaders",
    "prime minister": "Political Leaders", "chancellor": "Political Leaders",
    "revolutionary": "Political Leaders", "activist": "Political Leaders",
    "civil rights advocate": "Political Leaders",
    # Scientists
    "physicist": "Scientists", "chemist": "Scientists",
    "mathematician": "Scientists", "biologist": "Scientists",
    "astronomer": "Scientists", "geographer": "Scientists",
    "naturalist": "Scientists", "scientist": "Scientists",
    "botanist": "Scientists", "zoologist": "Scientists",
    "geologist": "Scientists", "physician": "Scientists",
    "engineer": "Scientists", "anatomist": "Scientists",
    # Philosophers
    "philosopher": "Philosophers",
    # Writers
    "writer": "Writers", "poet": "Writers", "novelist": "Writers",
    "playwright": "Writers", "author": "Writers", "essayist": "Writers",
    "historian": "Writers", "dramatist": "Writers", "lyricist": "Writers",
    # Artists
    "painter": "Artists", "sculptor": "Artists", "architect": "Artists",
    "artist": "Artists", "illustrator": "Artists", "printmaker": "Artists",
    "engraver": "Artists", "photographer": "Artists",
    # Musicians
    "composer": "Musicians", "musician": "Musicians", "singer": "Musicians",
    "pianist": "Musicians", "violinist": "Musicians", "conductor": "Musicians",
    # Inventors
    "inventor": "Inventors",
    # Explorers
    "explorer": "Explorers", "navigator": "Explorers",
    "cartographer": "Explorers",
    # Religious Leaders
    "religious leader": "Religious Leaders", "theologian": "Religious Leaders",
    "pope": "Religious Leaders", "imam": "Religious Leaders",
    "bishop": "Religious Leaders", "monk": "Religious Leaders",
    "missionary": "Religious Leaders", "preacher": "Religious Leaders",
    "saint": "Religious Leaders",
}


def name_to_id(name: str) -> str:
    """Convert a display name to a kebab-case id."""
    nfkd = unicodedata.normalize("NFKD", name)
    ascii_name = nfkd.encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_name.lower()).strip("-")
    return slug


def sparql_get(sparql: str) -> list[dict] | None:
    """Run a SPARQL query against Wikidata with retries."""
    for attempt in range(3):
        try:
            resp = requests.get(
                WIKIDATA_SPARQL,
                params={"query": sparql, "format": "json"},
                headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
                timeout=30,
            )
            if resp.status_code in (429, 502, 503):
                wait = 2 ** (attempt + 1)
                print(f"  Wikidata {resp.status_code}, retrying in {wait}s...", file=sys.stderr)
                time.sleep(wait)
                continue
            resp.raise_for_status()
            return resp.json().get("results", {}).get("bindings", [])
        except requests.RequestException as e:
            print(f"  Wikidata error: {e}", file=sys.stderr)
            if attempt < 2:
                time.sleep(2 ** (attempt + 1))
                continue
            return None
    return None


def query_wikidata(entity_id: str) -> dict | None:
    """Query Wikidata for birth/death year and birth place by entity ID."""
    sparql = f"""
    SELECT ?birthDate ?deathDate ?birthPlaceLabel WHERE {{
      OPTIONAL {{ wd:{entity_id} wdt:P569 ?birthDate . }}
      OPTIONAL {{ wd:{entity_id} wdt:P570 ?deathDate . }}
      OPTIONAL {{ wd:{entity_id} wdt:P19 ?birthPlace . }}
      SERVICE wikibase:label {{ bd:serviceParam wikibase:language "en" . }}
    }}
    LIMIT 1
    """
    results = sparql_get(sparql)
    return results[0] if results else None


def query_wikidata_occupations(entity_id: str) -> list[str]:
    """Query Wikidata for occupation labels by entity ID."""
    sparql = f"""
    SELECT ?occLabel WHERE {{
      wd:{entity_id} wdt:P106 ?occ .
      SERVICE wikibase:label {{ bd:serviceParam wikibase:language "en" . }}
    }}
    """
    results = sparql_get(sparql)
    if not results:
        return []
    return [r["occLabel"]["value"] for r in results if "occLabel" in r]


def occupations_to_categories(occupations: list[str]) -> list[str]:
    """Map Wikidata occupation labels to ChronoSense game categories."""
    categories = []
    seen = set()
    for occ in occupations:
        occ_lower = occ.lower()
        for keyword, category in OCCUPATION_TO_CATEGORY.items():
            if keyword in occ_lower and category not in seen:
                categories.append(category)
                seen.add(category)
    return categories


def parse_year(date_str: str) -> int | None:
    """Extract year from ISO date string, handling BCE dates (negative years)."""
    if not date_str:
        return None
    match = re.match(r"^(-?\d+)", date_str)
    if match:
        return int(match.group(1))
    return None


def query_wikipedia(slug: str) -> dict | None:
    """Query Wikipedia REST API for page summary."""
    url = f"{WIKIPEDIA_SUMMARY}/{quote(slug, safe='')}"
    for attempt in range(3):
        try:
            resp = requests.get(
                url,
                headers={"User-Agent": USER_AGENT},
                timeout=15,
            )
            if resp.status_code in (429, 502, 503):
                wait = 2 ** (attempt + 1)
                print(f"  Wikipedia {resp.status_code}, retrying in {wait}s...", file=sys.stderr)
                time.sleep(wait)
                continue
            resp.raise_for_status()
            return resp.json()
        except requests.RequestException as e:
            print(f"  Wikipedia error: {e}", file=sys.stderr)
            if attempt < 2:
                time.sleep(2 ** (attempt + 1))
                continue
            return None
    return None


def truncate_description(text: str, max_len: int = 200) -> str:
    """Truncate text to max_len, breaking at sentence or word boundary."""
    if len(text) <= max_len:
        return text
    truncated = text[:max_len]
    last_period = truncated.rfind(". ")
    if last_period > max_len // 2:
        return truncated[: last_period + 1]
    last_space = truncated.rfind(" ")
    if last_space > 0:
        return truncated[:last_space]
    return truncated


def enrich_with_llm(entries: list[dict]) -> list[dict]:
    """Stub for LLM enrichment of region, interestingFacts, description."""
    print("LLM enrichment not yet implemented. Skipping --enrich step.", file=sys.stderr)
    return entries


def fetch_person(row: dict) -> dict | None:
    """Fetch data for a single person from Wikipedia (summary + entity ID) then Wikidata."""
    name = row["name"]
    slug = row["wikipedia_slug"]
    difficulty = row.get("difficulty", "").strip() or "medium"
    csv_categories = row.get("categories", "").strip()

    # Step 1: Wikipedia summary — gets description and Wikibase entity ID.
    print(f"  Fetching Wikipedia summary for {name}...")
    wiki_data = query_wikipedia(slug)
    time.sleep(REQUEST_DELAY)

    entity_id = None
    description = ""
    if wiki_data:
        entity_id = wiki_data.get("wikibase_item")
        extract = wiki_data.get("extract", "")
        wiki_desc = wiki_data.get("description", "")
        description = truncate_description(extract) if extract else wiki_desc

    if not entity_id:
        print(f"  WARNING: No Wikibase entity for '{slug}', skipping", file=sys.stderr)
        return None

    # Step 2: Wikidata SPARQL — get structured birth/death/birthplace by entity ID.
    print(f"  Fetching Wikidata ({entity_id}) for {name}...")
    wikidata = query_wikidata(entity_id)
    time.sleep(REQUEST_DELAY)

    if not wikidata:
        print(f"  WARNING: No Wikidata results for {entity_id}, skipping", file=sys.stderr)
        return None

    birth_date = wikidata.get("birthDate", {}).get("value", "")
    death_date = wikidata.get("deathDate", {}).get("value", "")
    birth_place = wikidata.get("birthPlaceLabel", {}).get("value", "")

    birth_year = parse_year(birth_date)
    death_year = parse_year(death_date)

    if birth_year is None:
        print(f"  WARNING: No birth year for '{name}', skipping", file=sys.stderr)
        return None

    # Step 3: Categories — use CSV if provided, otherwise derive from Wikidata occupations.
    if csv_categories:
        categories = [c.strip() for c in csv_categories.split("|")]
    else:
        print(f"  Fetching occupations ({entity_id}) for {name}...")
        occupations = query_wikidata_occupations(entity_id)
        time.sleep(REQUEST_DELAY)
        categories = occupations_to_categories(occupations)
        if categories:
            print(f"  Derived categories: {categories}")
        else:
            print(f"  WARNING: No categories derived for '{name}', using ['Historical Figures']",
                  file=sys.stderr)
            categories = ["Historical Figures"]

    entry = {
        "id": name_to_id(name),
        "name": name,
        "birthYear": birth_year,
        "deathYear": death_year,
        "description": description,
        "categories": categories,
        "region": "",
        "difficulty": difficulty,
        "birthPlace": birth_place,
        "wikipedia": f"https://en.wikipedia.org/wiki/{slug}",
        "interestingFacts": [],
    }
    return entry


def main():
    parser = argparse.ArgumentParser(description="Fetch people data from Wikipedia/Wikidata")
    parser.add_argument(
        "--input", type=Path, nargs="*",
        help="Input CSV file(s). Defaults to all *.csv files in scripts/input/",
    )
    parser.add_argument(
        "--output", type=Path, default=PEOPLE_JSON, help="Output people.json path"
    )
    parser.add_argument(
        "--enrich", action="store_true", help="Use LLM to fill region/interestingFacts (stub)"
    )
    args = parser.parse_args()

    # Resolve input CSV files
    if args.input:
        csv_files = args.input
    else:
        csv_files = sorted(INPUT_DIR.glob("*.csv"))

    if not csv_files:
        print(f"Error: No CSV files found in {INPUT_DIR}", file=sys.stderr)
        sys.exit(1)

    # Read all CSV files
    rows = []
    for csv_file in csv_files:
        if not csv_file.exists():
            print(f"Error: Input file not found: {csv_file}", file=sys.stderr)
            sys.exit(1)
        with open(csv_file, newline="", encoding="utf-8") as f:
            file_rows = list(csv.DictReader(f))
        print(f"Read {len(file_rows)} entries from {csv_file}")
        rows.extend(file_rows)

    if not rows:
        print("No entries in CSV file(s).", file=sys.stderr)
        sys.exit(1)

    # Read existing people.json
    existing = []
    if args.output.exists():
        with open(args.output, encoding="utf-8") as f:
            existing = json.load(f)

    existing_ids = {p["id"] for p in existing}
    print(f"Existing people.json has {len(existing)} entries")

    # Process each row
    added = 0
    skipped = 0
    failed = 0
    new_entries = []

    for row in rows:
        name = row["name"]
        entry_id = name_to_id(name)

        if entry_id in existing_ids:
            print(f"  SKIP: '{name}' (id: {entry_id}) already exists")
            skipped += 1
            continue

        print(f"\nProcessing: {name}")
        entry = fetch_person(row)
        if entry:
            new_entries.append(entry)
            existing_ids.add(entry["id"])
            added += 1
        else:
            failed += 1

    # LLM enrichment (stubbed)
    if args.enrich and new_entries:
        new_entries = enrich_with_llm(new_entries)

    # Merge and write
    if new_entries:
        combined = existing + new_entries
        combined.sort(key=lambda p: p["id"])
        with open(args.output, "w", encoding="utf-8") as f:
            json.dump(combined, f, indent=2, ensure_ascii=False)
            f.write("\n")
        print(f"\nWrote {len(combined)} entries to {args.output}")

    # Summary
    print(f"\n--- Summary ---")
    print(f"Added:   {added}")
    print(f"Skipped: {skipped} (already existed)")
    print(f"Failed:  {failed}")


if __name__ == "__main__":
    main()
