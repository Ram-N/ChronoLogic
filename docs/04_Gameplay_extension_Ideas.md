# History Time-Relationship Game

## Gameplay Expansion Specification

## 1. Core Concept

The game is a history-based puzzle game designed to develop **historical intuition** rather than simple date memorization.

The central idea is:

> **How are people, events, and historical periods related in time?**

The player should gradually develop an intuitive mental timeline of history.

The game begins with famous historical figures and can eventually expand to historical events, places, civilizations, and other entities.

---

# 2. Existing Question Types

There are currently two core question types.

## Type 1: Time Distance

Given two historical figures:

> **How far apart did they live?**

Example:

**Leonardo da Vinci** and **Albert Einstein**

Possible answers might be:

* They were contemporaries
* Less than 100 years apart
* 100–250 years apart
* 250–500 years apart
* 500–1,000 years apart
* More than 1,000 years apart

After the answer, reveal their lifetimes on a timeline.

Example:

```text
Leonardo da Vinci   1452 ───────── 1519

Albert Einstein                         1879 ───────────── 1955
```

Then explain the gap.

---

## Type 2: Closest Neighbor

One historical figure is the anchor.

Three other figures are presented as alternatives.

> **Who lived closest in time to Abraham Lincoln?**

```text
A. Charles Dickens
B. Mahatma Gandhi
C. George Washington
```

The player selects the person whose lifetime is temporally closest to the anchor.

This can be based on birth year, death year, or a defined lifetime-distance metric.

---

# 3. New Question Types

The following question types should be added incrementally.

---

## Priority 1 — Add First

These provide substantial gameplay variety while requiring very little new data.

### 3.1 Who Came First?

Given two, three, or four historical figures:

> **Who was born first?**

Or:

> **Put these people in chronological order.**

Example:

```text
Cleopatra
Shakespeare
Genghis Khan
Albert Einstein
```

Player must order them from earliest to latest.

### Variations

* Earliest birth
* Latest birth
* Earliest death
* Latest death
* Full chronological ordering

---

## 3.2 Shared Lifetime

Given several pairs of people:

> **Which pair were contemporaries?**

Example:

```text
A. Socrates + Cleopatra
B. Cleopatra + Julius Caesar
C. Julius Caesar + Charlemagne
D. Charlemagne + Leonardo da Vinci
```

The player identifies the pair whose lifetimes overlapped.

### Important

"Contemporary" should be defined precisely in the data/game logic:

```text
A.birth < B.death
AND
B.birth < A.death
```

This avoids ambiguity.

---

## 3.3 Lifetime Sandwich

Given two historical figures:

> **Who lived between them?**

Example:

```text
Leonardo da Vinci
        ?
Isaac Newton
```

Possible answers:

* Michelangelo
* Galileo
* Charles Dickens
* Napoleon

The correct answer is someone whose lifetime falls chronologically between the two anchors.

This should work particularly well with a visual timeline.

---

## 3.4 Who Doesn't Belong?

Give four historical figures.

Three satisfy a chronological relationship; one does not.

Example:

```text
Cleopatra
Julius Caesar
Alexander the Great
Augustus
```

Question:

> **Which person doesn't belong chronologically?**

Possible variations:

* Different century
* Different era
* Not contemporary with the others
* Much older/younger
* Different chronological relationship

This is a flexible puzzle generator rather than one fixed question format.

---

# 4. Priority 2 — Deeper Timeline Reasoning

These require slightly more reasoning but remain based on the same core birth/death data.

## 4.1 Who Was Alive Together?

Given three or four people:

> **Which two were alive at the same time?**

This is similar to Shared Lifetime but can be framed more narratively.

Example:

> **Which two people could have been alive at the same time?**

The player must recognize overlapping lifetimes.

---

## 4.2 Longest Overlap

Given an anchor person and three alternatives:

> **Whose lifetime overlapped the most with Abraham Lincoln?**

The answer is not necessarily the person whose birth date is closest.

Instead, calculate:

```text
overlap = min(deathA, deathB) - max(birthA, birthB)
```

If overlap is negative, the overlap is zero.

This introduces a richer concept of temporal proximity.

---

## 4.3 Time Twins

Given four people:

> **Which two were closest in age?**

The game compares birth years.

Example:

```text
Abraham Lincoln
Charles Darwin
Alfred Nobel
Lewis Carroll
```

Question:

> Which two were closest in age?

This is different from "who lived closest" because the focus is specifically on **age at birth / generation**.

---

## 4.4 Same Generation?

Given one anchor and several candidates:

> **Who was most likely to be considered a contemporary of Marie Curie?**

This is intentionally more intuitive than mathematical.

