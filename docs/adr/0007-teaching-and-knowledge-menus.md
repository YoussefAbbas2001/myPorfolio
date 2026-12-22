# 0007. Teaching for what the owner gives, Knowledge for what they studied

- Status: accepted (changes the menu part of 0006)
- Date: 2026-12-22

## Context

The Knowledge menu mixed things made for visitors (the EGX guide, articles) with the owner's own archive (books, courses
taken). Home and About next to each other were also confusing.

## Decision

- The menu starts with **About**. The name and photo on the left link to the home page, so Home isn't an item.
- **Teaching** holds what the owner gives: courses (the EGX guide) and articles. A link's `section` in `navigation.json`
  prints a small heading above it.
- **Knowledge** is the archive: labs, books, courses taken and papers.
- Routes don't change. `/courses` is labelled "Courses taken" so it isn't confused with the courses under Teaching.

## Consequences

- A new course to teach is one more link with `"section": "Courses"`. A page listing them makes sense once there are several.
