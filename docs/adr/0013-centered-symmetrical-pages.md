# 0013. Every page is centered and symmetrical

- Status: accepted, except the paired side columns, replaced by [ADR 0014](0014-index-and-full-width-text.md)
- Date: 2026-12-24

## Context

List pages had centered titles, but articles, projects, books, the EGX course and the robotics reference had a side column on one side
only, or a title on the left and a figure on the right. On a wide screen the content looked pushed to one side. The owner asked for
centering and symmetry as a basic concept of all the designs.

## Decision

- **One vertical axis.** Titles, intros, buttons and section headings are centered on it, and so is the column of text.
- **Side columns come in pairs of the same width**, even when one is empty for part of the page. When both don't fit, the text takes
  the whole width.
- **Cards are laid out with `.cards`**, which centers a last row that isn't full.
- **Running text stays aligned to the start of the line.** Centered paragraphs are hard to read, so only short ones are centered.
- **On the robotics front page the robot stands in the middle**, with the modules on both sides of it.

## Consequences

- Figures in the robotics topics share the width of the text, so they are narrower on wide screens than before.
- On windows under 1400px, the EGX chapters show their sections in the floating button instead of a side column.
- `tests/architecture/fitness.test.ts` fails when a page gets a side column on one side only.
