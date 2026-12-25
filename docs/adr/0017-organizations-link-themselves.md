# 0017. Names of organizations become links when the site is built

- Status: accepted
- Date: 2026-12-25

## Context

The owner wants every company, university, team and publisher named on the site to link to its official page, now and in everything added later.
Names appear in JSON, in MDX, in Arabic and in many components. Links typed by hand would be forgotten, and would break one by one.

## Decision

- **One list.** `src/data/organizations.json` holds each organization, the ways its name is written, and its pages.
- **Linked at build time.** `src/middleware.ts` passes every finished page through `lib/content/org-links.ts`, a pure function on HTML. Visitors get
  ordinary links and no script.
- **Elements decide.** `data-orgs="once | each | off"` says how the text inside is treated. Each layout's `<main>` has `once`, so a new page needs nothing.
- **Guarded.** A test fails when an employer, school, issuer, course provider or publisher is missing from the list.

## Consequences

- The names in running text can't be guarded, only linked if they are listed: a new one has to be added by its writer.
- A component whose text is rewritten by a script, or that is one big link, should use `data-orgs="off"`.
- Text beside an icon in a flex row needs its own `<span>`, or a link splits it into columns.
