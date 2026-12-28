/** Mechanical design: making the parts, then keeping water, rust and heat away from them. */
import { arrow, backdrop, bolt, bubbles, C, chip, circle, clip, drop, floor, group, line, many, oval, path, poly, rays, rect, ring, screw, sea, shadow, spark, text, tip } from '../parts.mjs';

export default {
  // A shaft and three holes: too tight, just right, too loose.
  'tolerances-and-fits': () => [
    backdrop(C.yellow), rays(320, 200, C.white, 0.18), rect(40, 214, 560, 132, 16, C.night), rect(40, 330, 560, 16, 6, C.ink),
    many(3, (i) => {
      const x = 134 + i * 186;
      const r = [36, 46, 60][i];
      return circle(x, 274, r, C.yellow) + circle(x, 274, 40, C.orange, i ? {} : { opacity: 0 }) + (i ? circle(x, 274, 12, C.rust) : '');
    }),
    rect(94, 66, 80, 150, 8, C.orange), rect(106, 66, 14, 150, 4, C.peach), oval(134, 66, 40, 12, C.peach), line('M76 200L52 190M78 180L62 162M192 200L216 190M190 180L206 162', C.red, 9),
    line('M296 108L314 128L350 86', C.forest, 15), line('M462 118Q484 94 506 118T550 118', C.rust, 13),
  ],
  // A printer lays the last layer of a gripper finger.
  '3d-printing': () => [
    backdrop(C.night), rays(320, 230, C.orange, 0.1), rect(64, 30, 24, 330, 6, C.slate), rect(552, 30, 24, 330, 6, C.slate), rect(64, 24, 512, 24, 8, C.grey), rect(76, 92, 488, 22, 6, C.steel), rect(108, 344, 424, 22, 6, C.sky), rect(64, 366, 512, 20, 8, C.slate),
    clip('p', path('M206 344V190H410V214H268V284H434V344Z', C.white), rect(200, 180, 250, 170, 0, C.orange), many(17, (i) => line(`M200 ${190 + i * 10}H450`, C.rust, 3))),
    rect(352, 78, 84, 58, 10, C.ink), many(3, (i) => rect(362 + i * 24, 88, 12, 36, 4, C.slate)), path('M376 136H412V156L399 180H389L376 156Z', C.yellow), circle(394, 184, 8, C.orange), line('M394 78C394 40 470 60 506 0', C.orange, 8), arrow(342, 164, 288, 164, C.white, 9, 18),
  ],
  // A laser cuts a plate with tabs. Beside it, the finished box.
  'laser-cutting-and-sheet': () => [
    backdrop(C.red), rays(214, 220, C.white, 0.14), poly([[60, 300], [160, 176], [450, 176], [388, 300]], C.box), poly([[60, 300], [388, 300], [388, 316], [60, 316]], C.boxDark), poly([[388, 300], [450, 176], [450, 192], [388, 316]], C.boxDark),
    line('M150 270L176 236H200L212 220H244L254 208H300', C.ink, 6), rect(262, 0, 76, 74, 8, C.ink), path('M274 74H326L310 110H290Z', C.steel), line('M300 110V206', C.white, 9), line('M300 110V206', C.yellow, 4), spark(300, 208, 40, C.yellow, 6, 9, 0.4),
    shadow(536, 352, 86), rect(462, 236, 148, 112, 4, C.tape), many(3, (i) => rect(462 + i * 60, 224, 28, 16, 0, C.boxDark) + rect(454, 250 + i * 34, 12, 18, 0, C.boxDark)), circle(536, 292, 26, C.ink), circle(536, 292, 15, C.steel),
  ],
  // An end mill leaves a round inside corner in a solid block.
  'cnc-machining': () => [
    backdrop(C.sky), rays(330, 180, C.white, 0.18), floor(350, C.blue), poly([[70, 236], [150, 172], [580, 172], [510, 236]], C.steel), rect(70, 236, 440, 114, 0, C.grey), poly([[510, 236], [580, 172], [580, 284], [510, 350]], C.slate),
    path('M188 220L222 192Q230 186 246 186H470Q492 186 476 200L456 216Q448 222 432 222H196Q180 226 188 220Z', C.night2), path('M200 218L222 200Q228 196 240 196H458L440 212Q432 218 420 218Z', C.slate),
    rect(292, 0, 92, 70, 10, C.ink), path('M304 70H372L360 98H316Z', C.slate), rect(322, 98, 32, 110, 3, C.yellow), many(4, (i) => line(`M323 ${128 + i * 24}L353 ${108 + i * 24}`, C.amber, 7)), line('M282 86A60 18 0 0 0 392 90', C.white, 8), tip(396, 84, -55, C.white, 14),
    many(7, (i) => line(`M${[268, 250, 240, 400, 414, 430, 226][i]} ${[166, 150, 180, 160, 142, 172, 152][i]}q8 -14 18 -4`, C.white, 6)),
  ],
  // Woven fibres peel off a plate, and one tube.
  'carbon-fibre-and-composites': () => [
    backdrop(C.orange), rays(320, 200, C.white, 0.12),
    ...[0, 1, 2].map((k) => group(`translate(${76 + k * 34} ${240 - k * 74}) skewX(-28)`, clip(`w${k}`, rect(60, 0, 340, 92, 6, C.white), rect(60, 0, 340, 92, 0, [C.steel, C.ink, C.night2][k]), many(48, (i) => {
      const [cx, cy] = [60 + (i % 16) * 22, Math.floor(i / 16) * 31];
      return k === 0 ? line(`M${cx} 0V92`, C.grey, 3) : (i + Math.floor(i / 16)) % 2 ? rect(cx, cy, 20, 29, 3, k === 1 ? C.slate : '#35587a') : '';
    })))),
    group('rotate(-32 548 260)', rect(504, 60, 74, 330, 8, C.ink), many(14, (i) => line(`M506 ${76 + i * 24}L576 ${56 + i * 24}`, C.slate, 5)), oval(541, 60, 37, 14, C.slate), oval(541, 60, 26, 9, C.night)),
  ],
  // The robot apart, on one line, in the order it goes together.
  'assembly-and-cables': () => [
    backdrop(C.lilac), rays(320, 200, C.white, 0.3), line('M320 20V384', C.violet, 5, { 'stroke-dasharray': '2 12' }),
    path('M214 104C214 48 262 22 320 22S426 48 426 104Z', C.orange), circle(356, 78, 22, C.ink), circle(356, 78, 13, C.sky),
    rect(230, 134, 180, 26, 5, C.forest), rect(290, 126, 50, 14, 3, C.ink), many(4, (i) => rect(240 + i * 11, 128, 6, 10, 1, C.yellow)),
    rect(236, 192, 168, 56, 9, C.yellow), rect(236, 192, 32, 56, 9, C.ink), bolt(336, 220, 0.6, C.ink),
    rect(204, 282, 232, 34, 9, C.ink), many(2, (i) => circle(230 + i * 180, 344, 32, C.ink) + circle(230 + i * 180, 344, 15, C.steel)),
    line('M410 148C476 148 474 220 408 220', C.red, 9), line('M410 154C500 160 500 300 436 300', C.sky, 9), rect(464, 208, 30, 16, 4, C.ink),
    many(3, (i) => circle(108, 90 + i * 110, 36, C.violet) + text(108, 105 + i * 110, String(3 - i), 40, C.white)), group('rotate(38 552 238)', rect(540, 150, 26, 160, 13, C.slate), circle(553, 144, 34, C.slate), rect(539, 96, 28, 50, 0, C.lilac)),
  ],
  // Rain, a hose and a deep pool against one box.
  'ip-ratings': () => [
    backdrop(C.blue), rays(320, 200, C.white, 0.1), sea(300, C.deep), shadow(320, 338, 130),
    ring(320, 200, 146, C.white, 9, { opacity: 0.9, 'stroke-dasharray': '30 16' }), rect(216, 128, 208, 146, 20, C.ink), rect(230, 142, 180, 118, 12, C.yellow), many(4, (i) => circle([230, 410, 230, 410][i], [142, 142, 260, 260][i], 9, C.steel)), text(320, 220, 'IP67', 56, C.ink),
    drop(74, 44, 0.95), drop(136, 112, 0.7), drop(50, 172, 0.7), many(14, (i) => circle(516 + (i % 5) * 26 + (i % 3) * 7, 70 + Math.floor(i / 5) * 42 + (i % 2) * 14, 7 + (i % 3) * 2, C.tape)),
    bubbles([[96, 352, 10], [122, 376, 6], [536, 356, 12], [566, 330, 7]]),
  ],
  // A groove cut open: the lid squeezes the ring, and the water stops there.
  'o-rings-and-static-seals': () => [
    backdrop(C.night), rect(0, 0, 208, 400, 0, C.blue), bubbles([[60, 90, 14], [120, 250, 10], [84, 320, 18], [150, 60, 8]]),
    rect(208, 44, 432, 130, 0, C.steel), rect(208, 188, 432, 170, 0, C.grey), rect(208, 174, 104, 14, 0, C.sky), rect(330, 186, 172, 90, 0, C.night2),
    path('M416 174C474 174 494 200 494 226S470 276 416 276S338 254 338 226S358 174 416 174Z', C.ink), path('M416 184C462 184 482 204 482 226S462 266 416 266S350 248 350 226S370 184 416 184Z', C.orange), oval(396, 208, 22, 9, C.peach),
    rect(312, 174, 48, 14, 0, C.sky), arrow(112, 181, 296, 181, C.white, 11, 24), arrow(416, 62, 416, 148, C.red, 17, 32), arrow(570, 62, 570, 148, C.red, 17, 32), many(12, (i) => line(`M${228 + i * 36} 358L${204 + i * 36} 388`, C.slate, 5)),
  ],
  // A gland around a cable, and a shaft that turns in its lip seal.
  'sealing-cables-and-shafts': () => [
    backdrop(C.sky), rays(400, 190, C.white, 0.14), bubbles([[60, 60, 12], [104, 36, 7], [70, 214, 9], [150, 366, 11]]), rect(300, 0, 64, 400, 0, C.ink), rect(364, 0, 276, 400, 0, C.pale),
    line('M0 130C90 86 150 122 224 122H640', C.ink, 32), line('M0 130C90 86 150 122 224 122H640', C.orange, 20), rect(214, 86, 40, 72, 9, C.slate), rect(254, 74, 50, 96, 7, C.ink), many(4, (i) => rect(260, 82 + i * 22, 38, 12, 3, C.slate)), rect(364, 78, 34, 88, 6, C.slate),
    rect(56, 262, 584, 48, 6, C.grey), rect(56, 270, 584, 10, 0, C.white), path('M300 238L336 260H364V238ZM300 334L336 312H364V334Z', C.yellow), circle(350, 246, 7, C.red), circle(350, 326, 7, C.red), rect(500, 224, 140, 124, 14, C.slate), many(3, (i) => rect(530 + i * 32, 238, 12, 96, 5, C.ink)),
    group('translate(74 286)', path('M0 0C-34 -50 -22 -92 4 -98C28 -78 22 -34 0 0C34 50 22 92 -4 98C-28 78 -22 34 0 0Z', C.violet), circle(0, 0, 15, C.ink)), line('M150 236A20 52 0 0 1 150 336', C.white, 8), tip(146, 342, 112, C.white, 14),
  ],
  // A clear tube, a hand pump and a gauge that must not move.
  'leak-testing': () => [
    backdrop(C.green), rays(250, 220, C.white, 0.14), floor(330, C.forest), shadow(250, 344, 190), rect(80, 196, 330, 128, 14, C.white, { opacity: 0.55 }), rect(80, 196, 330, 128, 14, 'none', { stroke: C.white, 'stroke-width': 6 }), rect(54, 180, 44, 160, 10, C.ink), rect(392, 180, 44, 160, 10, C.ink), rect(130, 268, 224, 14, 3, C.forest), chip(220, 250, 50, 24, { legs: 4, sides: 2, dot: false }), rect(290, 236, 44, 32, 4, C.yellow),
    line('M436 230C520 230 540 214 540 172', C.ink, 13), circle(540, 104, 78, C.ink), circle(540, 104, 66, C.white), many(9, (i) => group(`rotate(${-120 + i * 30} 540 104)`, rect(537, 46, 6, 15, 2, C.ink))), path('M540 104L500 62', 'none', { stroke: C.red, 'stroke-width': 9, 'stroke-linecap': 'round' }), circle(540, 104, 10, C.ink),
    bubbles([[72, 160, 12], [50, 132, 17], [82, 112, 9], [58, 90, 12]]), ring(76, 192, 30, C.red, 8),
  ],
  // Two metals, one screw and salt water: a battery that nobody wanted.
  corrosion: () => [
    backdrop(C.night), sea(150, C.blue), rect(70, 226, 330, 84, 6, C.steel), rect(250, 180, 330, 46, 6, C.grey),
    ...[[302, 226], [348, 232], [276, 246], [384, 250], [330, 262]].map(([x, y], i) => path(`M${x - 22} ${y}Q${x - 14} ${y - 20} ${x + 2} ${y - 14}Q${x + 26} ${y - 14} ${x + 22} ${y + 6}Q${x + 14} ${y + 24} ${x - 6} ${y + 16}Q${x - 26} ${y + 16} ${x - 22} ${y}Z`, i % 2 ? C.rust : C.orange)),
    screw(330, 170, 160, 1.15, C.yellow), line('M190 218C186 96 280 84 316 134', C.yellow, 8, { 'stroke-dasharray': '1 17' }), tip(320, 142, 62, C.yellow, 16), text(136, 284, '−', 60, C.ink), text(520, 222, '+', 52, C.ink), bolt(214, 72, 1.1, C.yellow),
    ...[[130, 350], [480, 330], [560, 290], [40, 200]].map(([x, y]) => rect(x, y, 15, 15, 3, C.white, { transform: `rotate(24 ${x} ${y})`, opacity: 0.85 })), bubbles([[520, 120, 8], [600, 200, 10], [40, 330, 9]]),
  ],
  // Heat leaves a chip through a metal path and the wall of a sealed box.
  'heat-in-a-closed-box': () => [
    backdrop(C.red), rays(320, 220, C.yellow, 0.16), rect(110, 126, 420, 234, 24, C.ink), rect(132, 148, 376, 190, 12, '#7a2328'), rect(110, 126, 420, 22, 10, C.steel), many(9, (i) => rect(150 + i * 40, 78, 16, 50, 4, C.steel)),
    rect(264, 148, 112, 76, 4, C.orange), many(4, (i) => rect(264 + i * 29, 148, 4, 76, 0, C.peach)), rect(170, 262, 300, 14, 3, C.forest), rect(264, 224, 112, 38, 6, C.night), text(320, 252, '80°', 26, C.white),
    ...[-1, 0, 1].map((k) => line(`M${320 + k * 96} 60q-16 -14 0 -28t0 -28`, C.white, 10)), arrow(320, 216, 320, 160, C.white, 11, 22),
    ...[[190, 214], [450, 214]].map(([x, y]) => line(`M${x} ${y}q-12 -12 0 -24t0 -24`, C.orange, 8)), rect(94, 226, 32, 44, 7, C.slate), line('M0 248H94', C.ink, 13),
  ],
};
