/** Body and actuators. */
import { backdrop, C, circle, fade, floor, group, H, line, many, oval, path, rays, rect, robot } from '../parts.mjs';

/** The shop shelf on the left is this wide. */
const shop = 292;
const board = (y) => rect(0, y, shop, 16, 0, C.white, { opacity: 0.95 }) + rect(0, y + 16, shop, 8, 0, C.ink, { opacity: 0.18 });

export default {
  // A shoe shop for robots: wheels, mecanum, tracks, legs, propellers. The robot has nothing on yet.
  'choosing-how-it-moves': () => {
    const tyre = (x, y, r) => circle(x, y, r, C.ink) + circle(x, y, r * 0.66, C.steel) + line(`M${x} ${y - r * 0.55}V${y + r * 0.55}M${x - r * 0.5} ${y - r * 0.26}L${x + r * 0.5} ${y + r * 0.26}M${x - r * 0.5} ${y + r * 0.26}L${x + r * 0.5} ${y - r * 0.26}`, C.grey, 6) + circle(x, y, r * 0.17, C.ink);
    const mecanum = (x, y, r) => circle(x, y, r * 0.72, C.slate) + many(9, (i) => group(`translate(${x} ${y}) rotate(${i * 40})`, group(`translate(0 ${-r * 0.83}) rotate(-28)`, oval(0, 0, r * 0.33, r * 0.16, C.ink)))) + circle(x, y, r * 0.48, C.yellow) + circle(x, y, r * 0.16, C.ink);
    // The robot of the lessons without its wheels and without the shadow under them.
    const whole = robot(0, 0, 0.92, { look: [-0.7, -0.5] }).replace(/<ellipse[^>]*opacity="0.2"\/>/, '').replace(/<ellipse cx="74"[^>]*\/>/, '');
    const bare = `${whole.slice(0, whole.lastIndexOf('<g transform="translate(-65 -41)'))}</g>`;
    return [
      backdrop(C.violet), rays(450, 190, C.white, 0.1), floor(352, '#3d31a0'),
      rect(0, 0, shop, H, 0, '#4a3cba'), fade(0.12, many(3, (i) => rect(0, 28 + i * 128, shop, 90, 0, C.white))),
      board(118), board(246), board(374),
      tyre(72, 78, 40), mecanum(204, 74, 46),
      // A track.
      rect(26, 182, 128, 62, 31, C.ink), rect(38, 194, 104, 38, 19, C.slate), many(3, (i) => circle(59 + i * 31, 213, 14, C.steel)), many(6, (i) => rect(46 + i * 16, 178, 8, 7, 2, C.ink) + rect(46 + i * 16, 241, 8, 6, 2, C.ink)),
      // A leg.
      line('M232 158L198 194L226 232', C.steel, 15), circle(232, 158, 12, C.orange), circle(198, 194, 11, C.orange), path('M210 246V236Q212 224 228 226L246 236Q252 240 252 246Z', C.ink),
      // A propeller.
      oval(90, 322, 66, 17, C.sky, { opacity: 0.45 }), rect(80, 320, 20, 54, 5, C.slate), path('M90 326C60 308 34 312 24 322C40 332 66 334 90 326C120 344 146 340 156 330C140 320 114 316 90 326Z', C.white), circle(90, 326, 8, C.ink),
      // A thruster.
      rect(176, 306, 92, 58, 24, C.ink), rect(184, 314, 76, 42, 17, C.sky), path('M222 335C214 320 220 312 226 312C232 320 230 328 222 335C230 350 224 358 218 358C212 350 214 342 222 335Z', C.white), circle(222, 335, 8, C.ink), rect(208, 362, 28, 12, 3, C.slate),
      oval(462, 368, 96, 12, C.ink, { opacity: 0.25 }), line('M400 336V352M462 336V352M524 336V352', C.lilac, 6, { 'stroke-dasharray': '2 11' }),
      group('translate(462 352)', bare),
    ];
  },
};
