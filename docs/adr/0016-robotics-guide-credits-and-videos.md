# 0016. The robotics guide says how it is made, thanks M.I.A. Robotics, and leads with our own videos

- Status: accepted
- Date: 2026-12-24

## Context

The guide is sent to M.I.A. Robotics, whose recorded training it follows. Readers must see how it was made. The parts about the team's own
robots have to go for now and come back later. The Robots Made Clear channel now has its own video for some topics.

## Decision

- **The last line of every page says "Created by Youssef Abbas, using Claude".** Only the front page thanks M.I.A. Robotics, at the bottom.
- **Videos come after the text**, so the interactive lesson is what a reader meets first.
- **The parts about the team's robots stay in the files, inside `<TrainingRobots>`.** One setting in `src/data/robotics-guide.json` shows
  or hides all of them. A test stops a mention of Mark1 outside that tag.
- **`video` is our own film and `videos` are the recorded sessions**, in topics and in planned topics. Our film is large and the sessions
  stand beside it. A module can have a film too.

## Consequences

- The text around a hidden part has to read well without it.
- The hidden parts are still in the public repository. They are not in the built pages.
- The projects in the portfolio are not affected.
