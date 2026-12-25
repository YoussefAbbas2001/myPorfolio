/** Motion and control, and ROS. */
import { backdrop, C, circle, clip, crate, curve, dots, fade, flag, floor, group, H, line, many, path, random, rays, rect, ring, robot, shadow, text, tip, topRobot, W } from '../parts.mjs';

const axes = (x, y, a, s = 1) =>
  group(`translate(${x} ${y}) rotate(${a}) scale(${s})`, line('M0 0H52', C.red, 10), tip(56, 0, 0, C.red, 13), line('M0 0V-52', C.green, 10), tip(0, -56, -90, C.green, 13), circle(0, 0, 11, C.sky, { stroke: C.ink, 'stroke-width': 4 }));

/** A two-link arm on a base. Angles are in degrees above the horizon. */
function arm(x, y, a, b, colors, l1 = 150, l2 = 130) {
  const rad = Math.PI / 180;
  const ex = x + l1 * Math.cos(a * rad), ey = y - l1 * Math.sin(a * rad);
  const hx = ex + l2 * Math.cos(b * rad), hy = ey - l2 * Math.sin(b * rad);
  const [main, joint] = colors;
  return {
    hand: [hx, hy], elbow: [ex, ey],
    svg: line(`M${x} ${y}L${ex} ${ey}`, main, 34) + line(`M${ex} ${ey}L${hx} ${hy}`, main, 26) + group(`translate(${hx} ${hy}) rotate(${-b})`, line('M0 0L14 -24H38M0 0L14 24H38', joint, 11)) + circle(ex, ey, 21, joint) + circle(ex, ey, 8, C.white) + circle(hx, hy, 14, joint) + circle(x, y, 27, joint) + circle(x, y, 10, C.white),
  };
}
const node = (x, y, r, fill, stroke = C.ink) => circle(x, y, r, fill, { stroke, 'stroke-width': 7 });

