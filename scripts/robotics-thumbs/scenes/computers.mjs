/** Embedded systems, and programming and tools. */
import { backdrop, bolt, C, chip, circle, code, curve, fade, floor, group, line, many, oval, path, poly, range, rays, rect, ring, robot, screen, shadow, text, tip, topRobot } from '../parts.mjs';

const bug = (x, y, s = 1) =>
  group(`translate(${x} ${y}) scale(${s})`, line('M-30 -18L-54 -32M-34 4H-60M-30 24L-52 42M30 -18L54 -32M34 4H60M30 24L52 42M-12 -40L-24 -58M12 -40L24 -58', C.ink, 7), oval(0, 6, 36, 42, C.red), path('M-26 -22A32 26 0 0 1 26 -22Z', C.ink), line('M0 -20V46', C.ink, 6), circle(-16, 4, 7, C.ink), circle(16, 4, 7, C.ink), circle(-14, 28, 6, C.ink), circle(14, 28, 6, C.ink), circle(-10, -30, 4, C.white), circle(10, -30, 4, C.white));

export default {
  // Everyday machines with the little computer inside glowing.
  'intro-to-embedded': () => {
    const core = (x, y, s = 1) => circle(x, y, 44 * s, C.yellow, { opacity: 0.25 }) + group(`translate(${x} ${y}) scale(${0.62 * s})`, chip(0, 0, 62, 62, { legs: 3, fill: C.yellow, leg: C.white, dot: false }), rect(-16, -16, 32, 32, 4, C.amber));
    return [
      backdrop(C.night), floor(330, C.night2),
      rect(40, 106, 178, 232, 16, C.steel), rect(40, 106, 178, 48, 16, C.white), circle(129, 246, 66, C.slate), circle(129, 246, 52, C.deep), path('M80 258Q105 238 129 256T178 252A52 52 0 0 1 80 258Z', C.sky), circle(64, 130, 9, C.orange), rect(84, 124, 36, 12, 5, C.grey), core(186, 130, 0.62),
      line('M284 112L386 156M488 112L386 156', C.steel, 12), oval(284, 100, 62, 9, C.sky, { opacity: 0.8 }), oval(488, 100, 62, 9, C.sky, { opacity: 0.8 }), rect(276, 98, 16, 24, 4, C.ink), rect(480, 98, 16, 24, 4, C.ink), rect(326, 122, 120, 72, 30, C.orange), line('M346 194L330 226M426 194L442 226M318 226H346M426 226H454', C.steel, 7), core(386, 156, 0.85),
      shadow(420, 344, 50), group('translate(420 300) rotate(-12)', rect(-34, -42, 68, 92, 28, C.red), rect(-14, -34, 28, 20, 5, C.white), core(0, 18, 0.62)),
      rect(520, 214, 88, 124, 12, C.slate), rect(530, 226, 68, 50, 6, C.green), text(564, 262, '24°', 28, C.ink), core(564, 306, 0.55),
    ];
  },
  // The pins of one chip, each doing its own job: light, time, pulses, a measurement, an interrupt.
  'peripherals': () => [
    backdrop(C.mint),
    line('M244 160H150M244 246H150M396 160H490M396 246H490M320 276V322', C.forest, 9),
    chip(320, 200, 152, 152, { legs: 6 }), rect(276, 156, 88, 88, 10, C.night2), circle(302, 192, 9, C.sky), circle(338, 192, 9, C.sky), line('M302 218Q320 232 338 218', C.sky, 6),
    circle(98, 104, 62, C.yellow, { opacity: 0.4 }), path('M70 128V94C70 56 126 56 126 94V128Z', C.red), rect(62, 124, 72, 14, 5, '#b8343a'), line('M84 138V160M112 138V160M112 160H150', C.forest, 7), line('M84 90Q84 76 96 74', C.white, 6),
    circle(98, 280, 54, C.white, { stroke: C.ink, 'stroke-width': 8 }), line('M98 280V248M98 280L122 294', C.ink, 8), line('M98 236V230M98 330V324M54 280H48M148 280H142', C.ink, 6), line('M150 246H146', C.forest, 9),
    rect(484, 82, 132, 100, 14, C.ink), line('M498 160H508V104H516V160H532V104H550V160H562V104H590V160H602', C.orange, 7),
    rect(484, 222, 132, 100, 14, C.ink), line(curve(498, 602, (x) => 272 - 28 * Math.sin((x - 498) / 16.5)), C.sky, 6), many(7, (i) => circle(498 + i * 17.3, 272 - 28 * Math.sin((i * 17.3) / 16.5), 7, C.white)),
    circle(320, 350, 34, C.yellow, { stroke: C.ink, 'stroke-width': 6 }), bolt(320, 350, 0.6, C.ink),
  ],
  // A board on the desk makes a servo wave.
  'arduino': () => [
    backdrop(C.sky), floor(300, C.blue), shadow(220, 354, 200),
    group('rotate(-4 210 210)', path('M44 92Q44 80 56 80H350L376 104V200L390 214V318Q390 330 378 330H56Q44 330 44 318Z', '#0b7f8c'), rect(18, 116, 74, 66, 6, C.steel), rect(18, 116, 16, 66, 4, C.grey), rect(24, 262, 82, 46, 6, C.ink), rect(148, 90, 196, 20, 3, C.ink), many(12, (i) => rect(154 + i * 16, 96, 8, 8, 1, C.grey)), rect(188, 300, 176, 20, 3, C.ink), many(11, (i) => rect(194 + i * 16, 306, 8, 8, 1, C.grey)), rect(164, 218, 184, 46, 5, C.ink), many(13, (i) => rect(170 + i * 13.5, 210, 7, 9, 0, C.steel) + rect(170 + i * 13.5, 263, 7, 9, 0, C.steel)), circle(170, 241, 5, C.grey), circle(142, 146, 13, C.steel), circle(300, 150, 22, C.green, { opacity: 0.35 }), rect(290, 144, 20, 12, 2, C.green), rect(206, 144, 30, 30, 4, C.ink)),
    line('M330 88C360 10 420 30 430 120S450 250 480 250', C.orange, 9), line('M300 90C330 -20 440 -10 444 110S460 268 480 268', C.red, 9),
    rect(472, 222, 132, 104, 10, C.ink), rect(456, 246, 164, 16, 4, C.night2), circle(538, 214, 26, C.steel),
    fade(0.35, group('rotate(-52 538 210)', rect(526, 98, 24, 120, 12, C.white))), fade(0.6, group('rotate(-20 538 210)', rect(526, 98, 24, 120, 12, C.white))), group('rotate(16 538 210)', rect(526, 92, 24, 126, 12, C.white), circle(538, 106, 5, C.grey), circle(538, 128, 5, C.grey)), circle(538, 210, 9, C.ink),
    line('M440 124A130 130 0 0 1 560 78', C.yellow, 8), tip(566, 78, 8, C.yellow, 13),
  ],
  // The chip opened up: a clock drives rows of register bits, switched one by one.
  'stm32': () => [
    backdrop(C.deep), many(7, (i) => line(`M0 ${42 + i * 53}H72M568 ${42 + i * 53}H640`, C.sky, 7, { opacity: 0.4 })),
    many(9, (i) => rect(60, 40 + i * 37, 520, 14, 2, C.steel)), rect(84, 24, 472, 352, 22, C.ink), circle(112, 52, 8, C.slate),
    circle(188, 132, 60, C.night2), ring(188, 132, 52, C.sky, 8), line('M188 132V98M188 132L212 146', C.white, 8), line('M262 132H292V106H322V158H352V106H382V158H412V106H442V158H472V132H520', C.yellow, 9),
    ...[0b10110010, 0b01101101].map((bits, r) => range(8, (i) => {
      const on = (bits >> (7 - i)) & 1;
      const x = 124 + i * 50;
      const y = 226 + r * 68;
      return rect(x, y, 42, 54, 8, on ? C.orange : C.slate) + rect(x + 13, y + (on ? 9 : 27), 16, 18, 4, on ? C.white : C.steel);
    }).join('')),
    path('M488 300V354L502 342L512 364L524 358L514 337L532 335Z', C.white, { stroke: C.ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }),
  ],
  // Four ways to wire two chips, from two crossed wires to one shared pair.
  'communication-protocols': () => [
    backdrop(C.ink),
    ...[[C.sky, 62], [C.yellow, 154], [C.green, 246], [C.orange, 338]].map(([color, y], k) => {
      const node = (x) => chip(x, y, 62, 46, { legs: 3, sides: 2, fill: color, leg: C.steel, dot: false });
      const wires = [
        line(`M122 ${y - 14}C240 ${y - 14} 400 ${y + 14} 518 ${y + 14}M122 ${y + 14}C240 ${y + 14} 400 ${y - 14} 518 ${y - 14}`, color, 7) + tip(230, y - 9, 8, C.white, 9) + tip(410, y - 9, 172, C.white, 9),
        line(`M122 ${y - 13}H518M122 ${y + 13}H518`, color, 7) + many(3, (i) => line(`M${220 + i * 100} ${y - 13}V${y - 30}`, color, 6) + circle(220 + i * 100, y - 34, 10, C.white)),
        many(4, (i) => line(`M122 ${y - 21 + i * 14}H518`, color, 5) + many(3, (j) => rect(180 + i * 26 + j * 100, y - 26 + i * 14, 24, 10, 4, C.white))),
        line(curve(122, 518, (x) => y + 15 * Math.sin((x - 122) / 25.2)), color, 8) + line(curve(122, 518, (x) => y - 15 * Math.sin((x - 122) / 25.2)), C.peach, 8),
      ][k];
      return wires + node(76) + node(564);
    }),
  ],

  // The robot drives a loop that lives between two braces.
  'programming-basics': () => [
    backdrop(C.violet),
    line('M118 46C62 46 92 176 44 200C92 224 62 354 118 354', C.yellow, 24), line('M522 46C578 46 548 176 596 200C548 224 578 354 522 354', C.yellow, 24),
    rect(158, 88, 324, 224, 112, 'none', { stroke: C.ink, 'stroke-width': 52 }), rect(158, 88, 324, 224, 112, 'none', { stroke: C.white, 'stroke-width': 5, 'stroke-dasharray': '18 16' }),
    tip(330, 312, 180, C.yellow, 18), topRobot(330, 88, 0.92, 0),
    poly([[320, 146], [382, 200], [320, 254], [258, 200]], C.orange), text(320, 214, 'if', 42, C.white),
    line('M382 200H452', C.green, 9), tip(446, 200, 0, C.green, 13), line('M258 200H188', C.red, 9), tip(194, 200, 180, C.red, 13),
  ],
  // Memory as a row of numbered boxes, and a pointer that holds the number of one of them.
  'advanced-c': () => [
    backdrop(C.pale),
    many(6, (i) => rect(26 + i * 100, 216, 88, 100, 10, i === 4 ? C.orange : C.white, { stroke: C.ink, 'stroke-width': 6 }) + code(70 + i * 100, 352, `0x${(16 + i * 4).toString(16)}`, 24, C.slate)),
    text(70, 282, '7', 44, C.grey), text(170, 282, '0', 44, C.grey), text(270, 282, '3', 44, C.grey), text(370, 282, '1', 44, C.grey), text(570, 282, '9', 44, C.grey),
    text(470, 284, '42', 50, C.white),
    rect(76, 42, 196, 96, 16, C.ink), code(174, 106, '0x20', 46, C.yellow), circle(272, 90, 13, C.yellow), line('M272 90H400Q470 90 470 150V176', C.yellow, 15), line('M272 90H400Q470 90 470 150V176', C.ink, 5), tip(470, 182, 90, C.ink, 22),
    code(46, 112, '*', 74, C.orange),
  ],
  // A snake that is also the line of a plot.
  'python': () => [
    backdrop(C.green), fade(0.35, many(9, (i) => rect(96 + i * 62, 40, 3, 290, 0, C.white)), many(5, (i) => rect(74, 58 + i * 58, 540, 3, 0, C.white))),
    line('M74 30V332H620', C.ink, 10),
    line('M96 300C150 300 140 120 210 120S270 270 340 270S390 90 470 100', C.ink, 58), line('M96 300C150 300 140 120 210 120S270 270 340 270S390 90 470 100', C.yellow, 44), line('M96 300C150 300 140 120 210 120S270 270 340 270S390 90 470 100', C.deep, 16, { 'stroke-dasharray': '2 38' }),
    oval(500, 104, 66, 46, C.ink), oval(500, 104, 58, 38, C.yellow), circle(512, 86, 15, C.white), circle(516, 86, 8, C.ink), line('M556 116C580 116 582 122 594 114M580 118L594 128', C.red, 6), line('M516 124Q534 130 546 120', C.ink, 5),
    many(5, (i) => circle([140, 210, 290, 340, 410][i], [222, 120, 236, 270, 186][i], 10, C.white, { stroke: C.ink, 'stroke-width': 5 })),
    group('translate(152 366)', many(4, (i) => rect(i * 96, -14, 64 - (i % 2) * 18, 14, 7, C.forest))),
  ],
  // One blueprint, three different robots made from it.
  'object-oriented-programming': () => [
    backdrop(C.lilac), floor(338, '#c3baf5'),
    rect(28, 42, 218, 304, 14, C.deep), fade(0.25, many(5, (i) => rect(28, 86 + i * 48, 218, 2, 0, C.white)), many(4, (i) => rect(70 + i * 44, 42, 2, 304, 0, C.white))), robot(137, 324, 0.84, { ghost: C.white }),
    line('M258 160C300 110 320 100 352 100', C.violet, 8), tip(354, 100, 0, C.violet, 13), line('M258 270H290', C.violet, 8), tip(292, 270, 0, C.violet, 13),
    robot(436, 188, 0.56, { color: 'blue', look: [-0.6, 0.3], lamp: C.yellow }), robot(556, 356, 0.62, { color: 'green', look: [-0.8, -0.3], lamp: C.red }), robot(378, 366, 0.66, { color: 'orange', look: [-0.8, -0.2] }),
  ],
  // Execution stopped at a red dot, with the bug under the glass.
  'debugging': () => [
    backdrop(C.night), screen(36, 30, 568, 340, C.ink),
    ...range(8, (i) => {
      const y = 88 + i * 34;
      return (i === 4 ? rect(36, y - 13, 568, 34, 0, C.yellow, { opacity: 0.3 }) : '') + rect(100 + [0, 28, 28, 56, 56, 56, 28, 0][i], y, [150, 210, 130, 190, 250, 120, 170, 60][i], 10, 5, [C.sky, C.steel, C.green, C.steel, C.white, C.peach, C.steel, C.sky][i]);
    }),
    circle(66, 229, 13, C.red), path('M84 220V238L98 229Z', C.yellow),
    line('M494 296L566 366', C.ink, 38), line('M494 296L566 366', C.orange, 24), circle(424, 224, 104, C.ink), circle(424, 224, 90, C.pale), rect(336, 218, 176, 16, 0, C.yellow), bug(424, 224, 1.08), line('M362 180A76 76 0 0 1 398 152', C.white, 10),
  ],
  // Branches as lines on a map: one leaves, does its work, and comes back.
  'git-and-github': () => [
    backdrop(C.pale),
    line('M0 200H640', C.ink, 18), line('M110 200C170 200 160 92 230 92H372C440 92 430 200 494 200', C.orange, 18), line('M210 200C260 200 260 312 326 312H470', C.violet, 18),
    ...[[54, 200], [110, 200], [210, 200], [494, 200], [580, 200]].map(([x, y]) => circle(x, y, 20, C.white, { stroke: C.ink, 'stroke-width': 9 })),
    ...[[240, 92], [360, 92]].map(([x, y]) => circle(x, y, 20, C.white, { stroke: C.orange, 'stroke-width': 9 })), circle(340, 312, 20, C.white, { stroke: C.violet, 'stroke-width': 9 }),
    circle(494, 200, 34, C.green, { stroke: C.ink, 'stroke-width': 8 }), line('M479 201L490 212L510 189', C.white, 8), topRobot(300, 92, 0.72),
    group('translate(478 312)', circle(0, 0, 32, C.violet), line('M14 12A19 19 0 1 0 -17 6', C.white, 7), tip(-17, 4, 118, C.white, 9)),
  ],
  // The same container on the laptop and on the robot.
  'docker': () => [
    backdrop(C.blue), rays(320, 130, C.white, 0.08), floor(326, C.deep),
    ...[0, 1].map((k) => {
      const x = k ? 424 : 80;
      const y = k ? 82 : 128;
      return (k ? robot(500, 362, 0.62, { look: [-0.6, -0.9] }) : path('M58 330L88 214H272L302 330Z', C.steel) + rect(40, 326, 280, 18, 8, C.grey) + rect(92, 232, 176, 80, 4, C.ink)) + (k ? '' : line('M118 256L138 272L118 288M150 290H184', C.green, 7)) +
        rect(x, y - (k ? 0 : 34), 152, 96, 6, C.yellow, { stroke: C.ink, 'stroke-width': 6 }) + many(6, (i) => rect(x + 16 + i * 22, y + 12 - (k ? 0 : 34), 9, 72, 3, C.amber)) + rect(x - 5, y - 5 - (k ? 0 : 34), 16, 16, 2, C.ink) + rect(x + 141, y - 5 - (k ? 0 : 34), 16, 16, 2, C.ink) + rect(x - 5, y + 85 - (k ? 0 : 34), 16, 16, 2, C.ink) + rect(x + 141, y + 85 - (k ? 0 : 34), 16, 16, 2, C.ink);
    }),
    line('M250 78C296 22 356 22 398 66', C.white, 10, { 'stroke-dasharray': '1 20' }), tip(404, 74, 50, C.white, 17), text(328, 116, '=', 78, C.white),
  ],
};
