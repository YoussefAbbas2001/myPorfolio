/** Body and actuators: how the robot moves, and what holds it together. */
import { arrow, backdrop, C, circle, crate, fade, floor, group, H, line, many, oval, path, poly, rays, rect, robot, shadow, wheel } from '../parts.mjs';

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
  // A tall robot about to fall on its nose: its plumb line lands in front of the wheels.
  'frame-and-materials': () => [
    backdrop(C.sky), rays(300, 180, C.white, 0.16), floor(326, C.blue), shadow(330, 352, 170),
    line('M70 338H250', C.deep, 10, { 'stroke-dasharray': '2 20' }),
    group('rotate(17 392 330)',
      line('M300 270V84M300 128H452', C.ink, 13),
      crate(448, 124, 66),
      rect(238, 34, 128, 74, 30, C.orange), circle(330, 71, 25, C.ink), circle(330, 71, 17, C.sky), circle(336, 64, 6, C.white),
      group('translate(268 51) rotate(-30)', oval(0, 0, 15, 7, C.peach)),
      rect(196, 262, 250, 18, 7, C.ink),
      line('M218 262V206M296 262V206', C.steel, 8), rect(196, 142, 124, 66, 11, C.ink), many(4, (i) => rect(204 + i * 28, 151, 24, 48, 5, i % 2 ? C.red : C.peach)),
      wheel(244, 300, 0.95), wheel(392, 300, 0.95)),
    circle(420, 196, 25, C.white), path('M420 196V171A25 25 0 0 1 445 196Z', C.ink), path('M420 196V221A25 25 0 0 1 395 196Z', C.ink), circle(420, 196, 25, 'none', { stroke: C.ink, 'stroke-width': 6 }),
    line('M420 230V322', C.white, 7, { 'stroke-dasharray': '4 15' }), poly([[404, 324], [436, 324], [420, 348]], C.red),
    arrow(566, 176, 590, 262, C.white, 11, 24),
  ],
};