export default {
  // A chain of frames: the room, the robot, its eye and the box. Follow the arrows to know where the box is.
  'transformations': () => [
    backdrop(C.pale), floor(322, '#b4d6f3'), shadow(556, 342, 60),
    crate(556, 342, 92), robot(300, 350, 0.82, { look: [0.8, 0.4] }),
    line('M92 300C130 210 180 232 226 296', C.violet, 7, { 'stroke-dasharray': '1 15' }), line('M338 196C400 90 490 120 536 222', C.violet, 7, { 'stroke-dasharray': '1 15' }), tip(540, 230, 66, C.violet, 13), line('M250 296C226 250 262 208 312 222', C.white, 7, { 'stroke-dasharray': '1 15' }),
    axes(66, 332, 0, 1.3), axes(246, 316, 0, 1.15), axes(332, 226, 16, 1.25), axes(540, 262, -20, 1.2),
  ],
  // A mecanum robot from above slides into its dock like a crab. The wheels show their rollers in an X.
  'wheeled-robot-kinematics': () => {
    const mecanum = (x, y, lean) => group(`translate(${x} ${y})`, clip(`w${x}${y}`, rect(-22, -46, 44, 92, 10, C.ink), rect(-22, -46, 44, 92, 0, C.ink), many(5, (i) => line(`M-20 ${-44 + i * 24 - lean * 18}L20 ${-44 + i * 24 + lean * 18}`, C.steel, 11))), rect(-22, -46, 44, 92, 10, 'none', { stroke: C.ink, 'stroke-width': 5 }));
    return [
      backdrop(C.forest), fade(0.16, many(8, (i) => rect(68 + i * 84, 0, 3, H, 0, C.white)), many(5, (i) => rect(0, 32 + i * 84, W, 3, 0, C.white))),
      crate(110, 112, 104), crate(110, 392, 104), rect(52, 134, 122, 132, 16, 'none', { stroke: C.yellow, 'stroke-width': 7, 'stroke-dasharray': '16 13' }),
      many(3, (i) => fade(0.16 + i * 0.1, rect(520 - i * 36, 128, 112, 144, 34, C.orange))),
      line('M300 200H214', C.white, 15), tip(206, 200, 180, C.white, 30),
      mecanum(334, 128, 1), mecanum(478, 128, -1), mecanum(334, 272, -1), mecanum(478, 272, 1),
      line('M334 128H478M334 272H478', C.grey, 13), rect(350, 112, 112, 176, 38, C.orange), rect(370, 214, 72, 56, 14, '#ff8a3f'), circle(406, 164, 40, C.ink), circle(406, 164, 31, C.sky), circle(400, 164, 15, C.ink), circle(392, 154, 8, C.white),
    ];
  },
  // An arm, the angles of its joints, and the cup it has to reach.
  kinematics: () => {
    const now = arm(180, 314, 62, -8, [C.orange, C.slate]);
    const before = arm(180, 314, 108, 48, [C.steel, C.grey]);
    const between = arm(180, 314, 86, 20, [C.steel, C.grey]);
    const [ex, ey] = now.elbow;
    const [hx, hy] = now.hand;
    return [
      backdrop(C.night), floor(344, C.night2), rect(396, 262, 214, 18, 6, C.steel), rect(440, 280, 14, 64, 0, C.slate), rect(576, 280, 14, 64, 0, C.slate),
      fade(0.22, before.svg), fade(0.32, between.svg), dots(`M${before.hand[0]} ${before.hand[1]}Q${between.hand[0] + 24} ${between.hand[1] - 24} ${hx} ${hy}`, C.yellow, 8, 18),
      line('M180 314H300', C.sky, 5, { 'stroke-dasharray': '4 11' }), line('M256 314A76 76 0 0 0 216 247', C.sky, 10),
      line(`M${ex} ${ey}l54 -101`, C.sky, 5, { 'stroke-dasharray': '4 11' }), line(`M${ex + 28} ${ey - 53}A60 60 0 0 1 ${ex + 59} ${ey + 8}`, C.sky, 10),
      group(`translate(${hx + 42} ${hy})`, path('M-20 -46H20L15 34H-15Z', C.sky), rect(-25, -52, 50, 13, 5, C.white)), rect(hx + 14, hy + 32, 56, 262 - hy - 32, 0, C.box),
      now.svg, rect(126, 330, 108, 26, 8, C.slate),
    ];
  },
  // The robot rides its own step response: over the target, back, and settled.
  'pid-control': () => {
    const f = (x) => (x < 70 ? 350 : 214 + 136 * Math.exp(-(x - 70) / 118) * Math.cos((x - 70) / 38));
    return [
      backdrop(C.mint), path(`${curve(0, 640, f)}V400H0Z`, C.forest), line(curve(0, 640, f), C.green, 13),
      line('M0 214H640', C.ink, 6, { 'stroke-dasharray': '18 14' }),
      group(`translate(190 ${f(190)}) rotate(-1)`, robot(0, 0, 0.46, { look: [0.7, 0.6] })),
      line('M240 92C274 96 300 116 312 150', C.orange, 8), tip(314, 156, 72, C.orange, 13),
      flag(566, f(566) - 4, 1.15), circle(566, 214, 10, C.white, { stroke: C.ink, 'stroke-width': 5 }),
    ];
  },
  // A map, a cloud of guesses around the robot, and the way through.
  'localization-and-navigation': () => {
    const r = random(11);
    const normal = () => (r() + r() + r() + r() - 2) * 1.0;
    return [
      backdrop(C.steel), rect(22, 22, 596, 356, 6, C.white),
      path('M22 22H618V378H22ZM36 36V364H604V36Z', C.ink, { 'fill-rule': 'evenodd' }), rect(196, 36, 16, 190, 0, C.ink), rect(330, 166, 16, 198, 0, C.ink), rect(346, 166, 110, 16, 0, C.ink), rect(456, 262, 148, 16, 0, C.ink), rect(68, 66, 76, 54, 6, C.grey), circle(270, 92, 30, C.grey),
      line('M114 288C200 288 206 262 252 240S290 108 400 104S530 130 520 206S400 214 400 268S440 322 520 322', C.sky, 12, { 'stroke-dasharray': '1 21' }),
      many(46, () => {
        const x = 108 + normal() * 58, y = 288 + normal() * 46, a = normal() * 40;
        return x > 44 && x < 188 && y < 356 ? group(`translate(${Math.round(x)} ${Math.round(y)}) rotate(${Math.round(a)})`, path('M11 0L-7 -7L-3 0L-7 7Z', C.orange, { opacity: 0.6 })) : '';
      }), topRobot(108, 288, 0.94),
      circle(540, 322, 26, C.orange, { opacity: 0.3 }), flag(540, 330, 0.9),
    ];
  },

  // Open a package and a small system of nodes comes out.
  'ros-packages': () => [
    backdrop(C.orange), rays(320, 250, C.white, 0.13), floor(330, C.rust),
    line('M320 232L196 116M320 232L320 84M320 232L448 122M196 116L320 84L448 122', C.ink, 8),
    node(196, 116, 36, C.sky), node(320, 78, 40, C.yellow), node(448, 122, 36, C.green), node(320, 188, 26, C.white),
    path('M308 62L340 78L308 94Z', C.ink), line('M182 116H210M196 102V130', C.ink, 7), circle(448, 122, 12, C.ink),
    shadow(320, 364, 180), path('M176 214L118 168L252 196Z', C.tape), path('M464 214L522 168L388 196Z', C.tape),
    path('M176 214H464V360H176Z', C.box), rect(176, 214, 288, 18, 0, C.boxDark), rect(300, 232, 40, 128, 0, C.tape), path('M176 214L132 262L268 262L300 214Z', C.tape, { opacity: 0.95 }), path('M464 214L508 262L372 262L340 214Z', C.tape, { opacity: 0.95 }),
    rect(388, 292, 58, 44, 5, C.white), line('M400 306H434M400 320H422', C.ink, 5),
  ],
  // A radio to many, a question with one answer, and a long job that reports back.
  'ros-communication': () => [
    backdrop(C.night), rect(0, 0, 214, H, 0, C.deep), rect(428, 0, 212, H, 0, C.violet), rect(214, 0, 214, H, 0, C.night2),
    line('M107 96L46 284M107 96V284M107 96L168 284', C.sky, 7), tip(52, 266, 108, C.sky, 12), tip(107, 262, 90, C.sky, 12), tip(162, 266, 72, C.sky, 12), node(107, 90, 36, C.yellow, C.white), many(2, (i) => ring(107, 90, 54 + i * 18, C.yellow, 5, { opacity: 0.6 - i * 0.25 })), node(46, 306, 23, C.sky, C.white), node(107, 306, 23, C.sky, C.white), node(168, 306, 23, C.sky, C.white),
    line('M296 132V262', C.yellow, 10), tip(296, 256, 90, C.yellow, 15), line('M346 268V138', C.green, 10), tip(346, 142, -90, C.green, 15), node(321, 90, 36, C.yellow, C.white), node(321, 306, 36, C.green, C.white), text(321, 107, '?', 46, C.ink), text(321, 322, '!', 46, C.ink),
    line('M534 128V268', C.lilac, 7), node(534, 90, 36, C.yellow, C.white), flag(528, 330, 0.72), node(534, 306, 36, C.orange, C.white), flag(526, 328, 0.62, C.white),
    ...[0.25, 0.6, 0.95].map((v, i) => rect(478, 148 + i * 38, 112, 24, 12, C.ink) + rect(482, 152 + i * 38, 104 * v, 16, 8, C.green)),
  ],
  // Half the robot is real, half is still a model.
  'simulation': () => [
    backdrop(C.ink), clip('real', rect(0, 0, 320, H, 0, C.white), rect(0, 0, 320, H, 0, C.sky), floor(326, C.blue), rays(320, 190, C.white, 0.16), robot(320, 368, 1.12, { look: [0, 0] })),
    clip('model', rect(320, 0, 320, H, 0, C.white), many(9, (i) => line(`M320 268L${-160 + i * 160} 400`, C.green, 3, { opacity: 0.6 })), many(6, (i) => rect(320, 272 + i * i * 5.2, 320, 3, 0, C.green, { opacity: 0.6 })), rect(320, 268, 320, 3, 0, C.green), robot(320, 368, 1.12, { ghost: C.green }), many(9, (i) => circle([320, 363, 427, 320, 363, 427, 427, 363, 420][i], [90, 138, 200, 315, 260, 273, 240, 200, 160][i], 6, C.white))),
    rect(317, 0, 6, H, 0, C.yellow),
  ],
};
