# 0009. A perception theme for the home page and the menu, and full-width pages

- Status: accepted (changes the menu look of 0007 and the shelf layout of 0005)
- Date: 2026-12-23

## Context

The owner asked for a stylish but quiet robotics and computer vision animation around the photo, a better-looking menu,
pages that fill a PC screen, and a bookshelf that leads with technical books.

## Decision

- **One idea, used twice.** Detector brackets mark the current menu tab and the face in the photo. Nothing else uses them.
- **The animation stays out of the way.** `LidarField` draws a slow 2D LiDAR scan at the sides of the home hero and the top of
  the About page, and never over `[data-lidar-avoid]` elements; the robot's lap shrinks to stay clear of them too. The detection on the photo plays once, then only on hover or tap. Both stop for
  visitors who prefer reduced motion, and the scan pauses off-screen. No library is used; the ray maths is in
  `src/lib/hero/lidar.ts` and tested.
- **Width.** `container-page` and `container-wide` grow to 132rem. Long text stays readable because project and article
  pages use the extra width for columns (contents, facts, author) instead of longer lines.
- **Books.** Shelves in the `tech` group form the library. The `beyond` group is a compact list under it.
- **Ratings.** Unrated entries show five empty stars, so it's clear a rating is still to come.

## Consequences

- A new profile photo needs new numbers in `src/data/hero.json`; without them the face detection is skipped.
- Old links such as `/books?shelf=markets` scroll to the compact list.
