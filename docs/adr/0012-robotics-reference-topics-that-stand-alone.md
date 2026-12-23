# 0012. The robotics reference is made of topics that stand alone

- Status: accepted
- Date: 2026-12-23

## Context

The owner wants a technical reference in English that covers a whole robotics training (32 recorded sessions) and more. Its topics
are sent one by one to friends and students. Only the computer vision module is written now; the rest will come over time.

## Decision

- **A topic is the unit.** One folder holds its text, pictures and questions, and it never says "as we saw before".
- **A module is a short list of topics** in one YAML file. A planned topic is one entry there, with its videos, so the whole
  structure is visible and useful before the text exists.
- **Modules and topics share one address level**, so moving a topic never breaks a link that was already sent.
- **The front page is one robot drawn with points.** Each module is a part of it, so the page explains itself with one picture.
- **Figures are drawn on canvas with our own small runtime**, without a chart or 3D library. The maths is pure and tested.
- **Pictures need a credit and a licence**, or the build stops.
- **Separate from the EGX course.** That one is bilingual, has numbered chapters and speaks to beginners. Sharing components would
  tie together two designs that change for different reasons.

## Consequences

- New topics are created with `npm run new:topic`, not in /admin, because a topic is two files.
- A new figure needs code. Existing ones can be placed in any topic from /admin.
- Two quiz components exist on the site. The pages announce what readers do as `learn:*` events, so the statistics don't depend on either.
