/** Start here: how a robot works. */
import { arrow, backdrop, bolt, bubble, C, circle, crate, dots, fade, floor, group, H, line, many, oval, path, poly, rays, rect, ring, robot, shadow, text, tip, topRobot, W, wheel } from '../parts.mjs';

export default {
  // Shown for a topic that has no picture of its own yet.
  '_default': () => [backdrop(C.blue), rays(320, 190, C.white, 0.12), floor(322, C.deep), robot(320, 366, 1.05, { look: [0.2, -0.6] })],
  // Sense (blue), think (yellow), act (orange), in one moment.
  'what-is-a-robot': () => [
    backdrop(C.blue), rays(190, 200, C.white, 0.1), floor(318, C.deep),
    poly([[232, 196], [470, 210], [470, 330], [232, 214]], C.sky, { opacity: 0.55 }),
    rect(548, 262, 66, 84, 10, 'none', { stroke: C.white, 'stroke-width': 5, 'stroke-dasharray': '10 9' }), bolt(581, 304, 0.8, C.yellow),
    shadow(452, 350, 62), crate(452, 350, 96),
    dots('M262 352C330 352 345 236 400 222C480 200 520 230 536 290', C.peach, 10, 21),
    robot(170, 362, 0.92, { look: [0.9, 0.25] }),
    bubble(292, 34, 150, 92, C.yellow), circle(278, 122, 11, C.yellow), circle(258, 142, 7, C.yellow),
    crate(345, 108, 34), line('M314 104C314 52 376 44 392 84', C.ink, 7), tip(395, 92, 72, C.ink, 11),
  ],
  // The shell lifted off: battery, board, motors and wheels, joined by one lit path.
  'anatomy-of-a-robot': () => [
    backdrop(C.night), rays(320, 210, C.sky, 0.06), floor(350, C.night2),
    group('translate(320 214) scale(.78)',
      rect(-5, -258, 10, 34, 0, C.grey), circle(0, -262, 15, C.green),
      path('M-122 -120C-122 -188 -76 -224 0 -224S122 -188 122 -120Z', C.orange), group('translate(-58 -184) rotate(-30)', oval(0, 0, 28, 12, C.peach)),
      circle(50, -152, 44, C.ink), ring(50, -152, 38, C.peach, 6), circle(50, -152, 25, C.sky), circle(54, -152, 12, C.ink), circle(47, -160, 6, C.white)),
    line('M230 128V158M410 128V158M230 214V240M410 214V240M250 296V312M390 296V312', C.slate, 4, { 'stroke-dasharray': '2 9' }),
    rect(214, 164, 212, 48, 8, C.forest), rect(214, 204, 212, 8, 3, '#0f4d35'), rect(292, 172, 56, 30, 4, C.ink), many(5, (i) => rect(228 + i * 11, 180, 6, 14, 1, C.yellow)), circle(382, 187, 8, C.steel), circle(406, 187, 8, C.steel),
    rect(232, 246, 176, 48, 10, C.yellow), rect(232, 246, 34, 48, 10, C.ink), rect(408, 260, 10, 20, 3, C.ink), bolt(336, 270, 0.55, C.ink),
    rect(196, 318, 72, 34, 8, C.steel), rect(372, 318, 72, 34, 8, C.steel), rect(262, 329, 116, 12, 4, C.grey), wheel(182, 336, 0.94), wheel(458, 336, 0.94),
    line('M320 246V187M320 187H440Q470 187 470 217V290', C.sky, 6), tip(470, 284, 90, C.sky, 11), circle(320, 187, 9, C.sky),
    line('M320 187H200Q170 187 170 217V290', C.sky, 6), tip(170, 284, 90, C.sky, 11),
  ],
  // A knot on one side, a flowchart on the other.
  'breaking-down-a-problem': () => [
    backdrop(C.yellow), path(`M0 0H262L214 ${H}H0Z`, C.ink),
    line('M20 208C70 60 190 90 176 190S60 330 64 206S210 130 206 250S86 320 104 170S150 60 120 230S30 260 80 130S230 190 150 290S40 210 150 150S190 260 238 204', C.red, 9),
    line('M238 204H300', C.red, 9),
    line('M384 92V138M384 238V280M446 188H520V280', C.ink, 7), tip(384, 134, 90, C.ink, 11), tip(384, 282, 90, C.ink, 11), tip(520, 282, 90, C.ink, 11),
    line('M300 204C322 204 296 62 322 62', C.red, 9),
    rect(318, 34, 132, 58, 29, C.green), path('M374 48L396 63L374 78Z', C.white),
    poly([[384, 138], [450, 188], [384, 238], [318, 188]], C.white, { stroke: C.ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }), text(384, 205, '?', 48, C.ink),
    rect(318, 294, 132, 62, 10, C.sky), line('M352 325H410', C.ink, 8), tip(410, 325, 0, C.ink, 12),
    rect(464, 294, 132, 62, 10, C.orange), line('M506 340V322Q506 312 520 312H540', C.ink, 8), tip(544, 312, 0, C.ink, 12),
    circle(520, 188, 21, C.green, { stroke: C.ink, 'stroke-width': 6 }), line('M511 189L518 196L530 181', C.ink, 5),
  ],
  // A model kit: the parts still on their frame, with the finished robot as a dashed outline.
  'from-requirements-to-parts': () => [
    backdrop(C.deep), fade(0.16, many(16, (i) => rect(i * 42, 0, 2, H, 0, C.white)), many(10, (i) => rect(0, i * 42, W, 2, 0, C.white))),
    rect(36, 34, 180, 332, 12, C.white), rect(88, 22, 76, 26, 8, C.ink),
    many(4, (i) => rect(60, 78 + i * 70, 34, 34, 8, i < 3 ? C.green : C.steel) + (i < 3 ? line(`M68 ${95 + i * 70}L75 ${103 + i * 70}L87 ${87 + i * 70}`, C.white, 6) : '') + rect(110, 82 + i * 70, 82 - (i % 2) * 18, 9, 4, C.ink) + rect(110, 99 + i * 70, 58 + (i % 2) * 16, 8, 4, C.grey)),
    arrow(230, 200, 272, 200, C.yellow, 10, 18),
    rect(290, 44, 314, 312, 18, 'none', { stroke: C.steel, 'stroke-width': 13 }), line('M396 44V356M396 200H604M498 44V200', C.steel, 9),
    circle(343, 112, 36, C.ink), circle(343, 112, 24, C.steel), circle(343, 112, 7, C.ink), circle(343, 276, 36, C.ink), circle(343, 276, 24, C.steel), circle(343, 276, 7, C.ink),
    rect(414, 100, 66, 46, 7, C.yellow), bolt(447, 123, 0.5, C.ink), line('M447 50V98M343 50V74M343 314V350', C.steel, 7),
    circle(551, 122, 36, C.ink), ring(551, 122, 30, C.peach, 6), circle(551, 122, 17, C.sky), circle(554, 122, 8, C.ink), line('M551 50V84M500 336V350M500 206V218', C.steel, 7),
    path('M424 312V280C424 236 456 218 500 218S576 236 576 280V312Q576 336 500 336T424 312Z', C.orange), group('translate(466 246) rotate(-30)', oval(0, 0, 18, 8, C.peach)),
  ],
  // The robot on a metre grid, its arrow to the ball, a bell curve of where the ball can be, and one small matrix.
  'the-maths-you-really-need': () => [
    backdrop(C.violet), fade(0.2, many(10, (i) => rect(39 + i * 70, 0, 3, H, 0, C.white)), many(6, (i) => rect(0, 29 + i * 70, W, 3, 0, C.white))),
    path(`M344 178C408 178 418 40 470 40S532 178 596 178Z`, C.yellow, { opacity: 0.92 }), line('M344 178H596', C.white, 6), line('M470 60V178', C.ink, 5, { 'stroke-dasharray': '2 12' }),
    arrow(206, 302, 446, 178, C.orange, 17, 34),
    line('M200 310H470V196', C.white, 6, { 'stroke-dasharray': '2 14' }),
    circle(470, 160, 30, C.red), line('M448 142Q466 160 448 178M492 142Q474 160 492 178', C.white, 6),
    topRobot(186, 312, 1.4, -27),
    rect(40, 38, 214, 128, 20, C.white), line('M74 58H62V146H74M220 58H232V146H220', C.ink, 8), text(112, 95, '0', 44, C.rust), text(112, 141, '1', 44, C.rust), text(182, 95, '\u22121', 44, C.blue), text(182, 141, '0', 44, C.blue),
    text(356, 356, '4', 42, C.white), text(506, 264, '2', 42, C.white),
    ],
  // The first power-on: wheels in the air on a crate, a hand's reach from the big red stop.
  'working-safely': () => [
    backdrop(C.green), rays(230, 190, C.white, 0.12), floor(322, C.forest),
    shadow(222, 364, 108), crate(222, 362, 116),
    // It hangs in the air, so the shadow under its wheels goes.
    robot(222, 294, 0.8, { look: [0.8, 0.2], lamp: C.yellow }).replace(/<ellipse[^>]*opacity="0.2"\/>/, ''),
    ring(170, 262, 50, C.white, 6, { 'stroke-dasharray': '46 33', 'stroke-linecap': 'round' }),
    oval(478, 360, 128, 16, C.ink, { opacity: 0.2 }), rect(364, 268, 228, 92, 18, C.yellow), many(5, (i) => poly([[384 + i * 38, 360], [402 + i * 38, 360], [420 + i * 38, 332], [402 + i * 38, 332]], C.ink)), rect(428, 238, 100, 34, 6, C.ink),
    path('M392 240V206Q392 154 478 154T564 206V240Q564 254 478 254T392 240Z', '#b8333a'), oval(478, 190, 86, 38, C.red), group('translate(446 178) rotate(-14)', oval(0, 0, 28, 9, C.white, { opacity: 0.45 })),
    bolt(478, 82, 1.1, C.yellow), line('M436 122L520 42', C.white, 11),
  ],
};
