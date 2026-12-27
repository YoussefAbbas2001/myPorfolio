# 0020. One menu entry and one page for both EGX courses

- Status: accepted, except "each course keeps its own look", replaced by [ADR 0021](0021-one-look-for-teaching.md) (changes the menu part of 0007 and the front page of the guide)
- Date: 2026-12-27

## Context

With the advanced course (0019) the Teaching menu had two EGX entries, and `/learn/egx` was only a choice of language that sent returning
readers straight to the beginner course. A visitor couldn't see how the two courses differ or which one to open.

## Decision

- **One entry** in the menu, "The Egyptian Exchange (EGX)", under the heading **Investing**. The dropdowns print each link's `section` again.
- **`/learn/egx` presents both courses.** It no longer redirects. The beginner course is one click away in either language.
- The page shows the difference instead of describing it: one real chart, drawn as each course would, with a line to drag between the drawings.
- **Each course keeps its own look** on this page (letters, colours, corners), so a reader recognises it after the click.
- Chapter names, counts and hours come from the two collections, so the page stays right when chapters are added.

## Consequences

- Links that mean the beginner course point to `/learn/egx/en` or `/learn/egx/ar`.
- A third investing course would need a third column, or a page of another kind.
