# 0018. One search and one card size for every book

- Status: accepted (changes the compact list of 0009)
- Date: 2026-12-27

## Context

Investing and non-technical books sat in a small list under the library, with covers too small to read. The owner asked
for them to be larger and searchable. The search box sat under the Technical library heading, had no shelf filter for
them, and looked as if it covered technical books only.

## Decision

- Technical books still come first. The `beyond` group follows in its own section, with the same `BookCard` and grid.
- One search box, above both sections, with shelf and topic filters, sorting and grouping that apply to every book.
- Search matches every word in any order, ignores accents and punctuation, and also reads chapter titles and briefs.
- "Reading now" hides while a search or filter is on, so the matches come straight after the search box.

## Consequences

- The page is longer, and each new non-technical book takes a full card.
- `/books?shelf=markets` filters again instead of scrolling to a list.
