# 0001. Static site with Astro, no server

- Status: accepted
- Date: 2026-12-21 (recorded; the choice predates this record)

## Context

A personal portfolio is read far more than it is written, must load fast on phones, and should cost nothing to run.
The owner also wants to write long-form content (articles, book notes, a bilingual guide) with interactive figures.

## Decision

Build with **Astro**: content as MDX in content collections, every page rendered to static HTML at build time,
small per-page scripts for interactivity. Host on GitHub Pages, mirrored on Netlify.

## Consequences

- Fast pages, free hosting, nothing to patch, and content errors fail the build instead of breaking the live site.
- No server means no server-side features: admin and analytics run in the owner's browser against third-party APIs
  (see 0003, 0004). Search, comments or visitor accounts would need an external service or a new decision.
- A content change needs a rebuild (about a minute through GitHub Actions).
