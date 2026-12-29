# 0022. The admin editor follows the site's menu, and reaches every word

- Status: accepted (replaces the generated dropdowns of 0002)
- Date: 2026-12-29

## Context

The sidebar of `/admin` had grown one entry at a time. The beginner EGX course was three entries (text, quizzes, front page), the robotics
reference was three more, and its settings sat under "Profile & Site". The advanced EGX course, the sensor catalogue, the menu, the categories
and the words of several front pages weren't there at all. A new category needed the code editor and `npm run admin:sync`.

## Decision

- **Groups follow the menu** (`collection_groups`): About me, My work, Knowledge, one group for each course, Labs and articles, Whole site.
- **A chapter or topic is one entry.** Its text and its questions are two tabs (`companion_files`), and saving writes both files.
- **What isn't a chapter is in one place** in the course's group: "Pages & numbers" for EGX, "Pages & sensors" for robotics.
- **Categories, shelves, topics, dated numbers and sources are lists with a `key`**, each with its icon where it has one. The dropdowns read
  these lists directly (`relation` fields), so there is nothing to synchronise. `scripts/sync-admin-config.mjs` is gone.
- **Words moved out of pages into data:** `egx-front.json` (the page of both courses), `home.json` (home page headings), and `front` in
  `robotics-guide.json`.
- **A missing optional field stays missing** (`unset_optional_fields`). Before, saving a published article that had no `draft` line
  wrote `draft: true` into it and hid it.
- **"Edit this page"** is on every page that has words in the editor.

## Consequences

- `tests/admin/playbook.test.ts` fails when a data or content file, or a field of a data file, can't be reached from the editor.
- Category and topic keys are plain strings in TypeScript. The content schema still stops the build when an entry names one that doesn't exist.
- Bookmarks into the old "Profile & Site" and quiz entries no longer open.
- Still only in code: small interface labels, the interactive figures, `hero.json` (measured on the photo) and `egx-advanced-market.json` (made by a script).
