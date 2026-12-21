# 0005. Book shelves → topics, and progress measured in chapters

- Status: accepted
- Date: 2026-12-21

## Context

The bookshelf now mixes software, robotics and AI books with non-technical ones and stock-market books. A flat list
of eight topics didn't sort them well. Reading progress was one percentage, which can't describe a reference book
read from the middle ("chapters 3 to 7") or a catalogue counted in patterns rather than chapters.

## Decision

- **Two levels:** a book names a `topic`; each topic belongs to a **shelf**; each shelf belongs to a **group**
  (Tech / Beyond tech). All three live in `src/data/taxonomy.json`. Books never name their shelf, so moving a topic to
  another shelf moves its books.
- Shelves: Software engineering, AI & data, Robotics & embedded, Math & science, Stock market & investing
  (fundamental analysis, technical analysis, investing, economics), Beyond tech (growth, business, history, fiction).
- New status **reference** for books used as references rather than read cover to cover.
- **Progress in units:** `chapters` (or `chapterTitles`), `chaptersRead` as a count, a range or a list, and `unit`
  (chapter, pattern, item…). The percent `progress` field remains for books without chapter data. One pure module,
  `src/lib/books/progress.ts`, does the maths for the schema, the pages and the tests.

## Consequences

- The library can filter by shelf and topic, group by shelf, and sort by progress; covers are coloured by shelf.
- A plain count ("16 patterns") shows a bar without claiming which ones; a range or list highlights exact chapters.
- Existing topic keys (`architecture`, `ai`, `programming`, `robotics`, `finance`, `math`, `growth`, `other`) were kept,
  so older entries didn't change.
