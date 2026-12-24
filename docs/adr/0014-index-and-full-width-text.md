# 0014. A slim index, full-width text, and details that open on click

- Status: accepted
- Date: 2026-12-24
- Replaces: the paired side columns of [ADR 0013](0013-centered-symmetrical-pages.md)

## Context

ADR 0013 gave long pages two side columns of the same width. The column after the text took a lot of space for a few facts, and stood empty
for most of the page. The owner asked for its information to go into the page, for the text to use that width, for a narrower index, and for
clear, minimalist, modern and interactive content in the whole portfolio.

## Decision

- **Long pages have an index and the text, nothing after it.** The two are centered in the window together.
- **What was in the column after the text is now in the page.** Project facts, links, highlights and tech stack sit around the cover. EGX key
  words are a row above the text, and the score is under the index, where it stays in view. Robotics notes open inside the text. The article
  author card is at the end.
- **Details open on click** with native `<details>`: experience, certificates and robotics notes. They work without JavaScript.
- **Less decoration:** no card shadows, no small labels that repeat the heading, and plain text where a border added nothing.

## Consequences

- On pages with an index, the text sits slightly to one side of the window's middle. The index balances it.
- The index shows from about 1024px (1100px in the EGX course and the robotics reference), earlier than with two columns.
- `tests/architecture/fitness.test.ts` fails when a page gets a fixed column after the text.
