#!/usr/bin/env node

import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = join(__dirname, '..', 'public', 'data', 'people.json');

// ANSI helpers
const c = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
};

function bar(count, max, width = 30) {
  const filled = Math.round((count / max) * width);
  return '█'.repeat(filled) + '░'.repeat(width - filled);
}

function heading(title) {
  const line = '─'.repeat(60);
  console.log(`\n${c.cyan}${line}${c.reset}`);
  console.log(`${c.bold}${c.cyan}  ${title}${c.reset}`);
  console.log(`${c.cyan}${line}${c.reset}`);
}

function sortedEntries(obj) {
  return Object.entries(obj).sort((a, b) => b[1] - a[1]);
}

// ── Load data ───────────────────────────────────────────────
let people;
try {
  people = JSON.parse(readFileSync(DATA_PATH, 'utf-8'));
} catch (err) {
  console.error(`${c.red}Failed to read ${DATA_PATH}: ${err.message}${c.reset}`);
  process.exit(1);
}

// ── 1. Overview ─────────────────────────────────────────────
heading('Overview');

const living = people.filter(p => p.deathYear === null || p.deathYear === undefined);
const deceased = people.filter(p => p.deathYear !== null && p.deathYear !== undefined);
const birthYears = people.map(p => p.birthYear).filter(y => typeof y === 'number');
const minYear = Math.min(...birthYears);
const maxYear = Math.max(...birthYears);

console.log(`  Total people:  ${c.bold}${people.length}${c.reset}`);
console.log(`  Living:        ${c.green}${living.length}${c.reset}   Deceased: ${c.dim}${deceased.length}${c.reset}`);
console.log(`  Birth years:   ${minYear} → ${maxYear}`);

// ── 2. Data Quality ─────────────────────────────────────────
heading('Data Quality');

const checks = [
  { label: 'region', test: p => !p.region || p.region.trim() === '' },
  { label: 'description', test: p => !p.description || p.description.trim() === '' },
  { label: 'interestingFacts', test: p => !p.interestingFacts || p.interestingFacts.length === 0 },
  { label: 'wikipedia', test: p => !p.wikipedia || p.wikipedia.trim() === '' },
];

for (const { label, test } of checks) {
  const missing = people.filter(test);
  const color = missing.length === 0 ? c.green : missing.length > 50 ? c.red : c.yellow;
  const examples = missing.slice(0, 3).map(p => p.name).join(', ');
  const extra = missing.length > 3 ? ` …+${missing.length - 3}` : '';
  console.log(`  ${color}${String(missing.length).padStart(4)}${c.reset} missing ${c.bold}${label}${c.reset}`);
  if (missing.length > 0) {
    console.log(`       ${c.dim}e.g. ${examples}${extra}${c.reset}`);
  }
}

// ── 3. Difficulty Breakdown ─────────────────────────────────
heading('Difficulty Breakdown');

const difficultyCounts = {};
for (const p of people) {
  const d = p.difficulty || '(none)';
  difficultyCounts[d] = (difficultyCounts[d] || 0) + 1;
}
const maxDiff = Math.max(...Object.values(difficultyCounts));

for (const [level, count] of sortedEntries(difficultyCounts)) {
  console.log(`  ${level.padEnd(12)} ${bar(count, maxDiff, 25)} ${c.bold}${count}${c.reset}`);
}

// ── 4. Category Distribution ────────────────────────────────
heading('Category Distribution');

const categoryCounts = {};
for (const p of people) {
  if (p.categories) {
    for (const cat of p.categories) {
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    }
  }
}
const sortedCats = sortedEntries(categoryCounts);
const maxCat = sortedCats.length > 0 ? sortedCats[0][1] : 1;
const TOP_N = 15;

for (const [cat, count] of sortedCats.slice(0, TOP_N)) {
  console.log(`  ${cat.padEnd(20)} ${bar(count, maxCat, 20)} ${c.bold}${count}${c.reset}`);
}
if (sortedCats.length > TOP_N) {
  console.log(`  ${c.dim}…and ${sortedCats.length - TOP_N} more categories${c.reset}`);
}

// ── 5. Era Coverage ─────────────────────────────────────────
heading('Era Coverage');

const eras = [
  { label: 'Ancient (<500)', test: y => y < 500 },
  { label: 'Medieval (500–1500)', test: y => y >= 500 && y < 1500 },
  { label: 'Early Modern (1500–1800)', test: y => y >= 1500 && y < 1800 },
  { label: 'Modern (1800–1950)', test: y => y >= 1800 && y < 1950 },
  { label: 'Contemporary (1950+)', test: y => y >= 1950 },
];

const eraCounts = eras.map(era => ({
  label: era.label,
  count: people.filter(p => typeof p.birthYear === 'number' && era.test(p.birthYear)).length,
}));
const maxEra = Math.max(...eraCounts.map(e => e.count));

for (const { label, count } of eraCounts) {
  const color = count < 5 ? c.red : c.reset;
  console.log(`  ${color}${label.padEnd(26)} ${bar(count, maxEra, 20)} ${c.bold}${count}${c.reset}`);
}

// ── 6. Region Distribution ──────────────────────────────────
heading('Region Distribution');

const regionCounts = {};
let emptyRegionCount = 0;
for (const p of people) {
  if (!p.region || p.region.trim() === '') {
    emptyRegionCount++;
  } else {
    regionCounts[p.region] = (regionCounts[p.region] || 0) + 1;
  }
}
const sortedRegions = sortedEntries(regionCounts);
const maxRegion = sortedRegions.length > 0 ? sortedRegions[0][1] : 1;

if (emptyRegionCount > 0) {
  console.log(`  ${c.yellow}(empty)${c.reset}`.padEnd(36) + ` ${c.yellow}${c.bold}${emptyRegionCount}${c.reset}`);
}
for (const [region, count] of sortedRegions) {
  console.log(`  ${region.padEnd(20)} ${bar(count, maxRegion, 20)} ${c.bold}${count}${c.reset}`);
}

// ── 7. Game Balance Notes ───────────────────────────────────
heading('Game Balance Notes');

const warnings = [];

// Eras with fewer than 5 people
for (const { label, count } of eraCounts) {
  if (count < 5) {
    warnings.push(`Era "${label}" has only ${count} ${count === 1 ? 'person' : 'people'}`);
  }
}

// Categories appearing fewer than 3 times
const rareCats = sortedCats.filter(([, count]) => count < 3);
if (rareCats.length > 0) {
  const names = rareCats.map(([cat]) => cat).join(', ');
  warnings.push(`${rareCats.length} categories with <3 entries: ${names}`);
}

// Difficulty levels with 0 entries
const expectedDifficulties = ['easy', 'medium', 'hard'];
for (const d of expectedDifficulties) {
  if (!difficultyCounts[d]) {
    warnings.push(`Difficulty "${d}" has 0 entries`);
  }
}

// Empty region count
if (emptyRegionCount > 0) {
  warnings.push(`${emptyRegionCount} people have no region assigned`);
}

if (warnings.length === 0) {
  console.log(`  ${c.green}No balance issues detected.${c.reset}`);
} else {
  for (const w of warnings) {
    console.log(`  ${c.yellow}⚠${c.reset}  ${w}`);
  }
}

console.log();
