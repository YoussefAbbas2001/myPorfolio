/** Body and actuators: how the robot moves, and what holds it together. */
import { arrow, backdrop, C, circle, crate, floor, group, line, many, oval, path, poly, rays, rect, shadow, wheel } from '../parts.mjs';

export default {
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
