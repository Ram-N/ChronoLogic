Absolutely. I’d make **Chronologic Daily Challenge** the official name of this component, while keeping **Chrono Logic** as the overall game. The document below is intentionally written as a product/technical specification that a planning or coding agent can turn into incremental implementation tasks.

````markdown
# Chrono Logic — Daily Challenge
## Product & Implementation Specification

## 1. Overview

**Chrono Logic** is a history-based puzzle game built around chronological reasoning.

The game contains a large database of historical figures — currently approaching 1,000 people — and supports many different question types involving:

- historical figures
- lifetimes
- chronological relationships
- historical events
- overlap between lives
- age comparisons
- historical context

The **Chronologic Daily Challenge** is a curated daily experience built on top of this question engine.

Every player receives the **exact same five questions every day**, in the exact same order, with the exact same answer choices in the exact same order.

The goal is to create a shared daily historical challenge that students can compare with one another.

---

# 2. Daily Challenge Structure

Each Daily Challenge consists of exactly **five questions**.

| Question | Difficulty | Points |
|---|---|---:|
| 1 | Easy | 10 |
| 2 | Easy | 10 |
| 3 | Medium | 20 |
| 4 | Medium | 20 |
| 5 | Hard | 40 |
| **Total** | | **100** |

The intended progression is:

**Warm-up → Build confidence → Think harder → Think harder → Big finish**

The final question should feel substantially more challenging than the first four.

---

# 3. The Five Questions Should Be Deliberately Diverse

The five questions should not simply be randomly selected.

The Daily Challenge should be **curated algorithmically** to provide variety.

Whenever possible:

- Use different question types.
- Avoid repeating the same question type.
- Mix different historical periods.
- Mix geographical regions.
- Avoid overusing the same historical figures.
- Mix different reasoning skills.
- Avoid making all five questions about the same historical period.

For example, a good Daily Challenge might contain:

1. Who Came First?
2. Closest Neighbor
3. Shared Lifetime
4. Person vs. Historical Event
5. Historical Intersection

rather than five variations of "Who lived closest?"

---

# 4. Difficulty Progression

Difficulty should be based primarily on **reasoning complexity**, not simply on how obscure the historical figures are.

## Easy

The relationship should be relatively intuitive.

Examples:

- Who was born first?
- Who lived closest?
- Were these two people contemporaries?
- Who was born later?

## Medium

Requires comparing multiple dates or relationships.

Examples:

- Who had the longest lifetime overlap?
- Who lived between two people?
- Which pair were contemporaries?
- Who was alive during a particular event?

## Hard

Requires combining multiple pieces of chronological information.

Examples:

- Historical intersection
- Age at an event
- Multiple-person overlap
- Complex chronological ordering
- Multi-step historical relationships

The hard question should feel like a genuine puzzle.

---

# 5. Question 5 — The Big Finish

The 40-point question is important to the experience.

A player could have 60 points after the first four questions and still finish with 100.

The final question should therefore be:

- challenging
- interesting
- satisfying
- visually compelling where possible

It should not simply contain obscure names.

A hard question should require **better reasoning**, not just better memorization.

---

# 6. Partial Credit

Partial credit is required for question types where the answer naturally has degrees of correctness.

For example, a chronological ordering question may have multiple components that can be evaluated independently.

Potential scoring:

