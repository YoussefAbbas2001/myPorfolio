# 0019. The advanced EGX course is a course of its own, with formulas set at build time

- Status: accepted, except "a look of its own", replaced by [ADR 0021](0021-one-look-for-teaching.md)
- Date: 2026-12-27

## Context

The EGX guide teaches complete beginners, in two languages, without mathematics. The owner wanted an advanced programme in four parts that derives its
formulas, uses real EGX data and says how far each claim can be trusted. It is in English only. Putting it into the guide would have forced
beginners past material they can't use, and every chapter into a second language.

## Decision

- **A course beside the guide**, at `/learn/egx/advanced`, with its own collection, layout, styles and logic. The guide's front pages link to it.
- **One folder per chapter**, as in ADR 0010. A chapter lists the earlier chapters it needs, and the build stops when one of them comes later.
- **KaTeX at build time.** Pages carry finished formulas and its fonts, and no script. Colours in a formula match the colours in the figures.
- **Dated facts in one file.** A yield or a price is written once with its date and source, and shown through `<F>`. Real prices come from a script
  that can be run again.
- **Every claim can carry a mark**: derived, supported by evidence, a useful habit, or weak evidence.
- **A look of its own**, taken from banknotes. The line patterns are drawn by the equation that the front page shows.

## Consequences

- Two courses share the subject and no code. A change to one can't break the other.
- Prose that calculates with a fact doesn't change when the fact does. It has to be read again.
- Parts 2 to 4 can add chapters to the same collection. They will need a field for the part, since labels are 1.x today.
- /admin doesn't edit this course. Formulas and figures need the code editor anyway.
