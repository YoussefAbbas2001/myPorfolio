/** Mechanical design: shaping the robot, and the parts you choose for it. */
import { arrow, backdrop, bubble, C, circle, clip, code, crate, dots, fade, floor, gear, group, line, many, oval, path, poly, rays, rect, ring, robot, screen, screw, shadow, spark, text, tip } from '../parts.mjs';

/** A bar with a pin at each end. */
const bar = (x1, y1, x2, y2, fill, w = 26) => line(`M${x1} ${y1}L${x2} ${y2}`, C.ink, w + 8) + line(`M${x1} ${y1}L${x2} ${y2}`, fill, w);
const pin = (x, y, r = 11) => circle(x, y, r, C.ink) + circle(x, y, r * 0.5, C.steel);

export default {
  // A load travels from the gripper, down the arm and through the wheels into the floor.
  'forces-and-loads': () => [
    backdrop(C.blue), rays(250, 190, C.white, 0.1), floor(330, C.deep), shadow(220, 350, 150),
    line('M160 236V150L330 92L440 128', C.ink, 34), line('M160 236V150L330 92L440 128', C.orange, 22), pin(160, 150, 17), pin(330, 92, 17), pin(440, 128, 15),
    line('M440 128V160', C.ink, 9), line('M412 184V160H468V184', C.ink, 10), crate(440, 246, 70),
    rect(76, 232, 260, 66, 16, C.ink), rect(92, 246, 100, 16, 8, C.slate), many(2, (i) => circle(126 + i * 160, 314, 34, C.ink) + circle(126 + i * 160, 314, 17, C.steel)),
    arrow(440, 252, 440, 322, C.yellow, 13, 26), dots('M424 112L332 70L142 134V226', C.yellow, 9, 20),
    arrow(126, 394, 126, 352, C.green, 10, 18), arrow(286, 394, 286, 352, C.green, 10, 18),
    circle(560, 104, 50, C.white), text(560, 118, '× 2', 38, C.ink),
  ],
  // Four bars and four pins. A pencil on the coupler draws the path of a foot.
  'joints-and-linkages': () => [
    backdrop(C.yellow), rays(300, 230, C.white, 0.18), floor(338, C.amber),
    dots('M396 98C466 34 566 74 566 128C566 176 440 176 398 152C372 136 372 118 396 98', C.rust, 8, 19),
    path('M120 338L150 276H190L220 338ZM400 338L430 276H470L500 338Z', C.ink),
    path('M136 214L344 190L396 98Z', C.ink, { stroke: C.ink, 'stroke-width': 30, 'stroke-linejoin': 'round' }), path('M136 214L344 190L396 98Z', C.orange, { stroke: C.orange, 'stroke-width': 18, 'stroke-linejoin': 'round' }), path('M232 188L322 176L346 134Z', C.yellow),
    bar(170, 288, 136, 214, C.sky), bar(450, 288, 344, 190, C.green), pin(170, 288, 16), pin(450, 288, 16), pin(136, 214, 14), pin(344, 190, 14), circle(396, 98, 13, C.white), circle(396, 98, 6, C.rust),
    line('M88 262A84 84 0 0 1 110 226', C.ink, 9), tip(116, 220, -42, C.ink, 14),
  ],
  // A bracket on the screen, half lines and half solid, with its dimensions.
  'cad-for-robots': () => [
    backdrop(C.violet), shadow(320, 380, 240, 12), screen(56, 30, 528, 336, C.night, C.slate),
    clip('grid', rect(56, 62, 528, 304, 0, C.white), fade(0.35, many(14, (i) => line(`M${56 + i * 42} 62V366`, C.deep, 2)), many(8, (i) => line(`M56 ${80 + i * 42}H584`, C.deep, 2)))),
    path('M190 292V136L236 112V246H420L374 292Z', C.orange), path('M236 112L262 124V222H446L420 246H236Z', C.peach), path('M374 292L420 246L446 222V248L400 296H190V292Z', C.rust),
    oval(213, 172, 9, 15, C.night), oval(330, 270, 24, 9, C.night), oval(382, 262, 14, 6, C.night),
    line('M150 136V292M138 136H162M138 292H162', C.sky, 5), line('M190 326H400M190 314V338M400 314V338', C.sky, 5), bubble(118, 196, 64, 36, C.sky), text(150, 223, '80', 26, C.ink), bubble(262, 308, 72, 36, C.sky), text(298, 335, '120', 26, C.ink),
    path('M470 176L470 240L486 226L498 254L511 248L499 221L520 219Z', C.white, { stroke: C.ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }),
  ],
  // A bracket coloured by stress: blue where it is calm, red in the corner that will crack.
  'will-it-break': () => [
    backdrop(C.night), rays(214, 200, C.red, 0.12), rect(0, 0, 124, 400, 0, C.slate), many(9, (i) => line(`M0 ${20 + i * 48}L124 ${-40 + i * 48}`, C.grey, 4, { opacity: 0.45 })),
    '<linearGradient id="st"><stop stop-color="#e5484d"/><stop offset=".28" stop-color="#ff6b1a"/><stop offset=".5" stop-color="#ffc94d"/><stop offset=".72" stop-color="#48c78e"/><stop offset="1" stop-color="#2f7dd1"/></linearGradient>',
    path('M124 74H166V156Q170 170 190 172L546 196V244L190 236Q170 238 166 252V326H124Z', 'url(#st)'), many(2, (i) => circle(145, 104 + i * 194, 10, C.ink)),
    line('M168 154L188 184L180 196L198 214', C.white, 7), spark(178, 160, 54, C.yellow, 6, 7, 0.7),
    arrow(516, 78, 516, 184, C.white, 15, 28), rect(230, 316, 330, 24, 12, 'url(#st)', { transform: 'rotate(180 395 328)' }), text(246, 372, 'calm', 26, C.sky), text(532, 372, 'cracks', 26, C.red),
  ],
  // The robot pushes up a ramp. Its motor needs a torque: which of three fits?
  'sizing-a-motor': () => [
    backdrop(C.green), rays(210, 180, C.white, 0.14), poly([[0, 372], [420, 214], [420, 400], [0, 400]], C.forest), group('translate(236 292) rotate(-20.6)', robot(0, 0, 0.68, { look: [0.9, -0.2] })), arrow(330, 118, 404, 90, C.white, 13, 26),
    rect(420, 0, 220, 400, 0, C.night), many(3, (i) => {
      const [y, s, fill] = [[70, 0.62, C.steel], [186, 0.9, C.yellow], [326, 1.18, C.steel]][i];
      return group(`translate(530 ${y}) scale(${s})`, rect(-62, -38, 92, 76, 14, fill), rect(-62, -38, 24, 76, 10, C.slate), rect(30, -24, 14, 48, 4, C.grey), rect(44, -7, 40, 14, 3, C.white), many(3, (k) => rect(-24 + k * 16, -28, 6, 56, 3, C.ink, { opacity: 0.25 })));
    }),
    circle(614, 146, 20, C.green), line('M604 146L611 154L624 138', C.white, 6),
  ],
  // A small gear turns a large one, and the slow one lifts the crate.
  'gears-belts-and-torque': () => [
    backdrop(C.orange), rays(300, 180, C.white, 0.14), floor(352, C.rust),
    line('M492 178V262', C.ink, 7), rect(360, 158, 142, 26, 8, C.ink), line('M462 158A110 110 0 0 1 492 190', C.ink, 7), crate(492, 340, 80),
    gear(362, 172, 128, 24, C.steel, { turn: 7.5 }), gear(164, 172, 70, 13, C.yellow, { turn: 0 }),
    line('M86 116A96 96 0 0 1 164 76', C.white, 10), line('M106 92A96 96 0 0 1 150 76', C.white, 10), tip(176, 77, 8, C.white, 18), line('M238 284A166 166 0 0 0 284 319', C.white, 13), tip(294, 324, 25, C.white, 22),
  ],
  // A bearing cut open: two rings and the balls between them, on a shaft.
  'bearings-and-shafts': () => [
    backdrop(C.sky), rays(300, 200, C.white, 0.18), rect(0, 172, 640, 56, 0, C.slate), rect(0, 180, 640, 14, 0, C.grey),
    circle(300, 200, 164, C.ink), circle(300, 200, 156, C.steel), circle(300, 200, 122, C.night2),
    many(10, (i) => circle(300 + 99 * Math.cos((i * Math.PI) / 5 + 0.3), 200 + 99 * Math.sin((i * Math.PI) / 5 + 0.3), 25, C.white) + circle(293 + 99 * Math.cos((i * Math.PI) / 5 + 0.3), 193 + 99 * Math.sin((i * Math.PI) / 5 + 0.3), 7, C.pale)),
    circle(300, 200, 77, C.steel), circle(300, 200, 48, C.ink), circle(300, 200, 42, C.orange), circle(300, 200, 12, C.rust), rect(292, 152, 16, 18, 3, C.ink),
    line('M96 128A216 216 0 0 1 164 46', C.white, 12), tip(172, 40, -36, C.white, 20), circle(566, 200, 62, C.ink), circle(566, 200, 34, C.yellow), circle(566, 200, 14, C.ink),
  ],
  // A brass insert goes into printed plastic, and a screw follows it.
  'screws-and-joints': () => [
    backdrop(C.violet), rays(320, 150, C.white, 0.1),
    rect(60, 252, 520, 120, 14, C.orange), many(5, (i) => line(`M74 ${272 + i * 20}H566`, C.rust, 3, { opacity: 0.6 })), rect(96, 200, 448, 48, 10, C.steel),
    rect(287, 200, 66, 48, 0, C.night2), rect(284, 252, 72, 90, 6, C.ink), rect(284, 258, 24, 78, 4, C.yellow), rect(332, 258, 24, 78, 4, C.yellow), many(6, (i) => line(`M286 ${264 + i * 13}L306 ${270 + i * 13}M334 ${270 + i * 13}L354 ${264 + i * 13}`, C.amber, 4)),
    screw(320, 92, 128, 1.25, C.white), arrow(414, 74, 414, 158, C.yellow, 11, 22), line('M242 66A84 26 0 0 0 392 62', C.white, 8), tip(398, 56, -48, C.white, 14),
    group('translate(154 200)', rect(-34, -26, 68, 28, 6, C.slate)), group('translate(486 200)', rect(-34, -26, 68, 28, 6, C.slate)),
  ],
  // Three hands for one egg: fingers, a suction cup, and a soft hand.
  grippers: () => [
    backdrop(C.lilac), rays(320, 230, C.white, 0.3), floor(344, C.violet),
    line('M106 0V92', C.ink, 26), rect(56, 86, 100, 38, 10, C.orange), path('M62 124H88V188L104 210V244H84V218L62 196Z', C.ink), path('M150 124H124V188L108 210V244H128V218L150 196Z', C.ink),
    line('M320 0V96', C.ink, 26), rect(296, 92, 48, 44, 8, C.sky), path('M300 136H340L352 162H288ZM292 162H348L368 198H272Z', C.ink), line('M344 112C392 108 396 50 372 0', C.sky, 9),
    line('M534 0V80', C.ink, 26), rect(490, 72, 88, 34, 14, C.green), many(3, (i) => line(['M504 106C462 140 456 192 486 236', 'M534 106V176', 'M564 106C606 140 612 192 582 236'][i], C.forest, 24) + line(['M504 106C462 140 456 192 486 236', 'M534 106V176', 'M564 106C606 140 612 192 582 236'][i], C.green, 14)),
    path('M320 214C352 214 370 262 370 292A50 50 0 0 1 270 292C270 262 288 214 320 214Z', C.white), path('M288 300A34 34 0 0 0 312 324', 'none', { stroke: C.steel, 'stroke-width': 7, 'stroke-linecap': 'round' }), oval(320, 350, 62, 9, C.ink, { opacity: 0.25 }),
  ],
  // A cylinder cut open. Compressed air pushes the piston out.
  pneumatics: () => [
    backdrop(C.blue), rays(300, 200, C.white, 0.1), rect(76, 116, 372, 150, 16, C.ink), rect(92, 134, 340, 114, 6, C.pale), rect(92, 134, 172, 114, 6, C.sky),
    many(12, (i) => circle(114 + (i % 4) * 40, 156 + Math.floor(i / 4) * 36, 8, C.white)), rect(264, 134, 38, 114, 4, C.orange), rect(270, 134, 7, 114, 0, C.ink), rect(289, 134, 7, 114, 0, C.ink), rect(302, 178, 240, 26, 4, C.steel), rect(302, 182, 240, 7, 0, C.white), rect(430, 160, 24, 62, 5, C.slate), rect(538, 146, 26, 90, 8, C.ink),
    arrow(576, 191, 630, 191, C.yellow, 13, 24), rect(108, 84, 38, 36, 5, C.slate), line('M127 84C127 30 210 34 250 34H330', C.ink, 15), line('M127 84C127 30 210 34 250 34H330', C.yellow, 8),
    circle(380, 52, 46, C.white), ring(380, 52, 46, C.ink, 7), line('M380 56L402 34', C.red, 7), circle(380, 56, 7, C.ink), line('M352 60L358 60M358 34L363 38M380 24V31', C.ink, 4),
    code(320, 338, 'F = p · A', 46, C.white),
  ],
};