```text
Perfect              40 points
Mostly correct       30 points
Partially correct    20 points
Minimal progress     10 points
Incorrect              0 points
````

The exact partial-credit rubric should be determined per question type.

For ordinary multiple-choice questions with one clearly correct answer:

```text
Correct = full points
Incorrect = 0 points
```

Do not force partial credit into question types where it does not make sense.

---

# 7. Speed Should Be Tracked, But Not Dominant

The Daily Challenge should record completion time.

However, speed should not substantially reduce the educational value of the game.

Primary score:

```text
Accuracy + reasoning
```

Secondary metrics:

* completion time
* questions correct
* streak
* best score
* percentile

This allows different leaderboards without turning Chrono Logic into a reflex game.

Possible categories:

### Daily Score

Highest score out of 100.

### Fastest Perfect Score

Shortest completion time among players who scored 100.

### Longest Streak

Most consecutive Daily Challenges completed.

---

# 8. Daily Puzzle Must Be Immutable

This is a critical requirement.

Once a Daily Challenge has been generated and published, it must never change.

Everyone playing on a given date receives:

* the same questions
* the same question order
* the same answer choices
* the same answer-choice order
* the same difficulty
* the same point values

This is essential for meaningful comparison between players.

The Daily Challenge should therefore be treated as an **immutable artifact**.

---

# 9. Daily Puzzle ID

Each Daily Challenge should have a unique identifier.

For example:

```text
2026-08-21
```

or:

```text
chrono-logic-2026-08-21
```

Recommended conceptual structure:

```json
{
  "puzzle_id": "2026-08-21",
  "version": 1,
  "questions": []
}
```

The date-based ID makes it easy to retrieve the correct challenge.

The version allows a future correction mechanism if a genuine data error is discovered.

However, published versions should never be silently replaced.

---

# 10. Pre-Generate the Daily Challenge

Daily Challenges should be **pre-generated**, not generated dynamically when a student opens the game.

Recommended workflow:

```text
Historical Figure Database
          ↓
Question Generator
          ↓
Candidate Questions
          ↓
Difficulty Classification
          ↓
Quality Validation
          ↓
Diversity Validation
          ↓
Daily Challenge Selection
          ↓
Immutable Daily Puzzle
          ↓
Published
```

The actual generated questions should be stored.

Do not rely exclusively on:

```text
date → random seed → generate puzzle
```

A random seed may be useful during development, but the production Daily Challenge should be persisted.

---

# 11. Store Generated Questions, Not Just Generation Rules

The system should persist the complete generated puzzle.

Conceptually:

```json
{
  "puzzle_id": "2026-08-21",
  "version": 1,
  "questions": [
    {
      "id": "q1",
      "type": "who_came_first",
      "difficulty": "easy",
      "points": 10,
      "question": "Who was born first?",
      "choices": [
        "Person A",
        "Person B",
        "Person C",
        "Person D"
      ]
    }
  ]
}
```

The exact schema can evolve during implementation.

The important principle is:

> The generated Daily Challenge should be stored as data, not regenerated differently for different users.

---

# 12. Separate Public Puzzle Data From Answer Data

Do not expose the correct answer unnecessarily to the client.

For example, the public puzzle data might contain:

```json
{
  "question_id": "q1",
  "question": "Who was born first?",
  "choices": [
    "Person A",
    "Person B",
    "Person C",
    "Person D"
  ]
}
```

The answer key should preferably be server-side:

```json
{
  "question_id": "q1",
  "correct_answer": 2
}
```

Alternatively, answer validation can happen through a backend service.

This becomes important when scores and leaderboards are introduced.

---

# 13. Daily Challenge Scoring

The maximum score is always:

```text
100 points
```

Scoring:

```text
Easy #1       10
Easy #2       10
Medium #1     20
Medium #2     20
Hard          40
----------------
Total        100
```

The player's final score should be stored.

Also store the score for each individual question.

Example:

```json
{
  "score": 80,
  "question_scores": [
    10,
    10,
    20,
    20,
    20
  ]
}
```

This allows the results screen to explain how the score was obtained.

---

# 14. Results Screen

After completing the challenge, show a clear breakdown.

Example:

```text
CHRONOLOGIC DAILY CHALLENGE

August 21, 2026

82 / 100

Q1   10 / 10
Q2   10 / 10
Q3   20 / 20
Q4   20 / 20
Q5   22 / 40

4 / 5 questions correct

Current streak: 8 days
Best score: 94
```

Then show the explanations and timelines for each question.

The results screen should teach, not merely grade.

---

# 15. The Reveal Is Part of the Learning Experience

After each question, explain the answer.

Do not simply say:

> Correct.

Instead provide:

* correct answer
* relevant dates
* timeline
* short explanation
* interesting historical fact where appropriate

Example:

```text
GALILEO GALILEI
1564–1642