A possible implementation could define a "generation" as a birth-year range, e.g. ±20 years, while still displaying the actual dates after the answer.

This mode should be considered experimental because "generation" is inherently less precise.

---

# 5. Priority 3 — Historical Events

This is an important expansion because it moves the game from **people living alongside people** to **people living alongside history**.

The data model should eventually support Historical Events as first-class objects.

---

## 5.1 Person vs. Event

Given a person and an event:

> **Was Samuel Johnson alive during the American Revolution?**

Answer:

* Yes
* No

Then display:

```text
Samuel Johnson
1709 ───────────────────── 1784

American Revolution
1775 ───────────── 1783
```

This creates a powerful educational moment.

---

## 5.2 Who Was Alive During...?

Give a historical event and four people.

> **Who was alive when the Declaration of Independence was signed?**

The player selects the correct person or people.

This can be either:

* single-answer
* multiple-answer

depending on difficulty.

---

## 5.3 How Many Were Alive?

Give an event and several people.

> **How many of these people were alive when the French Revolution began?**

Example:

```text
Mozart
George Washington
Napoleon
Shakespeare
```

The answer might be:

**3**

This is a more challenging version because the player must mentally test several lifetimes against one date.

---

## 5.4 Birth Closest to an Event

Use an event as the anchor.

> **Whose birth was closest to the signing of the Declaration of Independence?**

This reverses the normal relationship.

Instead of:

**Person → Person**

we have:

**Event → Person**

---

# 6. Priority 4 — Advanced Time Relationships

## 6.1 Historical Intersection

Give three people.

Ask:

> **During which period were all three alive?**

Example:

```text
Einstein       1879 ───────────────── 1955
Gandhi         1869 ───────────── 1948
Chaplin        1889 ───────────────────── 1977
```

The intersection is:

```text
1889 ───────────── 1948
```

This is an excellent advanced/expert question.

---

## 6.2 Age at an Event

Given a person and an event:

> **How old was Charles Darwin when Abraham Lincoln was assassinated?**

Possible answers:

* 32
* 42
* 52
* 62

This can also be expressed as a range rather than an exact age.

---

## 6.3 Who Was Older?

Give two or more people and an historical event.

> **Who was older in 1945?**

Possible candidates:

* Winston Churchill
* Franklin Roosevelt
* Harry Truman

The player must calculate or intuit their ages at the same historical moment.

---

## 6.4 Historical Age Match

Given an event and an anchor person's age:

> **When the Titanic sank, which of these people was approximately the same age as Albert Einstein?**

This creates a fascinating temporal comparison.

The player is effectively comparing:

```text
Person A's age at Event X
vs.
Person B's age at Event X
```

---

# 7. Priority 5 — People + Geography

Once geographic data is available, introduce the concept of whether people could actually have encountered each other.

## 7.1 Could They Have Met?

Given two historical figures:

> **Could Leonardo da Vinci and Christopher Columbus have met?**

The game evaluates:

1. Did their lifetimes overlap?
2. Did their locations overlap sufficiently?
3. Is there historical evidence that they actually met?

Important distinction:

### Possible

Their lifetimes and geography made a meeting possible.

### Documented

There is evidence they actually met.

### Impossible

Their lifetimes did not overlap.

This could become one of the most interesting advanced modes.

---

# 8. Priority 6 — Ordering Challenges

## 8.1 Death Order

Put people in order by when they died.

This is deliberately different from birth order.

---

## 8.2 Age-at-Death Order

Put people in order from youngest to oldest at death.

This introduces another dimension:

```text
Person A — 39
Person B — 67
Person C — 82
Person D — 51
```

---

# 9. Priority 7 — Historical Chains

This could eventually become a signature advanced game mode.

## 9.1 The Historical Chain

Give the player two endpoints:

> **Connect Cleopatra to Napoleon using people whose lifetimes overlap.**

The player constructs a chain.

Conceptually:

```text
Cleopatra
    ↓
Augustus
    ↓
Charlemagne
    ↓
Leonardo da Vinci
    ↓
Napoleon
```

Each adjacent pair must satisfy the required temporal relationship.

This transforms the game from multiple-choice trivia into an actual puzzle.

---

## 9.2 Shortest Historical Chain

An advanced version:

> **Connect Cleopatra to Napoleon using the fewest people possible.**

This could eventually become a graph/network problem.

---

# 10. Question Generation Principles

All question types should be generated from a common underlying data model.

At minimum, each historical person needs:

```text
name
birthYear
deathYear
categories
region
description
image
wikipediaSlug
```

Historical events need:

```text
name
startYear
endYear
description
region
categories
```

The same underlying data should support multiple question types.

For example:

```text
birthYear
deathYear
```

can generate:

