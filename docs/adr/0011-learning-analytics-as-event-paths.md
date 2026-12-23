# 0011. Course and quiz analytics as GoatCounter event paths

- Status: accepted
- Date: 2026-12-23

## Context

The owner wants to see, in admin mode, how readers use the courses (EGX now, robotics next): which chapters they
open, how far they read, which quiz questions they get wrong, and how they score. The site has no server and no
database, and visitors must stay anonymous and cookie-free (ADR 0001, ADR 0003).

## Decision

- **Every learning moment is a GoatCounter event with a structured path**, such as
  `learn/egx/meet-the-egx/quiz/q3/wrong` or `learn/egx/meet-the-egx/score/5-of-6`. GoatCounter already stores
  events and counts unique visitors per path, so no new service is needed. The path grammar lives in one pure module,
  `src/lib/learning/events.ts`, which both writes and reads paths.
- **Courses don't know about analytics.** They dispatch plain DOM events (`learn:answer`, `learn:start`,
  `learn:quiz`, `learn:done`, `learn:figure`) described in `src/lib/learning/contract.ts`. A bridge
  (`src/lib/learning/bridge.ts`) turns them into event paths, and `Analytics.astro` forwards them to the provider.
  A course can be built, tested or removed without touching analytics, and the other way round.
- **Only first attempts count** toward answers and scores. A retake records `retry`. Each path is sent at most once
  per page view, so refreshing a quiz doesn't inflate it.
- **The dashboard knows the courses from the content**, not from the numbers: `src/utils/learning-catalog.ts` lists
  each course's chapters, questions and page addresses at build time, and the pure `buildReport()` in
  `src/lib/learning/report.ts` joins them with the counts. Question text comes from the content, so it never has to be
  sent to the analytics service.
- To read hundreds of paths, the GoatCounter provider lists all paths (`/api/v0/paths`), keeps the matching ones and
  asks for their counts in chunks of 100 (`pathCounts()` in `src/lib/analytics/goatcounter.ts`).

## Consequences

- Answers and scores are unique visitors, not attempts: if 40 people got question 3 wrong, it shows 40 however many
  times they tried. That is the honest measure for "is this question too hard".
- There are no per-person journeys, because GoatCounter (on purpose) doesn't link events to a visitor. Funnels compare
  counts between steps of the same chapter.
- Renaming a chapter or a question id starts a new path; old numbers show as "events from chapters that no longer
  exist" rather than disappearing silently.
- A new course needs: dispatch the five events, set `<html data-course data-topic>`, and add a catalog adapter in
  `src/utils/learning-catalog.ts`. The dashboard, provider and bridge stay as they are.
- Event paths count toward GoatCounter's monthly page-view allowance. A busy month on the free plan may need the
  `trackLearning` switch turned off.
