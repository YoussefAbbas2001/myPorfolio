#!/usr/bin/env node
// Draws the picture of every robotics topic: scenes/*.mjs in, src/content/robotics/thumbs/<slug>.svg out.
// Usage: npm run thumbs            all of them
//        npm run thumbs pid-control   one
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { H, W } from './parts.mjs';
import foundations from './scenes/foundations.mjs';
import body from './scenes/body.mjs';
import mechanics from './scenes/mechanics.mjs';
import workshop from './scenes/workshop.mjs';
import worlds from './scenes/worlds.mjs';
import electronics from './scenes/electronics.mjs';
import computers from './scenes/computers.mjs';
import sensing from './scenes/sensing.mjs';
import vision from './scenes/vision.mjs';
import motion from './scenes/motion.mjs';

const scenes = { ...foundations, ...body, ...mechanics, ...workshop, ...worlds, ...electronics, ...computers, ...sensing, ...vision, ...motion };
const only = process.argv.slice(2);
const out = join(import.meta.dirname, '..', '..', 'src', 'content', 'robotics', 'thumbs');
mkdirSync(out, { recursive: true });
const missing = only.filter((slug) => !scenes[slug]);
if (missing.length) {
  console.error(`No drawing for: ${missing.join(', ')}. Add it to a file in scripts/robotics-thumbs/scenes/.`);
  process.exit(1);
}
const wanted = only.length ? only : Object.keys(scenes);
for (const slug of wanted) writeFileSync(join(out, `${slug}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${[scenes[slug]()].flat(3).join("")}</svg>\n`);
console.log(`Drew ${wanted.length} ${wanted.length === 1 ? 'picture' : 'pictures'} in src/content/robotics/thumbs/`);
