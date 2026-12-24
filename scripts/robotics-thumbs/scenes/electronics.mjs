/** Electronics and power, and PCB design. */
import { arrow, backdrop, bolt, C, chip, circle, clip, fade, floor, group, H, line, many, path, rays, rect, robot, screen, shadow, text, tip, W } from '../parts.mjs';

/** A layer of a board lying flat: draw it as a square from 0,0 to 100,100. */
const layer = (x, y, s, ...inner) => group(`matrix(${1.5 * s} ${0.6 * s} ${-1.5 * s} ${0.6 * s} ${x} ${y})`, ...inner);
const motorCoils = (cx, cy, r, count, lit) =>
  many(count, (i) => group(`rotate(${(i * 360) / count} ${cx} ${cy})`, rect(cx - 6, cy - r, 12, r, 0, C.slate), rect(cx - 15, cy - r + 10, 30, r * 0.42, 5, lit(i)), many(3, (k) => rect(cx - 15, cy - r + 17 + k * 9, 30, 2.5, 0, C.ink, { opacity: 0.35 })), rect(cx - 17, cy - r, 34, 9, 3, C.slate)));

export default {
  // One closed loop: a battery, a resistor and a lamp, with the current moving round it.
  'circuit-basics': () => [
    backdrop(C.night), circle(400, 128, 160, C.yellow, { opacity: 0.12 }), circle(400, 128, 112, C.yellow, { opacity: 0.2 }),
    line('M130 210V212Q130 196 158 196H378M422 196H516Q544 196 544 224V320Q544 348 516 348H158Q130 348 130 320', C.sky, 11), line('M378 196V166M422 196V166', C.steel, 9),
    many(9, (i) => circle([190, 258, 326, 484, 544, 484, 410, 210, 544][i], [196, 196, 196, 196, 250, 348, 348, 348, 312][i], 9, C.white)),
    rect(114, 206, 32, 18, 5, C.steel), rect(88, 222, 84, 98, 12, C.orange), rect(88, 280, 84, 40, 12, C.ink, { stroke: C.slate, 'stroke-width': 3 }), line('M130 236V260M118 248H142M118 300H142', C.white, 7),
    rect(258, 322, 116, 52, 22, C.tape), many(4, (i) => rect(280 + i * 23, 322, 12, 52, 0, [C.red, C.violet, C.orange, C.amber][i])),
    path('M358 156V84C358 28 442 28 442 84V156Z', C.yellow), rect(346, 148, 108, 20, 6, C.amber), line('M374 86Q374 58 396 54', C.white, 9), line('M296 84L262 72M504 84L538 72M318 34L292 12M482 34L508 12M290 140L258 146M510 140L542 146', C.yellow, 9),
  ],
  // A one-way gate: charges stream through one way, and bounce off the other way.
  'diodes': () => [
    backdrop(C.pale), rect(0, 0, W, 200, 0, C.mint), rect(0, 200, W, 200, 0, '#fbd5d3'),
    ...[100, 300].map((y, k) => [
      rect(0, y - 9, W, 18, 0, C.steel), shadow(330, y + 60, 130, 10), rect(222, y - 52, 214, 104, 20, C.ink), rect(222, y - 52, 214, 30, 15, C.slate, { opacity: 0.6 }),
      k ? rect(248, y - 52, 30, 104, 0, C.steel) : rect(382, y - 52, 30, 104, 0, C.steel),
      group(`translate(${k ? 354 : 306} ${y}) scale(${k ? -1 : 1} 1)`, path('M-32 -28L18 0L-32 28Z', k ? C.red : C.green), line('M24 -28V28', k ? C.red : C.green, 9)),
    ].join('')),
    many(4, (i) => circle(34 + i * 52, 100, 15, C.sky, { stroke: C.deep, 'stroke-width': 4 })), many(3, (i) => circle(468 + i * 52, 100, 15, C.sky, { stroke: C.deep, 'stroke-width': 4 })), tip(612, 100, 0, C.deep, 18),
    many(3, (i) => circle([190, 158, 128][i], [300, 276, 322][i], 15, C.sky, { stroke: C.deep, 'stroke-width': 4 })), circle(66, 300, 15, C.sky, { stroke: C.deep, 'stroke-width': 4 }),
    line('M196 262L212 246M200 340L214 354M206 300H214', C.red, 7), line('M112 268C80 244 70 250 52 266', C.red, 6), tip(50, 269, 130, C.red, 11),
  ],
  // A tiny signal on the gate opens a big flow to the motor.
  'transistors': () => [
    backdrop(C.violet), rays(330, 190, C.white, 0.08),
    line('M306 262V330Q306 352 280 352H0', C.lilac, 7), many(5, (i) => circle(24 + i * 58, 352, 6, C.yellow)),
    path('M330 0H372V262H330Z', C.orange), path('M390 262H434V306Q434 316 446 316H500V360H430Q390 360 390 320Z', C.orange),
    many(4, (i) => tip(351, 18 + i * 17, 90, C.yellow, 9)), many(2, (i) => tip(444 + i * 28, 338, 0, C.yellow, 11)),
    rect(256, 74, 192, 70, 8, C.steel), circle(352, 106, 20, C.violet), rect(246, 126, 212, 124, 12, C.ink), rect(246, 126, 212, 22, 11, C.slate, { opacity: 0.7 }),
    rect(296, 246, 20, 40, 3, C.steel), rect(342, 246, 20, 30, 3, C.steel), rect(402, 246, 20, 40, 3, C.steel),
    line('M292 172V222M308 172V222M308 180H352M308 214H352', C.white, 6), tip(330, 197, 180, C.white, 8), line('M332 197H352V214', C.white, 6),
    rect(24, 214, 150, 82, 14, C.white), line('M44 274H76V236H104V274H132V236H154', C.violet, 8),
    circle(554, 318, 66, C.ink), circle(554, 318, 54, C.steel), text(554, 335, 'M', 48, C.ink), line('M478 268A92 92 0 0 1 554 226', C.yellow, 9), tip(560, 226, 4, C.yellow, 14),
  ],
  // A pack cut open: three cells, each with its own charge, feeding the robot.
  'batteries': () => [
    backdrop(C.green), floor(322, '#35a873'), shadow(236, 346, 190),
    rect(56, 118, 348, 222, 22, C.ink), rect(74, 136, 312, 186, 12, C.night2),
    ...[0.86, 0.6, 0.24].map((level, i) => {
      const x = 88 + i * 98;
      const h = 144 * level;
      return rect(x, 152, 88, 160, 10, C.slate) + rect(x + 8, 304 - h, 72, h, 6, [C.green, C.yellow, C.red][i]) + rect(x + 26, 142, 36, 12, 3, C.steel) + (i < 2 ? line(`M${x + 62} 146H${x + 124}`, C.steel, 7) : '');
    }),
    bolt(132, 236, 0.95, C.white),
    line('M392 160C440 160 420 74 474 74', C.red, 13), line('M392 188C466 188 448 104 474 104', C.ink, 13), path('M470 54H520L534 68V110L520 124H470Z', C.yellow), rect(534, 68, 22, 12, 3, C.amber), rect(534, 96, 22, 12, 3, C.amber),
    robot(522, 352, 0.62, { look: [-0.8, -0.8] }),
  ],
  // High and choppy on one side of the coil, low and smooth on the other.
  'buck-converters': () => [
    backdrop(C.night), rect(0, 0, 238, H, 0, '#3a2030'), rect(402, 0, 238, H, 0, '#143c3d'),
    line('M0 300H20V96H62V300H104V96H146V300H188V96H230', C.red, 13), text(116, 58, '12 V', 40, C.white),
    line('M400 236H640', C.green, 15), text(524, 200, '5 V', 40, C.white), path('M400 244H640V400H400Z', C.green, { opacity: 0.18 }), path('M0 300H20V96H62V300H104V96H146V300H188V96H230V400H0Z', C.red, { opacity: 0.16 }),
    circle(320, 200, 122, C.ink), circle(320, 200, 92, C.slate), circle(320, 200, 42, C.ink),
    many(16, (i) => group(`rotate(${i * 22.5} 320 200)`, rect(309, 90, 22, 76, 11, C.orange), rect(314, 98, 6, 56, 3, C.peach))),
    circle(320, 200, 40, C.night), bolt(320, 200, 0.85, C.yellow),
  ],
  // A brushless motor from the front, one phase lit, with its three wires going to the driver.
  'motors-and-drivers': () => [
    backdrop(C.yellow), rays(250, 200, C.white, 0.22),
    line('M330 268C410 268 420 238 476 238', C.red, 13), line('M340 200H476', C.sky, 13), line('M330 132C410 132 420 162 476 162', C.ink, 13),
    circle(220, 200, 168, C.ink), many(14, (i) => group(`rotate(${(i * 360) / 14} 220 200)`, rect(192, 40, 56, 24, 4, i % 2 ? C.sky : C.red))), circle(220, 200, 132, C.night2),
    motorCoils(220, 200, 128, 12, (i) => (i % 3 === 0 ? C.orange : C.box)),
    circle(220, 200, 44, C.steel), circle(220, 200, 17, C.ink),
    line('M40 128A196 196 0 0 1 116 34', C.rust, 11), tip(120, 31, -34, C.rust, 16), line('M400 272A196 196 0 0 1 324 366', C.rust, 11), tip(320, 369, 146, C.rust, 16),
    rect(472, 118, 140, 164, 12, C.forest), chip(546, 200, 60, 60, { legs: 4 }), rect(484, 150, 18, 24, 3, C.steel), rect(484, 188, 18, 24, 3, C.steel), rect(484, 226, 18, 24, 3, C.steel), rect(520, 262, 52, 34, 4, C.white), rect(520, 104, 52, 22, 4, C.ink),
  ],

  // The layers of a board floating apart.
  'pcb-overview': () => [
    backdrop(C.lilac),
    line('M132 109V307M508 109V307', C.violet, 5, { 'stroke-dasharray': '2 11' }),
    layer(320, 232, 1.25, rect(0, 0, 100, 100, 5, C.box), rect(0, 0, 100, 100, 5, 'none', { stroke: C.boxDark, 'stroke-width': 3 })),
    layer(320, 172, 1.25, rect(0, 0, 100, 100, 5, C.tape, { opacity: 0.55 }), line('M14 14H50V40H82M14 34H34V80H60M82 60H64V86H86M50 40V58', '#e07a2e', 5), many(6, (i) => circle([14, 14, 82, 82, 60, 86][i], [14, 34, 40, 60, 80, 86][i], 6, '#e07a2e'))),
    layer(320, 106, 1.25, rect(0, 0, 100, 100, 5, C.forest), many(6, (i) => circle([14, 14, 82, 82, 60, 86][i], [14, 34, 40, 60, 80, 86][i], 5, C.yellow)), line('M14 14H50V40H82M14 34H34V80H60M82 60H64V86H86', C.green, 3)),
    layer(320, 34, 1.25, rect(0, 0, 100, 100, 5, C.white, { opacity: 0.45 }), many(5, (i) => rect(25 + i * 9, 24, 5, 46, 1, C.steel)), rect(22, 30, 50, 34, 3, C.ink), circle(29, 37, 3, C.grey), rect(76, 16, 14, 8, 2, C.orange), rect(76, 76, 14, 8, 2, C.orange), rect(10, 76, 8, 14, 2, C.sky), rect(6, 6, 88, 88, 3, 'none', { stroke: C.white, 'stroke-width': 2 })),
  ],
  // The same circuit twice on one screen: symbols on the left, copper on the right.
  'altium-fundamentals': () => [
    backdrop(C.sky), shadow(320, 372, 270, 14), screen(48, 34, 544, 326, C.white, C.ink),
    clip('r', rect(320, 64, 272, 296, 0, C.white), rect(320, 64, 272, 296, 0, C.night)), fade(0.5, many(9, (i) => many(8, (k) => circle(70 + i * 29, 88 + k * 34, 2, C.grey)))),
    rect(134, 142, 94, 116, 4, C.yellow, { stroke: C.rust, 'stroke-width': 5 }), line('M134 170H88V122M134 230H104M228 170H290M228 230H262V262', C.deep, 6), line('M72 122H104M78 112H98', C.deep, 6), line('M244 262H280M250 274H274M257 286H267', C.deep, 6), text(181, 212, 'U1', 34, C.rust), line('M104 230V246L92 252L116 262L92 272L116 282L104 288V310', C.rust, 5),
    line('M320 64V360', C.steel, 5),
    line('M414 170H374V122M414 230H390V300M502 170H556', C.red, 12), line('M502 230H530L556 256V300', C.sky, 12), circle(374, 122, 13, C.yellow), circle(374, 122, 5, C.night), circle(390, 304, 13, C.yellow), circle(390, 304, 5, C.night), circle(556, 170, 13, C.yellow), circle(556, 170, 5, C.night),
    many(4, (i) => rect(406, 154 + i * 28, 20, 14, 2, C.yellow) + rect(490, 154 + i * 28, 20, 14, 2, C.yellow)), rect(426, 144, 64, 116, 4, 'none', { stroke: C.white, 'stroke-width': 4 }),
    path('M556 296L556 350L570 338L580 360L592 354L582 333L600 331Z', C.white, { stroke: C.ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }),
  ],
  // A panel of identical boards becomes a product in a case.
  'pcb-product-design': () => [
    backdrop(C.orange), rays(450, 190, C.white, 0.12), floor(330, C.rust),
    group('rotate(-5 160 190)', rect(34, 52, 250, 262, 10, '#0f4d35'), many(6, (i) => {
      const x = 48 + (i % 2) * 116;
      const y = 66 + Math.floor(i / 2) * 80;
      return rect(x, y, 106, 72, 5, C.forest) + rect(x + 36, y + 22, 32, 28, 3, C.ink) + rect(x + 6, y + 24, 12, 24, 2, C.steel) + rect(x + 80, y + 14, 16, 10, 2, C.yellow) + rect(x + 80, y + 48, 16, 10, 2, C.sky) + circle(x + 10, y + 9, 4, C.yellow);
    })),
    arrow(296, 200, 356, 200, C.white, 12, 22), shadow(494, 344, 120),
    rect(384, 226, 220, 116, 18, C.ink), rect(400, 206, 188, 60, 6, C.forest), rect(460, 186, 58, 32, 4, C.ink), rect(414, 192, 26, 20, 3, C.steel), rect(546, 190, 22, 22, 3, C.yellow), rect(384, 240, 220, 102, 18, C.night2), rect(410, 280, 56, 30, 6, C.ink), rect(418, 288, 40, 14, 4, C.steel), circle(556, 294, 13, C.green), circle(520, 294, 8, C.slate),
    group('rotate(-7 494 130)', rect(384, 92, 220, 58, 18, C.white), rect(384, 128, 220, 22, 8, C.steel), rect(404, 104, 70, 10, 5, C.pale)), line('M396 176V196M592 162V196', C.white, 5, { 'stroke-dasharray': '2 10' }),
  ],
};
