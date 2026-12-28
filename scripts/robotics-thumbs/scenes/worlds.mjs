/** Mechanical design on the ground, under water and in the air. */
import { arrow, backdrop, bubbles, C, circle, crate, curve, dots, fade, floor, group, line, many, oval, path, propeller, rays, rect, sea, text, thruster, tip } from '../parts.mjs';

const tyre = (x, y, r) => circle(x, y, r, C.ink) + circle(x, y, r * 0.62, C.steel) + circle(x, y, r * 0.2, C.ink) + many(5, (i) => circle(x + r * 0.41 * Math.cos(i * 1.2566), y + r * 0.41 * Math.sin(i * 1.2566), r * 0.09, C.slate));
/** A small underwater robot from the side: foam on top, a frame and a tube with a clear dome. */
const rov = (x, y, s = 1, foam = C.yellow) =>
  group(`translate(${x} ${y}) scale(${s})`, rect(-104, -74, 208, 48, 14, foam), line('M-88 -30V66M88 -30V66M-104 66H104', C.ink, 12), rect(-70, -18, 130, 54, 20, C.steel), path('M60 -18A27 27 0 0 1 60 36Z', C.sky), circle(66, 9, 11, C.ink), thruster(-92, 20, 0.62), rect(-60, 50, 120, 12, 4, C.slate));
