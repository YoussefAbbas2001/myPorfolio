/** Cameras and computer vision. */
import { arrow, backdrop, C, circle, clip, cone, crate, dots, eye, fade, floor, group, H, lens, line, many, oval, path, plane, poly, range, rays, rect, ring, robot, shadow, text, through, tip, W } from '../parts.mjs';

const tree = (x, y, s) => group(`translate(${x} ${y}) scale(${s})`, rect(-9, -60, 18, 60, 4, C.boxDark), circle(0, -104, 46, C.green), circle(-30, -78, 32, C.green), circle(30, -78, 32, C.green), circle(-14, -92, 7, C.red), circle(20, -112, 7, C.red), circle(24, -76, 7, C.red));
const ball = (x, y, r, fill) => circle(x, y, r, fill) + oval(x - r * 0.35, y - r * 0.4, r * 0.24, r * 0.16, C.white, { opacity: 0.8 });

/** A propeller as a sensor sees it when each row is read a little later. bend 0 is a perfect picture. */
function propeller(cx, cy, size, blades, bend, fill) {
  const at = (r, start) => {
    let a = start;
    for (let i = 0; i < 60; i++) a = start + bend * ((r * Math.sin(a)) / size);
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  return many(blades, (b) => {
    const start = (b * 2 * Math.PI) / blades + 0.35;
    const radii = range(15, (i) => 16 + ((size - 16) * i) / 14);
    const half = (r) => 0.1 + 0.2 * Math.sin((Math.PI * Math.min(1, r / size)) ** 0.9);
    return poly([...radii.map((r) => at(r, start - half(r))), ...radii.reverse().map((r) => at(r, start + half(r)))], fill, { stroke: fill, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  });
}

export default {
  // Light crosses in the lens, and the tree lands upside down on the grid of pixels.
  'how-a-camera-sees': () => {
    const cell = 24;
    // The tree in pixels, already upside down.
    const rows = ['..TT..', '..TT..', '.GGGG.', 'GGRGGG', 'GGGGRG', '.GGGG.', '..GG..'];
    return [
      backdrop(C.sky), rect(0, 330, W, 70, 0, C.green), shadow(96, 340, 60), tree(96, 340, 1.4),
      rect(246, 62, 372, 276, 18, C.ink), rect(264, 80, 336, 240, 8, C.night2),
      poly([[96, 130], [254, 200], [440, 282], [440, 118], [254, 200], [96, 336]], C.yellow, { opacity: 0.28 }), line('M96 130L254 200L440 282M96 336L254 200L440 118', C.yellow, 6),
      rect(434, 96, 10, 208, 3, C.steel), oval(254, 200, 19, 74, C.pale, { stroke: C.white, 'stroke-width': 6 }),
      group('translate(448 117)', many(7, (y) => many(6, (x) => rect(x * cell, y * cell, cell - 3, cell - 3, 2, { T: C.boxDark, G: C.green, R: C.red, '.': C.pale }[rows[y][x]])))),
    ];
  },
  // A line-up of very different cameras, and a robot that has to pick.
  'choosing-a-camera': () => [
    backdrop(C.yellow), rect(0, 252, W, 22, 0, C.ink), floor(274, C.amber),
    rect(38, 210, 90, 14, 6, C.slate), rect(74, 180, 18, 40, 0, C.slate), rect(28, 112, 110, 76, 30, C.ink), lens(83, 150, 30), circle(122, 134, 4, C.green), path('M50 252L74 218H92L116 252Z', C.slate),
    rect(176, 138, 100, 114, 8, C.forest), circle(188, 150, 5, C.yellow), circle(264, 150, 5, C.yellow), circle(188, 240, 5, C.yellow), circle(264, 240, 5, C.yellow), rect(200, 162, 52, 52, 6, C.ink), lens(226, 188, 23), rect(196, 230, 60, 14, 2, C.white),
    rect(320, 128, 112, 124, 8, C.red), rect(320, 128, 112, 20, 8, '#b8343a'), lens(376, 196, 48),
    rect(470, 170, 146, 58, 29, C.steel), lens(504, 199, 23), lens(582, 199, 23), circle(543, 199, 8, C.red), path('M524 252L536 228H550L562 252Z', C.slate),
    path('M376 116L352 74H368V34H384V74H400Z', C.orange, { stroke: C.ink, 'stroke-width': 5, 'stroke-linejoin': 'round' }),
    clip('low', rect(0, 274, W, 126, 0, C.white), robot(320, 496, 0.8, { look: [0.25, -1] })),
  ],
  // Two lenses on the same scene: one sees all of it, one sees a small part from far away.
  'lens-and-field-of-view': () => [
    backdrop(C.night),
    path('M320 366L-82 0H722Z', C.sky, { opacity: 0.32 }), path('M320 366L222 0H418Z', C.yellow, { opacity: 0.75 }),
    line('M320 366L-82 0M320 366L722 0', C.sky, 6), line('M320 366L222 0M320 366L418 0', C.yellow, 6),
    cone(112, 128, 0.72), crate(526, 128, 62),
    circle(320, 92, 44, C.white), circle(320, 92, 31, C.red), circle(320, 92, 18, C.white), circle(320, 92, 7, C.red),
    ball(204, 214, 23, C.green), ball(448, 220, 23, C.orange),
    line('M212 268A146 146 0 0 1 428 268', C.white, 7), tip(208, 273, 134, C.white, 11), tip(432, 273, 46, C.white, 11),
    rect(262, 332, 116, 76, 14, C.ink, { stroke: C.steel, 'stroke-width': 6 }), rect(284, 306, 72, 32, 8, C.steel), rect(292, 298, 56, 12, 4, C.sky),
  ],
  // The same propeller twice. The right one was read row by row while it was turning.
  'shutter-and-exposure': () => [
    backdrop(C.pale), rect(320, 0, 320, H, 0, C.orange),
    circle(160, 196, 138, C.white, { opacity: 0.7 }), propeller(160, 196, 128, 5, 0, C.ink), circle(160, 196, 22, C.sky), circle(160, 196, 8, C.white),
    many(12, (i) => rect(334, 34 + i * 28, 292, 13, 0, C.rust, { opacity: 0.38 })), propeller(480, 196, 128, 5, 0.92, C.ink), circle(480, 196, 22, C.yellow), circle(480, 196, 8, C.white),
    arrow(612, 60, 612, 336, C.white, 9, 17), rect(316, 0, 8, H, 0, C.ink),
  ],
  // Pictures queue in the cable. The one that arrives is already old.
  'camera-interfaces': () => [
    backdrop(C.violet),
    path('M150 142H470V258H150Z', C.ink), rect(150, 142, 320, 13, 0, C.slate), rect(150, 245, 320, 13, 0, C.slate),
    ...range(4, (i) => {
      const x = 172 + i * 74;
      return rect(x, 170, 62, 60, 5, C.white) + rect(x + 5, 175, 52, 50, 2, C.sky) + rect(x + 5, 208, 52, 17, 0, C.green) + circle(x + 16 + i * 10, 204 - [0, 13, 13, 0][i], 9, C.orange);
    }),
    rect(24, 116, 128, 168, 20, C.orange), lens(88, 200, 48), circle(134, 134, 7, C.white),
    rect(464, 96, 158, 190, 14, C.steel), rect(478, 110, 130, 130, 6, C.night), rect(478, 206, 130, 34, 0, C.forest), circle(508, 202, 17, C.orange), rect(530, 286, 28, 34, 0, C.grey), rect(494, 316, 100, 14, 6, C.grey),
    group('translate(312 82)', circle(0, 0, 52, C.yellow, { stroke: C.ink, 'stroke-width': 8 }), rect(-9, -72, 18, 18, 4, C.ink), path('M0 0V-36A36 36 0 0 1 34 12Z', C.red), line('M0 0V-34M0 0L31 11', C.ink, 7)),
    line('M172 306H448', C.yellow, 8), tip(442, 306, 0, C.yellow, 14), line('M172 292V320', C.yellow, 8), text(310, 356, 'delay', 38, C.white),
  ],
  // A press squeezes a tall stack of pictures into one thin parcel.
  'video-compression': () => {
    const picture = (x, y, w, h) => rect(x, y, w, h, 5, C.white) + rect(x + 6, y + 6, w - 12, h - 12, 2, C.sky) + rect(x + 6, y + h * 0.66, w - 12, h * 0.34 - 6, 0, C.green) + circle(x + w * 0.5, y + h * 0.6, h * 0.15, C.orange);
    return [
      backdrop(C.violet), rect(0, 344, W, 56, 0, C.night2),
      shadow(150, 344, 120), ...range(7, (i) => picture(52 + i * 7, 60 + i * 24, 158, 116)),
      line('M262 206H322', C.yellow, 12), tip(326, 206, 0, C.yellow, 22),
      shadow(478, 344, 140), rect(364, 40, 26, 304, 6, C.slate), rect(566, 40, 26, 304, 6, C.slate), rect(348, 28, 260, 44, 10, C.orange), rect(348, 60, 260, 12, 0, C.rust),
      rect(454, 72, 48, 128, 4, C.steel), rect(462, 72, 10, 128, 0, C.white, { opacity: 0.6 }), rect(396, 196, 164, 40, 8, C.ink), rect(396, 226, 164, 10, 0, C.red),
      rect(424, 240, 108, 62, 6, C.yellow), rect(470, 240, 16, 62, 0, C.orange), rect(424, 240, 108, 9, 4, C.white, { opacity: 0.5 }),
      rect(380, 302, 196, 42, 8, C.slate), rect(392, 312, 172, 8, 4, C.steel),
      ...[[-1, 416], [1, 540]].map(([d, x]) => line(`M${x} 262L${x + d * 18} 254M${x} 280L${x + d * 20} 284`, C.white, 6)),
    ];
  },
  // A picture travels as packets from the robot to the driver's screen. One of them doesn't make it.
  'video-streaming': () => [
    backdrop(C.blue), floor(318, C.deep), robot(118, 330, 0.92, { look: [1, 0] }),
    dots('M212 206C286 100 350 100 424 172', C.pale, 6, 15),
    ...[[238, 172, -38], [296, 126, -14], [358, 124, 14]].map(([x, y, a], i) => group(`translate(${x} ${y}) rotate(${a})`, rect(-27, -20, 54, 40, 6, C.white, { stroke: C.ink, 'stroke-width': 4 }), rect(-27, -20, 54, 11, 4, C.orange), text(0, 14, i + 1, 23, C.ink))),
    group('translate(318 262) rotate(24)', rect(-27, -20, 54, 40, 6, C.red, { stroke: C.ink, 'stroke-width': 4 }), text(0, 11, '4', 25, C.white)), line('M286 206L292 220M318 196V212M350 206L344 220', C.pale, 5),
    rect(398, 134, 224, 156, 14, C.ink), rect(410, 146, 200, 132, 6, C.sky), poly([[410, 278], [492, 206], [528, 206], [610, 278]], C.grey), line('M510 212V222M510 236V250M510 264V276', C.yellow, 6),
    crate(448, 256, 38), crate(572, 256, 38), rect(476, 290, 68, 26, 0, C.ink), rect(446, 312, 128, 12, 6, C.ink),
    rect(420, 156, 74, 26, 6, C.red), circle(434, 169, 5, C.white), text(465, 177, 'LIVE', 21, C.white),
  ],
  // Deep water steals the red. The lamp gives it back.
  'light-and-water': () => [
    `<linearGradient id="sea" x2="0" y2="1"><stop stop-color="#4fb6ee"/><stop offset=".5" stop-color="#1d6fb8"/><stop offset="1" stop-color="#0b2d57"/></linearGradient>`,
    backdrop('url(#sea)'), rect(0, 0, W, 46, 0, C.pale), path('M0 46Q40 32 80 46T160 46T240 46T320 46T400 46T480 46T560 46T640 46V62H0Z', '#4fb6ee'),
    fade(0.16, path('M120 52L40 400H150L190 52ZM300 52L290 400H380L350 52ZM470 52L560 400H640V330L530 52Z', C.white)),
    line('M396 400V170Q396 140 426 140H640M396 280H640M516 140V400', '#2a5f94', 30),
    clip('beam', path('M250 196L660 60V400H480Z', C.white), rect(0, 0, W, H, 0, '#fff3cf', { opacity: 0.5 }), line('M396 400V170Q396 140 426 140H640M396 280H640M516 140V400', C.red, 30), line('M390 400V170Q390 134 426 134H640M396 274H640M510 156V262M510 296V400', '#ff9a8f', 6), circle(396, 280, 22, '#b8343a'), circle(516, 140, 22, '#b8343a'), circle(516, 280, 22, '#b8343a'), group('translate(578 214)', oval(0, 0, 32, 19, C.orange), path('M26 0L50 -18V18Z', C.orange), circle(-16, -4, 4, C.ink))),
    group('translate(152 200)', rect(-92, -62, 176, 42, 16, C.orange), rect(-92, -36, 176, 16, 0, C.rust), rect(-84, -20, 160, 62, 8, C.ink), rect(-96, 42, 184, 13, 6, C.slate), circle(-44, 10, 25, C.slate), line('M-44 -11V31M-65 10H-23', C.steel, 8), eye(40, 8, 34, [0.8, 0]), rect(80, -14, 24, 22, 5, C.yellow), rect(-20, -76, 40, 16, 4, C.slate)),
    line('M150 124C140 90 180 80 170 46', C.yellow, 6), ...[[300, 90, 8], [282, 120, 5], [60, 310, 9], [84, 340, 6], [48, 356, 5]].map(([x, y, r]) => ring(x, y, r, C.white, 3)),
  ],
  // The board on the left bows. On the right, after calibration, every line is straight.
  'camera-calibration': () => {
    const size = 50;
    const bend = (x, y) => {
      if (x >= 320) return [x, y];
      const dx = (x - 320) / 320, dy = (y - 200) / 320;
      const k = 1.12 - 0.27 * (dx * dx + dy * dy);
      return [320 + dx * 320 * k, 200 + dy * 320 * k];
    };
    const cell = (i, j) => {
      const x = 20 + i * size, y = 25 + j * size;
      const edge = (x1, y1, x2, y2) => range(6, (k) => bend(x1 + ((x2 - x1) * k) / 6, y1 + ((y2 - y1) * k) / 6));
      return [...edge(x, y, x + size, y), ...edge(x + size, y, x + size, y + size), ...edge(x + size, y + size, x, y + size), ...edge(x, y + size, x, y)];
    };
    return [
      backdrop(C.red), rect(320, 0, 320, H, 0, C.green),
      many(12, (i) => many(7, (j) => poly(cell(i, j), (i + j) % 2 ? C.white : C.ink))),
      many(6, (j) => line(through(range(31, (k) => bend(20 + k * 10, 75 + j * 50))), C.yellow, 4)), many(6, (j) => line(`M320 ${75 + j * 50}H620`, C.sky, 4)), many(5, (i) => many(6, (j) => circle(370 + i * 50, 75 + j * 50, 7, C.sky))),
      rect(315, 0, 10, H, 0, C.white), circle(320, 200, 30, C.white), line('M311 188L299 200L311 212M329 188L341 200L329 212', C.ink, 6),
    ];
  },
  // Two eyes, two directions, one distance. Near is warm and far is cold.
  'stereo-and-depth': () => [
    backdrop('#3b2a8c'), rect(0, 0, W, 330, 0, C.blue, { opacity: 0.55 }),
    path('M0 210L90 110L170 180L270 70L380 190L470 120L640 220V330H0Z', C.violet), path('M0 262Q160 214 320 252T640 244V330H0Z', '#2aa7a0'),
    rect(434, 116, 74, 160, 6, C.green), rect(118, 176, 60, 96, 6, C.green), floor(296, C.amber),
    shadow(320, 306, 78, 9), rect(254, 172, 132, 132, 8, C.yellow), path('M254 180L276 150H408L386 180Z', '#ffe08f'), path('M386 176L408 150V282L386 304Z', C.amber),
    line('M214 366L320 238L426 366', C.white, 7, { 'stroke-dasharray': '2 13' }), circle(320, 238, 14, C.red, { stroke: C.white, 'stroke-width': 5 }),
    rect(150, 326, 340, 90, 40, C.ink), lens(214, 366, 34, C.slate), lens(426, 366, 34, C.slate), circle(320, 362, 7, C.green),
  ],
  // One photo of coloured balls: as it is, as edges, and with only the orange one kept.
  'image-processing': () => {
    const balls = (f) => [[76, 262, 66], [214, 288, 50], [330, 214, 78], [452, 290, 54], [548, 226, 62]].map(([x, y, r], i) => f(x, y, r, [C.red, C.sky, C.orange, C.green, C.orange][i], i)).join('');
    return [
      backdrop(C.ink),
      clip('a', path('M0 0H236L176 400H0Z', C.white), backdrop(C.pale), floor(296, C.steel), balls((x, y, r, c) => ball(x, y, r, c))),
      clip('b', path('M236 0H450L390 400H176Z', C.white), backdrop(C.ink), line('M0 296H640', C.white, 5), balls((x, y, r) => circle(x, y, r, C.ink, { stroke: C.white, 'stroke-width': 7 }) + oval(x - r * 0.35, y - r * 0.4, r * 0.24, r * 0.16, 'none', { stroke: C.white, 'stroke-width': 4 }))),
      clip('c', path('M450 0H640V400H390Z', C.white), backdrop('#2b3f52'), balls((x, y, r, c) => (c === C.orange ? circle(x, y, r, C.orange) : circle(x, y, r, '#3a5166'))), rect(474, 152, 148, 148, 8, 'none', { stroke: C.yellow, 'stroke-width': 7 }), line('M548 212V240M534 226H562', C.white, 6)),
      line('M236 -10L176 410M450 -10L390 410', C.yellow, 9),
      group('translate(300 80)', many(9, (i) => rect(-39 + (i % 3) * 27, -39 + Math.floor(i / 3) * 27, 24, 24, 4, i === 4 ? C.orange : C.sky))),
    ];
  },
  // A printed tag, and the three axes that the camera finds on it.
  'markers-and-pose': () => {
    const at = plane([[196, 132], [452, 108], [540, 308], [128, 336]]);
    const quad = (u, v, w, h, fill) => poly([at(u, v), at(u + w, v), at(u + w, v + h), at(u, v + h)], fill, { stroke: fill, 'stroke-width': 1 });
    const bits = ['101101', '011010', '110100', '001011', '101100', '010111'];
    const [cx, cy] = at(0.5, 0.5), [xx, xy] = at(1.02, 0.5), [yx, yy] = at(0.5, -0.04), [zx, zy] = [cx - 96, 62];
    return [
      backdrop(C.green), rays(cx, cy, C.white, 0.12), poly([[120, 350], [548, 320], [566, 346], [132, 380]], C.ink, { opacity: 0.2 }),
      quad(-0.06, -0.06, 1.12, 1.12, C.white), quad(0.05, 0.05, 0.9, 0.9, C.ink), ...bits.map((row, j) => [...row].map((b, i) => (b === '1' ? quad(0.1625 + i * 0.1125, 0.1625 + j * 0.1125, 0.1125, 0.1125, C.white) : '')).join('')),
      line(`M${cx} ${cy}L${xx} ${xy}`, C.red, 16), tip(xx + 6, xy, 3, C.red, 21), line(`M${cx} ${cy}L${yx} ${yy}`, '#1fa565', 16), tip(yx, yy - 6, -90, '#1fa565', 21), line(`M${cx} ${cy}L${zx} ${zy}`, C.blue, 16), tip(zx - 4, zy - 6, -122, C.blue, 21), circle(cx, cy, 16, C.white, { stroke: C.ink, 'stroke-width': 6 }),
      line('M118 150L196 128M106 164L128 330', C.white, 6, { 'stroke-dasharray': '2 14' }), group('rotate(32 62 114)', rect(12, 80, 84, 64, 12, C.ink), rect(92, 92, 26, 40, 5, C.slate), circle(38, 112, 12, C.orange)),
    ];
  },
  // The street as a detector sees it: a box, a name and how sure it is.
  'object-detection': () => {
    const tag = (x, y, w, h, color, name, score) => rect(x, y, w, h, 4, 'none', { stroke: color, 'stroke-width': 7 }) + rect(x - 3.5, y - 32, Math.max(98, w + 7), 34, 4, color) + text(x + Math.max(98, w + 7) / 2 - 3, y - 7, `${name} ${score}`, 22, C.ink);
    return [
      backdrop(C.pale), rect(30, 90, 120, 230, 0, '#b4d3ec'), rect(150, 140, 90, 180, 0, '#a3c7e4'), rect(400, 60, 130, 260, 0, '#b4d3ec'), rect(530, 130, 110, 190, 0, '#a3c7e4'), floor(300, C.slate), line('M0 372H640', C.white, 7, { 'stroke-dasharray': '40 34' }),
      shadow(112, 344, 52), cone(112, 344, 1.35), robot(320, 350, 0.72, { look: [0.4, 0.2] }),
      shadow(522, 344, 58), ball(522, 292, 52, C.sky), path('M480 262Q522 292 564 262M480 322Q522 292 564 322', 'none', { stroke: C.white, 'stroke-width': 6 }),
      tag(42, 202, 140, 150, C.yellow, 'cone', '97%'), tag(232, 116, 176, 244, C.orange, 'robot', '99%'), tag(460, 230, 124, 122, C.green, 'ball', '64%'),
    ];
  },
};
