# 0016. The robotics guide names its writer, thanks M.I.A. Robotics, and leads with our own videos

- Status: accepted
- Date: 2026-12-24

## Context

The guide is sent to M.I.A. Robotics, whose recorded training it follows. Readers must see who wrote it. The parts about the team's own
robots have to go for now and come back later. The Robots Made Clear channel now has its own video for some topics.

## Decision

- **Every topic says "Written by Claude, maintained by Youssef Abbas"**, and every page thanks M.I.A. Robotics at the bottom. The data for
  search engines names the owner as the maintainer, not as the author.
- **The parts about the team's robots stay in the files, inside `<TrainingRobots>`.** One setting in `src/data/robotics-guide.json` shows
  or hides all of them. A test stops a mention of Mark1 outside that tag.
- **`video` is our own film and `videos` are the recorded sessions**, in topics and in planned topics. Our film is large and the sessions
  stand beside it. A module can have a film too.

## Consequences

- The text around a hidden part has to read well without it.
- The hidden parts are still in the public repository. They are not in the built pages.
- The projects in the portfolio are not affected.