export default {
  // Motor, coupling, bearing, hub and tyre on one axle.
  'building-a-drivetrain': () => [
    backdrop(C.blue), rays(400, 200, C.white, 0.1), floor(346, C.deep), rect(60, 128, 30, 200, 6, C.steel), rect(330, 128, 30, 200, 6, C.steel), rect(60, 318, 300, 26, 6, C.steel),
    rect(90, 176, 122, 92, 14, C.yellow), rect(90, 176, 30, 92, 10, C.amber), rect(212, 190, 24, 64, 4, C.slate), rect(236, 211, 270, 22, 4, C.grey), rect(252, 198, 48, 48, 6, C.red), line('M276 198V246', C.ink, 5), rect(322, 180, 46, 84, 8, C.ink), circle(345, 192, 8, C.white), circle(345, 252, 8, C.white),
    rect(404, 188, 34, 68, 6, C.orange), rect(434, 98, 104, 248, 30, C.ink), many(8, (i) => rect(434, 118 + i * 28, 104, 8, 0, C.slate)), rect(538, 200, 22, 44, 5, C.orange), arrow(486, 62, 486, 92, C.white, 10, 20), line('M452 44H520', C.white, 10),
    line('M582 156A54 78 0 0 1 582 288', C.white, 9), tip(578, 294, 124, C.white, 16),
  ],
  // A rocker-bogie: six wheels, and all of them on the ground.
  suspension: () => [
    backdrop(C.orange), circle(536, 84, 44, C.peach), path('M0 346H128Q140 346 150 330L176 296Q186 284 206 284H262Q280 284 292 304L314 338H452Q470 338 482 314Q492 296 516 296H640V400H0Z', C.rust),
    line('M494 246L380 178L254 176M254 176L176 208M254 176L176 208L108 296M176 208L236 236', C.ink, 19), line('M494 246L380 178L254 176L176 208L108 296M176 208L236 236', C.steel, 9),
    rect(206, 92, 256, 66, 14, C.white), rect(196, 78, 276, 20, 6, C.deep), line('M418 78V34', C.ink, 9), rect(392, 14, 58, 26, 6, C.ink), circle(438, 27, 7, C.sky), rect(320, 154, 34, 32, 4, C.ink),
    tyre(106, 306, 40), tyre(236, 244, 40), tyre(500, 256, 40), circle(176, 208, 12, C.yellow), circle(338, 178, 14, C.yellow),
  ],
  // A leg folds as it lands, and a spring takes the blow.
  'legs-and-landings': () => [
    backdrop(C.yellow), rays(320, 190, C.white, 0.2), floor(336, C.amber),
    fade(0.32, rect(108, 34, 180, 70, 24, C.ink), line('M198 96L150 178L198 262', C.ink, 26), rect(176, 256, 56, 20, 9, C.ink)), dots('M306 66C360 66 386 84 398 116', C.rust, 9, 20), tip(402, 124, 68, C.rust, 18),
    rect(330, 134, 206, 78, 26, C.orange), circle(496, 172, 20, C.ink), circle(496, 172, 12, C.sky), circle(410, 206, 36, C.ink), circle(410, 206, 16, C.steel),
    line('M410 206L324 246L406 316', C.ink, 32), line('M410 206L324 246L406 316', C.steel, 18), circle(324, 246, 17, C.ink), line('M352 258L372 250L364 272L386 264L378 288L400 280', C.red, 8), rect(376, 312, 74, 24, 11, C.ink), oval(410, 344, 84, 9, C.ink, { opacity: 0.22 }),
    line('M350 316L326 304M344 334H316M476 316L500 304M482 334H510', C.white, 8),
  ],
  // The same bottle near and far: the lever makes it heavy.
  'robot-arm-mechanics': () => {
    const bottle = (x, y) => rect(x - 20, y, 40, 72, 9, C.sky) + rect(x - 9, y - 20, 18, 24, 3, C.sky) + rect(x - 11, y - 28, 22, 12, 3, C.white) + rect(x - 20, y + 22, 40, 24, 0, C.white);
    return [
      backdrop(C.green), rays(150, 200, C.white, 0.14), floor(342, C.forest), path('M88 342L112 236H192L216 342Z', C.ink),
      line('M152 214L340 156L534 156', C.ink, 44), line('M152 214L340 156L534 156', C.orange, 30), circle(152, 214, 42, C.ink), circle(152, 214, 20, C.yellow), circle(340, 156, 29, C.ink), circle(340, 156, 13, C.yellow), line('M544 128H574M544 184H574M544 128V184', C.ink, 12), bottle(568, 160),
      line('M152 80V44M568 80V44M166 62H554', C.white, 7), tip(552, 62, 0, C.white, 15), tip(168, 62, 180, C.white, 15), arrow(568, 246, 568, 322, C.red, 15, 28),
      line('M88 152A92 92 0 0 0 82 268', C.white, 12), tip(94, 142, -52, C.white, 19), line('M170 172L270 158', C.steel, 9), line('M182 184l10 -24l12 20l10 -24l12 20l10 -24l12 20', C.yellow, 6),
    ];
  },
  // A sphere holds under arrows from all sides, and a flat box caves in.
  'pressure-housings': () => [
    '<linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2f7dd1"/><stop offset="1" stop-color="#10202f"/></linearGradient>', backdrop('url(#deep)'),
    ...[0, 1, 2].map((i) => line(`M0 ${90 + i * 110}H640`, C.white, 2, { opacity: 0.22, 'stroke-dasharray': '3 13' })),
    circle(172, 214, 92, C.steel), circle(172, 214, 76, C.night2), rect(128, 210, 88, 12, 3, C.forest), rect(142, 184, 34, 26, 4, C.yellow), circle(198, 200, 9, C.green), oval(138, 156, 26, 11, C.white, { transform: 'rotate(-38 138 156)', opacity: 0.8 }),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const a = (i * Math.PI) / 4;
      return arrow(172 + 152 * Math.cos(a), 214 + 152 * Math.sin(a), 172 + 102 * Math.cos(a), 214 + 102 * Math.sin(a), C.sky, 9, 19);
    }),
    path('M378 132Q470 176 562 132Q520 214 562 300Q470 254 378 300Q420 214 378 132Z', C.orange, { stroke: C.ink, 'stroke-width': 9, 'stroke-linejoin': 'round' }), line('M446 160L462 192L450 206L474 236', C.ink, 6),
    arrow(470, 60, 470, 136, C.red, 15, 28), arrow(470, 374, 470, 298, C.red, 15, 28), arrow(626, 214, 556, 214, C.red, 15, 28), arrow(344, 214, 402, 214, C.red, 15, 28),
  ],
  // Buoyancy pulls up at the foam, weight pulls down below it.
  'buoyancy-and-stability': () => [
    backdrop(C.pale), sea(62, C.sky), sea(210, C.blue, { opacity: 0.35 }), rov(300, 224, 1.3), arrow(300, 116, 300, 24, C.white, 17, 32), circle(300, 150, 15, C.white), circle(300, 150, 8, C.blue),
    circle(300, 292, 15, C.ink), circle(300, 292, 7, C.white), arrow(300, 306, 300, 390, C.ink, 17, 32), bubbles([[84, 160, 12], [110, 128, 7], [552, 190, 14], [580, 150, 8], [66, 330, 9]]),
    line('M470 142A190 190 0 0 1 490 256', C.white, 9), tip(488, 264, 104, C.white, 16), line('M128 256A190 190 0 0 1 148 142', C.white, 9), tip(152, 134, -62, C.white, 16),
  ],
  // Four angled thrusters seen from above, with water streaming past.
  'thrusters-and-drag': () => [
    backdrop(C.deep), ...[40, 200, 360].map((y, i) => line(i === 1 ? 'M20 200H120' : `M0 ${y}C160 ${y} 200 ${y + (i ? 14 : -14)} 320 ${y + (i ? 14 : -14)}S500 ${y} 640 ${y}`, C.sky, 6, { opacity: 0.55 })), line('M500 170q24 -20 44 0t44 0M500 232q24 20 44 0t44 0', C.sky, 7, { opacity: 0.8 }),
    rect(196, 96, 240, 208, 46, C.yellow), rect(222, 122, 188, 156, 30, C.amber), rect(250, 162, 132, 76, 34, C.steel), circle(258, 200, 20, C.sky), circle(256, 200, 10, C.ink),
    ...[[206, 104, 45], [426, 104, 135], [206, 296, -45], [426, 296, -135]].map(([x, y, a]) => thruster(x, y, 0.82, a)),
    ...[[158, 56, -135], [474, 56, -45], [158, 344, 135], [474, 344, 45]].map(([x, y, a]) => arrow(x, y, x + 46 * Math.cos((a * Math.PI) / 180), y + 46 * Math.sin((a * Math.PI) / 180), C.orange, 12, 23)),
  ],
  // The robot on its long line, held up by small floats.
  tethers: () => [
    backdrop(C.pale), sea(104, C.blue), path('M36 72H214L190 124H64Z', C.orange), rect(84, 34, 66, 40, 6, C.white), rect(96, 44, 20, 16, 3, C.sky), circle(178, 62, 22, C.ink), circle(178, 62, 11, C.yellow),
    line('M196 74C250 130 214 236 300 240S372 156 432 168S470 214 482 230', C.ink, 13), line('M196 74C250 130 214 236 300 240S372 156 432 168S470 214 482 230', C.yellow, 7), ...[[236, 178], [306, 240], [378, 176], [436, 169]].map(([x, y]) => rect(x - 17, y - 13, 34, 26, 12, C.red) + rect(x - 4, y - 13, 8, 26, 0, C.white)),
    rov(478, 304, 0.86, C.orange), circle(482, 236, 9, C.ink), bubbles([[590, 200, 9], [610, 166, 6], [96, 230, 10], [70, 196, 6]]), path('M0 400V372Q60 344 130 370T270 376T420 382T640 372V400Z', C.deep), path('M96 372C84 340 108 330 98 300M120 374C132 350 112 336 124 312', 'none', { stroke: C.green, 'stroke-width': 9, 'stroke-linecap': 'round' }),
  ],
  // Thrust is twice the weight: a big, slow propeller lifts the drone.
  'propellers-and-thrust': () => [
    backdrop(C.sky), rays(320, 130, C.white, 0.18), oval(320, 112, 250, 34, C.white, { opacity: 0.35 }), path('M320 106C250 78 150 84 78 104C150 128 250 130 320 118C390 146 490 140 562 120C490 96 390 94 320 106Z', C.ink), rect(306, 82, 28, 42, 8, C.steel),
    rect(278, 124, 84, 62, 12, C.orange), many(4, (i) => rect(288 + i * 18, 134, 8, 42, 3, C.rust)), rect(268, 186, 104, 18, 6, C.ink), line('M320 204V236', C.ink, 9), crate(320, 312, 78),
    ...[120, 184, 456, 520].map((x) => arrow(x, 152, x, 226, C.white, 10, 20)), arrow(236, 330, 236, 236, C.green, 20, 34), arrow(404, 246, 404, 326, C.red, 14, 26), text(172, 316, '2', 62, C.forest), text(464, 316, '1', 62, C.red),
  ],
  // Four, six and eight arms, side by side.
  'drone-frames': () => [
    backdrop(C.violet), rays(320, 200, C.white, 0.1), ...[[4, 130, 130, 84], [6, 510, 130, 88], [8, 320, 278, 86]].map(([arms, x, y, r], k) => [
      many(arms, (i) => {
        const a = ((i + 0.5) * 2 * Math.PI) / arms;
        const [px, py] = [x + r * Math.cos(a), y + r * Math.sin(a)];
        return line(`M${x} ${y}L${px} ${py}`, C.ink, 13) + propeller(px, py, [42, 34, 26][k], i * 47, C.white, C.lilac);
      }), circle(x, y, 27, [C.orange, C.yellow, C.green][k]), text(x, y + 11, String(arms), 32, C.ink)]).flat(),
  ],
  // The shaking stops at the soft mounts, and the sensor sees a calm line.
  'vibration-and-balance': () => [
    backdrop(C.night), rays(200, 130, C.orange, 0.1), oval(200, 78, 170, 22, C.white, { opacity: 0.2 }), path('M200 72C150 52 90 56 40 72C90 90 150 90 200 82C246 100 276 96 306 88L322 66L300 60C270 58 240 62 200 72Z', C.white), line('M326 48L346 30M336 70H362M326 94L344 110', C.red, 8), rect(188, 82, 24, 34, 5, C.steel), rect(158, 116, 84, 62, 12, C.orange),
    rect(70, 178, 500, 28, 9, C.steel), line('M56 172L40 182L56 192L40 202M584 172L600 182L584 192L600 202', C.red, 7), ...[336, 500].map((x) => rect(x - 22, 206, 44, 42, 16, C.green) + rect(x - 28, 220, 56, 13, 6, C.forest)), rect(296, 248, 244, 24, 6, C.forest), rect(384, 272, 68, 28, 5, C.slate), rect(312, 272, 40, 14, 3, C.yellow),
    line(curve(40, 280, (x) => 330 + 34 * Math.sin(x * 0.34) * Math.cos(x * 0.07)), C.red, 7), line(curve(330, 600, (x) => 340 + 7 * Math.sin(x * 0.05)), C.green, 8),
  ],
  // Air bends over a wing and lifts it.
  wings: () => [
    backdrop(C.blue), circle(560, 70, 38, C.yellow), ...[[92, 330, 1], [500, 346, 0.8]].map(([x, y, s]) => group(`translate(${x} ${y}) scale(${s})`, circle(0, 0, 36, C.white), circle(46, 8, 28, C.white), circle(-44, 10, 24, C.white), rect(-66, 8, 138, 28, 14, C.white))),
    ...[0, 1, 2].map((i) => line(`M10 ${142 - i * 34}C150 ${140 - i * 34} 180 ${76 - i * 26} 300 ${80 - i * 26}S520 ${190 - i * 34} 630 ${214 - i * 34}`, C.pale, 7)), line('M10 246C160 246 220 268 330 266S520 282 630 292M10 284C160 284 260 302 350 300S520 314 630 326', C.pale, 7),
    group('rotate(9 310 190)', path('M98 206C98 158 190 128 290 136C400 144 480 186 548 218C440 222 330 222 220 228C140 232 98 230 98 206Z', C.ink), path('M112 204C116 168 194 140 288 148C380 156 450 184 500 208C420 210 320 210 220 216C150 220 112 218 112 204Z', C.orange), circle(250, 182, 13, C.white), circle(250, 182, 6, C.ink)),
    arrow(256, 160, 256, 28, C.green, 20, 36),
  ],
};