* Who came first?
* Who came last?
* Who lived closest?
* Who overlapped?
* Who had the longest overlap?
* Who lived between them?
* Who was older?
* Who was alive during an event?
* How old was someone during an event?
* Who was born closest to an event?

This is important for keeping implementation manageable.

---

# 11. Recommended Development Roadmap

Do **not** implement all question types at once.

Implement them incrementally.

## Phase 1 — Core

Already implemented:

* [x] Time Distance
* [x] Closest Neighbor

Add:

* [ ] Who Came First?
* [ ] Shared Lifetime
* [ ] Lifetime Sandwich
* [ ] Who Doesn't Belong?

These should be the first additions.

---

## Phase 2 — Deeper People Questions

Add:

* [ ] Who Was Alive Together?
* [ ] Longest Overlap
* [ ] Time Twins
* [ ] Same Generation?

At this point the game should feel substantially more varied while still using only person birth/death data.

---

## Phase 3 — Historical Events

Add the Event data model and:

* [ ] Person vs. Event
* [ ] Who Was Alive During...?
* [ ] How Many Were Alive?
* [ ] Birth Closest to an Event

This is an important milestone because the game becomes about **history**, not just historical people.

---

## Phase 4 — Advanced Time Reasoning

Add:

* [ ] Historical Intersection
* [ ] Age at an Event
* [ ] Who Was Older?
* [ ] Historical Age Match

These should be introduced as harder question types.

---

## Phase 5 — Geography

Add:

* [ ] Could They Have Met?
* [ ] Historical meeting/context questions

This requires richer geographic and historical relationship data.

---

## Phase 6 — Advanced Puzzle Modes

Add:

* [ ] Historical Chain
* [ ] Shortest Historical Chain
* [ ] Complex multi-person ordering
* [ ] Multi-event timelines

These could eventually become standalone game modes.

---

# 12. Difficulty Framework

Question difficulty should not simply depend on how obscure the people are.

Difficulty can come from the **reasoning required**.

### Easy

Simple date comparison.

Examples:

* Who came first?
* Who was born later?
* Were they contemporaries?

### Medium

Requires comparing multiple lifetimes.

Examples:

* Who lived closest?
* Who had the longest overlap?
* Who lived between these two?
* Who doesn't belong?

### Hard

Requires multiple calculations or relationships.

Examples:

* Historical intersection
* Age at an event
* Longest overlap among several people
* How many were alive?

### Expert

Requires combining multiple dimensions.

Examples:

* Could they have met?
* Historical Chain
* Shortest Historical Chain
* Complex people + event questions

---

# 13. The Reveal Is Part of the Game

The answer reveal should not simply say:

> Correct!

Every question should ideally teach something.

For a person/person question:

```text
YOUR ANSWER: Galileo

CORRECT

Galileo Galilei
1564–1642

Isaac Newton
1643–1727

Gap: 1 year

Interesting fact:
Galileo died in January 1642.
Newton was born in January 1643.
```

Then show the timeline.

The player should leave each question knowing something they did not know before.

---

# 14. The Timeline Should Be a Core UI Element

The timeline should appear repeatedly throughout the game.

It should become a visual language players learn to interpret.

For example:

```text
1500       1550       1600       1650       1700

Person A
██████████████

Person B
             █████████████████

Person C
                       ███████████████
```

Over time, players should be able to answer questions partly by recognizing visual relationships.

---

# 15. The Bigger Design Principle

The game should not ultimately be thought of as a **date trivia game**.

It is a game about:

> **Relationships in time.**

People relate to:

* other people
* events
* eras
* civilizations
* places
* ideas

The initial mechanic is simply the entry point.

The long-term vision is a game in which players develop a mental model of history by repeatedly making connections.

Instead of memorizing:

> "Einstein was born in 1879."

the player eventually develops an intuition like:

> "Einstein, Gandhi, Chaplin, Roosevelt, and the World Wars all occupy roughly the same slice of history."

That historical intuition is the real skill the game is trying to teach.

---

# 16. Recommended Initial Scope for the Coding Agent

Do not implement every idea in this document immediately.

Start with the existing two question types and add these four:

1. **Who Came First?**
2. **Shared Lifetime**
3. **Lifetime Sandwich**
4. **Who Doesn't Belong?**

Then build a reusable question-generation framework so additional question types can be plugged in without redesigning the application.

After those are working well, implement:

5. **Who Was Alive Together?**
6. **Longest Overlap**
7. **Time Twins**
8. **Same Generation?**

Then introduce historical events as a new entity type.

The architecture should anticipate the future question types, but implementation should remain incremental.

## Guiding Principle

> **Build one excellent question type at a time, while making the underlying data model and question engine flexible enough to support many more.**
