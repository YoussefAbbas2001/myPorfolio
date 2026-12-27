# 0021. One look for everything under Teaching

- Status: accepted (replaces the looks of their own in 0019 and 0020)
- Date: 2026-12-27

## Context

The robotics reference, the beginner EGX course and the advanced one each had their own colours, letters and corners. The labs and articles
looked like the portfolio. The owner likes the robotics look best and asked for it to be the standard for teaching.

## Decision

- **`src/styles/teaching.css` holds the look**: colours in light and dark, letters and corners. Each layout sets `<html data-teaching>`.
- **The courses keep their short names** (`--r-*`, `--d-*`, `--g-*`), which now point at those values. Components didn't have to be rewritten,
  and the figures drawn on a canvas follow.
- **Orange marks what to press and what to notice. Blue is only for figures.** Green and red still mean up and down.
- **Pounds, dollars and purchasing power keep their colours** in the advanced course (teal, blue, amber), because its text names them.
  Don't put amber next to the orange signal in one chart: the lines are too close. Use ink for the second one.
- **Chapters open like robotics topics:** the module, the title, one sentence, the facts, then what you can do after it, on cards.
- **Labs and articles** use the portfolio's components and menu. `<BaseLayout teaching>` points Tailwind's names at the same colours.
- **Arabic uses Readex Pro**, since the Latin families have no Arabic letters.

## Consequences

- A new course needs `data-teaching` on its layout, and names for its parts, but no palette.
- The courses are told apart by their name and icon, no longer by their colours.
- The rest of the portfolio (home, projects, about, knowledge) keeps its own look.
- `tests/architecture/fitness.test.ts` fails when a teaching layout doesn't use the shared look, or loads letters of its own.
