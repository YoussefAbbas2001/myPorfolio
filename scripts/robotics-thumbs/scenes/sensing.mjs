/** Sensors and signals. */
import { backdrop, C, circle, crate, curve, eye, fade, floor, group, H, line, many, oval, path, poly, random, range, rays, rect, robot, through, tip, topRobot, W } from '../parts.mjs';

export default {
  // One robot, four senses: a laser sweep, sound, a tick wheel and a balance organ.
  'choosing-sensors': () => {
    const r = random(7);
    return [
      backdrop(C.night), floor(334, C.night2),
      poly([[262, 60], [640, 6], [640, 118]], C.red, { opacity: 0.22 }), line('M262 60L620 34M262 60L620 60M262 60L620 86', C.red, 3), many(9, (i) => circle(616 + (r() - 0.5) * 8, 8 + i * 13, 5, C.red)),
      robot(230, 356, 0.86, { look: [0.9, 0.2] }), rect(196, 84, 68, 20, 4, C.ink), rect(192, 40, 76, 46, 12, C.slate), rect(192, 54, 76, 14, 0, C.red),
      crate(560, 350, 116), many(4, (i) => line(`M${326 + i * 42} ${262 - i * 13}A${60 + i * 20} ${60 + i * 20} 0 0 1 ${326 + i * 42} ${300 + i * 13}`, C.sky, 8, { opacity: 1 - i * 0.18 })),
      circle(100, 286, 62, C.white), many(16, (i) => group(`rotate(${i * 22.5} 100 286)`, rect(94, 228, 12, 26, 3, C.ink))), circle(100, 286, 16, C.ink), line('M34 236A82 82 0 0 1 82 206', C.yellow, 8), tip(88, 204, -10, C.yellow, 13), line('M150 320L174 322', C.white, 5, { 'stroke-dasharray': '1 9' }),
      line('M86 124V56', C.green, 9), tip(86, 48, -90, C.green, 13), line('M86 124H146', C.red, 9), tip(148, 124, 0, C.red, 13), line('M86 124L46 156', C.sky, 9), tip(43, 158, 142, C.sky, 13), rect(68, 106, 36, 36, 6, C.yellow),
    ];
  },
  // Two eyes look through the windows of a disc. Their pulses come one after the other.
  encoders: () => {
    const [cx, cy, r] = [214, 200, 172], windows = 12;
    const at = (turn, radius) => [cx + radius * Math.cos(turn * 2 * Math.PI), cy + radius * Math.sin(turn * 2 * Math.PI)];
    const pulse = (y, shift) => {
      let d = `M424 ${y}`;
      for (let x = 424 + shift; x < 640; x += 92) d += `H${x}V${y - 66}H${x + 46}V${y}`;
      return `${d}H650`;
    };
    const eyes = [[0, C.orange], [0.25 / windows + 1 / windows, C.sky]];
    return [
      backdrop(C.night), rays(cx, cy, C.sky, 0.07),
      circle(cx, cy, r, C.steel), circle(cx, cy, r, 'none', { stroke: C.white, 'stroke-width': 8 }),
      many(windows, (i) => {
        const [a, b] = [(i - 0.25) / windows, (i + 0.25) / windows];
        return poly([at(a, 104), at(a, 154), at((a + b) / 2, 157), at(b, 154), at(b, 104)], C.ink);
      }),
      circle(cx, cy, 66, C.orange), circle(cx, cy, 26, C.ink), line(`M${cx - 40} ${cy + 20}A46 46 0 1 1 ${cx + 30} ${cy + 36}`, C.white, 9), tip(cx + 22, cy + 42, 145, C.white, 14),
      ...eyes.map(([turn, color]) => { const [x, y] = at(turn, 130); return circle(x, y, 33, C.ink) + eye(x, y, 28, [-0.7, 0], color); }),
      line(pulse(158, 14), C.orange, 13), line(pulse(300, 37), C.sky, 13),
    ];
  },
  // A ball on springs in a tilted box, the turn around it, and the needle that looks for north.
  imu: () => {
    const [cx, cy, a] = [300, 206, 96];
    const spring = (x1, y1, x2, y2) => {
      const [dx, dy] = [x2 - x1, y2 - y1], l = Math.hypot(dx, dy), [u, v] = [-dy / l, dx / l];
      return line(through([[x1, y1], ...range(7, (i) => { const k = (i + 1) / 8, s = i % 2 ? 11 : -11; return [x1 + dx * k + u * s, y1 + dy * k + v * s]; }), [x2, y2]]), C.ink, 6);
    };
    return [
      backdrop(C.night), rays(cx, cy, C.sky, 0.08),
      line(`M${cx - 172} ${cy + 66}A184 184 0 0 1 ${cx + 130} ${cy - 130}`, C.orange, 20), tip(cx + 142, cy - 118, 45, C.orange, 34),
      group(`translate(${cx} ${cy}) rotate(-17)`,
        rect(-a - 20, -a - 20, 2 * a + 40, 2 * a + 40, 34, C.ink), rect(-a, -a, 2 * a, 2 * a, 18, C.white),
        spring(-a, 0, -22, 22), spring(a, 0, 8, 22), spring(0, -a, -7, -4), spring(0, a, -7, 50),
        circle(-7, 24, 36, C.orange), circle(-18, 12, 9, C.peach)),
      group('translate(548 196) rotate(24)', poly([[0, -122], [34, 0], [-34, 0]], C.red), poly([[0, 122], [34, 0], [-34, 0]], C.white), circle(0, 0, 15, C.ink)),
    ];
  },
  // Too few samples of a fast wave draw a slow wave that was never there.
  signals: () => {
    const x0 = 24, gap = 74, period = gap / 1.125;
    const fast = (x) => 200 - 120 * Math.sin(((x - x0) / period) * 2 * Math.PI);
    const slow = (x) => 200 - 120 * Math.sin(((x - x0) / (gap * 8)) * 2 * Math.PI);
    return [
      backdrop(C.ink), fade(0.5, many(9, (i) => rect(x0 + i * gap - 1.5, 40, 3, 320, 0, C.slate))),
      line(curve(0, 640, fast, 3), C.sky, 7, { opacity: 0.75 }), line(curve(0, 640, slow), C.orange, 13),
      many(9, (i) => circle(x0 + i * gap, fast(x0 + i * gap), 17, C.yellow, { stroke: C.ink, 'stroke-width': 6 })),
    ];
  },
  // Noise goes in, the robot's filter lets a clean line out.
  'digital-filters': () => {
    const r = random(21);
    const base = (x) => 206 - 56 * Math.sin((x - 20) / 62);
    return [
      backdrop(C.yellow), path('M250 0H390V400H250Z', C.amber),
      line(through(range(33, (i) => [i * 8, base(i * 8) + (r() - 0.5) * 150])), C.red, 8),
      line(curve(376, 640, base), C.ink, 26), line(curve(376, 640, base), C.white, 13),
      path('M232 62L300 158V242L232 338Z', C.ink), path('M408 62L340 158V242L408 338Z', C.ink), rect(284, 146, 72, 108, 12, C.ink), circle(320, 200, 74, C.ink), circle(320, 200, 62, C.orange),
      many(3, (i) => rect(282 + i * 28, 168 + [22, 0, 34][i], 20, 12, 4, C.ink) + line(`M${292 + i * 28} 162V238`, C.ink, 5) + rect(280 + i * 28, 172 + [26, 4, 38][i], 24, 14, 5, C.white)),
    ];
  },
  // Two sensors, each unsure in its own direction. Together they are sure.
  'sensor-fusion': () => [
    backdrop(C.deep), fade(0.14, many(11, (i) => rect(i * 62, 0, 2, H, 0, C.white)), many(7, (i) => rect(0, i * 62, W, 2, 0, C.white))),
    ...[[C.sky, -26, 0], [C.yellow, 30, 1]].map(([color, a]) => group(`rotate(${a} 320 200)`, oval(320, 200, 280, 82, color, { opacity: 0.3 }), oval(320, 200, 206, 58, color, { opacity: 0.4 }), oval(320, 200, 280, 82, 'none', { stroke: color, 'stroke-width': 5, 'stroke-dasharray': '4 14', 'stroke-linecap': 'round' }))),
    circle(320, 200, 74, C.green), circle(320, 200, 74, 'none', { stroke: C.white, 'stroke-width': 7 }), topRobot(322, 200, 1.12),
    group('translate(76 316)', circle(0, 0, 42, C.ink), many(3, (i) => line(`M${-14 + i * 12} ${-12 - i * 5}A${14 + i * 7} ${14 + i * 7} 0 0 1 ${-14 + i * 12} ${12 + i * 5}`, C.sky, 6))),
    group('translate(74 62)', circle(0, 0, 42, C.ink), circle(0, 0, 25, 'none', { stroke: C.yellow, 'stroke-width': 8, 'stroke-dasharray': '9 6.7' }), circle(0, 0, 7, C.yellow)),
  ],
};
