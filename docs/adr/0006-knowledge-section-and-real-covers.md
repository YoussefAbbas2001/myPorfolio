# 0006. Knowledge menu, courses and papers, and real book covers

- Status: accepted
- Date: 2026-12-22

## Context

Labs, articles, books and the EGX guide are all things to learn from, but the menu listed them separately, with only the
guide under "Documents". Courses and papers needed a home too. Books showed drawn covers, which hid what the book
actually looks like.

## Decision

- One **Knowledge** dropdown in `src/data/navigation.json` holds every learning destination. Routes don't change.
- **Courses** and **papers** are their own content collections. They share the book topics and the progress maths in
  `src/lib/books/progress.ts`. A paper has a page because a review is worth sharing; a course is only a card.
- A menu link can name a `collection`; it stays hidden until that collection has a published entry.
- Covers are the **published cover, stored in the repository** next to the entry with a `coverSource`. They aren't
  hot-linked, so a third-party outage or URL change can't break them and the base path is handled by Astro.
- Covers keep their own proportions inside a 2:3 slot. A missing cover shows a drawn one labelled "Placeholder cover".

## Consequences

- The menu is shorter, and adding a destination is a data change.
- Someone has to look at each fetched cover once: matching the title and ISBN doesn't prove the picture is right.
- Cover art belongs to its publisher; it's shown small, to identify the book, with its source credited.