ISAAC NEWTON
1643–1727

Gap between Galileo's death and Newton's birth:
1 year

Interesting fact:
Galileo died in 1642, just months before Newton was born.
```

The player should ideally learn something from every question.

---

# 16. Timeline Visualization

The timeline should become a core part of Chrono Logic's visual language.

Example:

```text
1500        1550        1600        1650        1700

Person A
██████████████

Person B
            █████████████████

Person C
                      ███████████████
```

The visualization should clearly communicate:

* birth
* death
* overlap
* gaps
* event dates

Over time, players should learn to interpret these visual relationships intuitively.

---

# 17. Streaks

Streaks should encourage students to keep playing.

Recommended streak types:

## Daily Play Streak

Number of consecutive days the student completed the Daily Challenge.

This should be the primary streak.

## Perfect Streak

Number of consecutive Daily Challenges with a score of 100.

## Completion Streak

Number of consecutive Daily Challenges completed without missing a day.

The philosophy should be:

> Reward showing up every day, not just being brilliant.

A student who scores 60 but keeps coming back should still feel rewarded.

---

# 18. Perfect Score Achievement

A score of 100 should have a distinct result.

Example:

```text
PERFECT CHRONO LOGIC

100 / 100

5 / 5 correct
```

Track:

```text
Perfect Days: 7
```

Possible achievements:

* First Perfect
* 3 Perfect Days
* 7 Perfect Days
* 30 Perfect Days

Keep achievement mechanics simple initially.

---

# 19. Historical Performance Tracking

Track more than the total score.

Useful student metrics:

```text
Current streak
Best streak
Average score
Best score
Perfect scores
Questions answered
Questions correct
Average completion time
```

Also track performance by question type.

For example:

```text
Who Came First?        91%
Closest Neighbor       84%
Shared Lifetime        78%
Person + Event         63%
Historical Intersection 51%
```

This can eventually reveal areas where a student needs more practice.

---

# 20. Question-Type Metadata

Every question should carry metadata.

For example:

```json
{
  "type": "longest_overlap",
  "difficulty": "medium",
  "skill": "lifetime_comparison",
  "period": "19th_century",
  "regions": ["Europe", "North America"]
}
```

This makes it possible to analyze performance and generate better future Daily Challenges.

Potential metadata:

* question type
* difficulty
* historical period
* region
* category
* cognitive skill
* people involved
* events involved

---

# 21. Question Diversity Engine

The Daily Challenge generator should actively prevent repetitive puzzles.

Consider constraints such as:

### Question Type

Avoid repeating the same type.

### Historical Figures

Avoid using the same person multiple times in one challenge.

### Historical Period

Avoid having all five questions concentrated in one era.

### Geography

Avoid having every question centered on Europe.

### Skill

Mix different forms of chronological reasoning.

### Difficulty

Exactly:

```text
2 Easy
2 Medium
1 Hard
```

The goal is for each Daily Challenge to feel like a **curated historical experience**.

---

# 22. Quality-Control Pipeline

Not every mathematically valid generated question will be a good question.

The Daily Challenge should therefore use a validation pipeline.

Recommended architecture:

```text
Historical Database
        ↓
Question Generator
        ↓
Candidate Pool
        ↓
Correctness Validation
        ↓
Difficulty Validation
        ↓
Diversity Validation
        ↓
Question Quality Review
        ↓
Final Selection
        ↓
Immutable Daily Challenge
```

Validation should check for:

* missing data
* ambiguous answers
* duplicate choices
* incorrect dates
* impossible comparisons
* insufficient difficulty
* excessive difficulty
* repetitive people
* repetitive question types
* poor distractors

An LLM may eventually help review candidate questions, but **the actual answer should be determined programmatically from authoritative structured data whenever possible**.

---

# 23. Daily Challenge Generation Should Happen Ahead of Time

Ideally, generate Daily Challenges for a future period.

For example:

```text
Generate challenges:
September 1–30
```

Then review and approve them.

This means the game always has a known sequence of challenges.

Potential workflow:

```text
Generate
   ↓
