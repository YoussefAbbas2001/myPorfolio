# 0008. Publications for the owner's own papers, and papers on a shelf

- Status: accepted (changes the menu part of 0007)
- Date: 2026-12-22

## Context

The owner is taking part in research that isn't published yet, and papers they *read* are a different thing from papers
they *write*. Labs were made to teach others, so they didn't belong in the archive.

## Decision

- The menu is About, Projects, **Publications**, Knowledge, Teaching. Labs moved to Teaching. No route changed.
- **Publications** is its own collection with a status: in progress, under review, accepted, published. The schema refuses
  "published" without a venue and a date, so work in progress can't be presented as finished by accident.
- `authors` is optional, because co-authors of unpublished work may not want to be named yet.
- **Papers** read are shown like books: the first page stands on the same shelf (`ShelfStage`).

## Consequences

- Publications has one page and no detail pages; the abstract and citation open in place.
