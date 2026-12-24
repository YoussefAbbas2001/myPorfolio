# 0015. One icon set, and one icon per meaning

- Status: accepted
- Date: 2026-12-24

## Context

The owner asked for suitable, simple icons wherever they help, across the whole portfolio. Until then a few buttons and menus had them, each
picked in place, and the same drawing could mean different things (a play button stood for both a video and a course).

## Decision

- **One set.** `src/config/icon-set.ts` holds every drawing: outline, 24px grid, one stroke width. New ones come from
  [Lucide](https://lucide.dev) (ISC licence), copied in, so there is no dependency and no request. The EGX course uses the same set through `GIcon`.
- **One meaning, one icon.** `src/config/icons.ts` maps categories, shelves, topics, statuses and robot parts to icons, typed by key: a new
  category without an icon fails the build. A page's title has the icon of its link in the menu.
- **Icons in data.** Skill groups, interests, home page numbers, certificate groups and EGX chapters name their own icon, editable in /admin.
- **Always beside words.** An icon is hidden from screen readers, and the text next to it says the same. Only well-known actions (theme, share,
  close, social links) stand alone, with a label for assistive technology.
- **Where not to add one:** running text, and lists where every row would have the same icon and nothing is told apart.

## Consequences

- A test fails when the data or the admin names an icon that doesn't exist.
- To add an icon: copy its shapes from Lucide into `icon-set.ts`, then use its name. To offer it in /admin, add it to the `Icon` options in
  `public/admin/config.yml`.