Validate
   ↓
Review
   ↓
Approve
   ↓
Publish
```

Once published:

```text
DO NOT MODIFY
```

unless there is a documented correction.

---

# 24. Shared Daily Experience

The Daily Challenge should be designed as a shared experience.

Students should be able to say:

> "What did you get on today's Chronologic Daily Challenge?"

Everyone has seen the same five questions.

This makes comparison meaningful.

Possible comparison metrics:

```text
Your score:       82
Class average:    71
Percentile:       84th
```

For classroom use, rankings should be configurable so teachers can choose whether students see:

* individual scores only
* anonymous rankings
* class averages
* full leaderboard

Avoid making public ranking mandatory.

---

# 25. Sharing Results

Students should be able to share their results without spoiling the day's questions.

Example:

```text
Chrono Logic
Daily Challenge #127

86 / 100
4 / 5

10 | 10 | 20 | 20 | 26

8-day streak
```

Do not include:

* questions
* correct answers
* answer choices

This allows students to share their accomplishment while preserving the challenge for others.

---

# 26. Daily Challenge Difficulty

Each Daily Challenge can eventually have an aggregate difficulty rating.

For example:

```text
Today's Challenge
Difficulty: 4 / 5
```

However, this probably should not be shown before the player begins.

After completion, it could say:

> Today's challenge was harder than 73% of recent Daily Challenges.

This requires enough historical performance data before becoming meaningful.

Implement this later.

---

# 27. Architecture

The system should conceptually separate:

### Historical Data

The large database of approximately 1,000 historical figures.

### Question Engine

Generates individual questions.

### Question Validator

Checks whether questions are valid and well-formed.

### Daily Challenge Generator

Selects five questions according to the Daily Challenge rules.

### Daily Challenge Store

Persists the finalized challenge.

### Answer/Scoring Engine

Evaluates responses and calculates points.

### Student Progress

Stores:

* scores
* streaks
* completion history
* question performance

Conceptually:

```text
Historical Database
       ↓
Question Engine
       ↓
Validator
       ↓
Daily Challenge Generator
       ↓
Daily Challenge Store
       ↓
Student
       ↓
Scoring Engine
       ↓
