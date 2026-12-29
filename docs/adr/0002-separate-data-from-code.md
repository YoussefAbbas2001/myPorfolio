# 0002. Owner data in JSON, typed by one config module

- Status: accepted (the generated admin dropdowns are replaced by 0022)
- Date: 2026-12-21

## Context

The portfolio may be re-used for other people or sold to clients. That only works if a new owner can change who the
site is about, its menus, categories and wording without editing components, and without breaking types.
Before this record, project categories, book topics, navigation and page intros were TypeScript constants or
strings inside `.astro` files, and the admin editor kept its own copy of the category lists.

## Decision

- All owner-specific values live in `src/data/*.json` (profile, navigation, taxonomy, page text, analytics, about-page data).
- `src/config/site.ts` is the single module that imports the settings JSON and derives TypeScript types from it.
  Content schemas, pages and components import from there.
- The admin editor's dropdowns are generated from `taxonomy.json` by `npm run admin:sync`; a test fails when they drift.
- A fitness test fails if the owner's name appears in code.

## Consequences

- A new owner edits JSON (most of it in /admin) and content folders; code stays untouched. See docs/white-label.md.
- Keys in `taxonomy.json` are part of the content contract: renaming a key means updating the entries that use it
  (the build lists every one).
- JSON has no comments, so each file's fields are documented in docs/content-guide.md and in `site.ts`.