Progress / Statistics
```

---

# 28. Suggested Daily Challenge Data Model

A conceptual model:

```json
{
  "puzzle_id": "2026-08-21",
  "version": 1,
  "status": "published",
  "questions": [
    {
      "id": "q1",
      "type": "who_came_first",
      "difficulty": "easy",
      "points": 10,
      "skill": "chronological_order",
      "question": "...",
      "choices": [
        "...",
        "...",
        "...",
        "..."
      ]
    },
    {
      "id": "q2",
      "type": "...",
      "difficulty": "easy",
      "points": 10
    },
    {
      "id": "q3",
      "type": "...",
      "difficulty": "medium",
      "points": 20
    },
    {
      "id": "q4",
      "type": "...",
      "difficulty": "medium",
      "points": 20
    },
    {
      "id": "q5",
      "type": "...",
      "difficulty": "hard",
      "points": 40
    }
  ]
}
```

The exact implementation/database structure can be determined by the coding agent.

---

# 29. Student Result Data

A student's completed Daily Challenge should conceptually record:

```json
{
  "student_id": "...",
  "puzzle_id": "2026-08-21",
  "score": 82,
  "completed": true,
  "completion_time_seconds": 247,
  "question_results": [
    {
      "question_id": "q1",
      "score": 10,
      "correct": true
    },
    {
      "question_id": "q2",
      "score": 10,
      "correct": true
    },
    {
      "question_id": "q3",
      "score": 20,
      "correct": true
    },
    {
      "question_id": "q4",
      "score": 20,
      "correct": true
    },
    {
      "question_id": "q5",
      "score": 22,
      "correct": false
    }
  ]
}
```

The actual schema should be designed to fit the existing Chrono Logic application architecture.

---

# 30. Development Roadmap

Do not implement the entire Daily Challenge system at once.

Implement it incrementally.

## Phase 1 — Daily Challenge Core

* [ ] Define Daily Challenge data model.
* [ ] Define five-question structure.
* [ ] Implement 10/10/20/20/40 scoring.
* [ ] Implement pre-generation.
* [ ] Persist finalized puzzles.
* [ ] Ensure all users receive identical puzzles.
* [ ] Implement answer validation.
* [ ] Implement results screen.

## Phase 2 — Partial Credit

* [ ] Define scoring rules by question type.
* [ ] Implement partial-credit engine.
* [ ] Display per-question points.
* [ ] Ensure maximum remains 100.

## Phase 3 — Quality & Diversity

* [ ] Add question-type metadata.
* [ ] Implement diversity rules.
* [ ] Add historical-period diversity.
* [ ] Add geographic diversity.
* [ ] Prevent repeated figures.
* [ ] Add candidate validation.
* [ ] Add daily challenge review/approval workflow.

## Phase 4 — Student Progress

* [ ] Track daily scores.
* [ ] Track streaks.
* [ ] Track best score.
* [ ] Track perfect scores.
* [ ] Track completion time.
* [ ] Track performance by question type.

## Phase 5 — Social/Classroom

* [ ] Class averages.
* [ ] Percentiles.
* [ ] Optional leaderboards.
* [ ] Anonymous leaderboard option.
* [ ] Shareable results.

## Phase 6 — Advanced Analytics

* [ ] Daily difficulty ratings.
* [ ] Question-type mastery.
* [ ] Historical-period mastery.
* [ ] Personalized practice recommendations.
* [ ] Adaptive question generation.

---

# 31. Important Design Principle

The Daily Challenge is **not just five random questions**.

It is a carefully constructed miniature experience.

The ideal five-question sequence should feel like:

```text
Question 1
"I'm warming up."

Question 2
"I've got this."

Question 3
"Okay, I have to think."

Question 4
"That's interesting."

Question 5
"Wow, that was hard."
```

The player should finish thinking:

> **"I want to see what tomorrow's challenge is."**

---

# 32. Long-Term Vision

The larger Chrono Logic game can contain hundreds or thousands of questions.

The Daily Challenge gives that enormous question bank a **daily rhythm**.

The relationship is:

```text
                    CHRONO LOGIC
                         |
          +--------------+--------------+
          |                             |
       Daily                       Free Play
     Challenge                         |
          |                    +--------+--------+
     5 questions              |        |        |
     100 points            Practice  Modes   Exploration
     Same for everyone
```

The Daily Challenge should become the predictable, social, repeatable entry point into the larger game.

---

# 33. Core Product Philosophy

Chrono Logic should not primarily teach students to memorize dates.

It should help them develop:

> **A sense of where people and events belong in the flow of history.**

The Daily Challenge reinforces this every day through small, varied exercises in chronological reasoning.

The ultimate goal is for students to develop an intuitive mental model such as:

> "Einstein, Gandhi, Chaplin and the World Wars all belong to roughly the same historical neighborhood."

rather than merely remembering isolated dates.

---

# 34. Final Implementation Principle

Build the Daily Challenge system so that the **question engine is flexible but the daily puzzle is deterministic and immutable**.

The architecture should make it easy to add new question types in the future without changing the Daily Challenge framework.

The Daily Challenge itself should always remain:

```text
5 questions
2 Easy
2 Medium
1 Hard

10 + 10 + 20 + 20 + 40

= 100 points
```

Everyone gets the same challenge.

Every day is different.

Every question teaches something.

And every completed challenge contributes to a student's growing sense of historical time.

> **Chrono Logic: Think through time.**

```

I think this gives your planning agent a good separation between the **product vision**, the **game rules**, and the **implementation roadmap**. Most importantly, it leaves the question engine open-ended: as you add new question types, the Daily Challenge can absorb them without having to be redesigned.
```
