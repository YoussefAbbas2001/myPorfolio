/**
 * The drawing kit of the topic pictures: colours, basic shapes, and the things that appear in many pictures.
 * Every picture is 640 × 400. Shapes return SVG text, so a scene is just the shapes one after the other.
 */
export const W = 640;
export const H = 400;

export const C = {
  ink: '#10202f',
  night: '#14293d',
  night2: '#1e3a54',
  deep: '#1d4f8f',
  blue: '#2f7dd1',
  sky: '#5db2f7',
  pale: '#d3e8fa',
  white: '#ffffff',
  steel: '#cbd7e2',
  grey: '#93a6b8',
  slate: '#4d6377',
  orange: '#ff6b1a',
  rust: '#d9500b',
  peach: '#ffb27a',
  yellow: '#ffc94d',
  amber: '#eba51c',
  green: '#48c78e',
  forest: '#17694a',
  mint: '#c4eeda',
  red: '#e5484d',
  violet: '#5a4bcf',
  lilac: '#dcd6fb',
  box: '#c99a63',
  tape: '#e6cc9a',
  boxDark: '#a87b47',
};

const n = (v) => (typeof v === 'number' ? +v.toFixed(1) : v);
const attrs = (o = {}) => Object.entries(o).map(([k, v]) => ` ${k}="${n(v)}"`).join('');
export const fmt = n;

export const rect = (x, y, w, h, rx, fill, o) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${n(rx)}"` : ''} fill="${fill}"${attrs(o)}/>`;
export const circle = (cx, cy, r, fill, o) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}"${attrs(o)}/>`;
export const oval = (cx, cy, rx, ry, fill, o) => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${attrs(o)}/>`;
export const path = (d, fill, o) => `<path d="${d}" fill="${fill}"${attrs(o)}/>`;
export const line = (d, stroke, w = 6, o) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${attrs(o)}/>`;
export const ring = (cx, cy, r, stroke, w = 6, o) => circle(cx, cy, r, 'none', { stroke, 'stroke-width': w, ...o });
export const poly = (points, fill, o) => path(`M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`, fill, o);
export const through = (points) => `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}`;
export const group = (transform, ...inner) => `<g transform="${transform}">${inner.flat().join('')}</g>`;
export const fade = (opacity, ...inner) => `<g opacity="${opacity}">${inner.flat().join('')}</g>`;
export const text = (x, y, s, size, fill, o) => `<text x="${n(x)}" y="${n(y)}" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${size}" text-anchor="middle" fill="${fill}"${attrs(o)}>${s}</text>`;
export const code = (x, y, s, size, fill, o) => text(x, y, s, size, fill, { 'font-family': 'x', ...o }).replace('font-family="Arial, Helvetica, sans-serif" ', '').replace('font-family="x"', 'font-family="Consolas, Menlo, monospace"');
export const clip = (id, shape, ...inner) => `<clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})">${inner.flat().join('')}</g>`;
export const range = (count, f) => Array.from({ length: count }, (_, i) => f(i));
export const many = (count, f) => range(count, f).join('');

export const backdrop = (fill) => rect(0, 0, W, H, 0, fill);
export const floor = (y, fill) => rect(0, y, W, H - y, 0, fill);
export const shadow = (x, y, rx, ry = rx * 0.14) => oval(x, y, rx, ry, C.ink, { opacity: 0.2 });
/** Rays from one point, to pull the eye there. */
export const rays = (cx, cy, fill, opacity = 0.12, count = 14) =>
  fade(opacity, many(count, (i) => {
    const a = (i * 2 * Math.PI) / count;
    const b = a + Math.PI / count;
    return poly([[cx, cy], [cx + 900 * Math.cos(a), cy + 900 * Math.sin(a)], [cx + 900 * Math.cos(b), cy + 900 * Math.sin(b)]], fill);
  }));

/** The tip of an arrow at x, y that points along `angle` (degrees, 0 is right, 90 is down). */
export const tip = (x, y, angle, fill, size = 16) => group(`translate(${n(x)} ${n(y)}) rotate(${n(angle)})`, path(`M${size} 0L${-size * 0.6} ${-size * 0.95}L${-size * 0.6} ${size * 0.95}Z`, fill, { stroke: fill, 'stroke-width': size * 0.3, 'stroke-linejoin': 'round' }));
export const arrow = (x1, y1, x2, y2, color, w = 8, size = w * 2) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  return line(`M${n(x1)} ${n(y1)}L${n(x2 - size * 0.8 * Math.cos(a))} ${n(y2 - size * 0.8 * Math.sin(a))}`, color, w) + tip(x2 - size * Math.cos(a), y2 - size * Math.sin(a), (a * 180) / Math.PI, color, size);
};
export const dots = (d, color, w = 7, gap = 17) => line(d, color, w, { 'stroke-dasharray': `0.1 ${gap}` });

export const bolt = (x, y, s, fill) => group(`translate(${x} ${y}) scale(${s})`, path('M8 -34L-20 6H-3L-8 34L20 -7H3Z', fill, { stroke: fill, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
export const flag = (x, y, s = 1, fill = C.orange) => group(`translate(${x} ${y}) scale(${s})`, line('M0 0V-70', C.ink, 6), path('M2 -70L48 -55L2 -38Z', fill));
export const crate = (x, y, size) =>
  rect(x - size / 2, y - size, size, size, 5, C.box, { stroke: C.boxDark, 'stroke-width': 4 }) + rect(x - size * 0.1, y - size, size * 0.2, size, 0, C.tape) + rect(x + size * 0.18, y - size * 0.3, size * 0.2, size * 0.14, 2, C.boxDark);
export const spark = (x, y, r, color, w = 6, count = 8, from = 0.55) => line(range(count, (i) => {
  const a = (i * 2 * Math.PI) / count + 0.2;
  return `M${n(x + r * from * Math.cos(a))} ${n(y + r * from * Math.sin(a))}L${n(x + r * Math.cos(a))} ${n(y + r * Math.sin(a))}`;
}).join(''), color, w);

/** A curve y = f(x), sampled between two x positions. */
export const curve = (x0, x1, f, step = 4) => through(range(Math.round((x1 - x0) / step) + 1, (i) => [x0 + i * step, f(x0 + i * step)]));
/** The same "random" numbers on every run, so the files only change when a drawing does. */
export const random = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const paint = {
  orange: ['#ff8a3f', C.orange, C.rust, C.peach],
  grey: ['#b3c1ce', '#93a6b8', '#6c8094', '#d6dfe7'],
  blue: ['#7cc3fb', C.sky, C.blue, '#b9defc'],
  green: ['#74dbab', C.green, '#279a68', '#b4efd3'],
  yellow: ['#ffd977', C.yellow, C.amber, '#ffecb8'],
  violet: ['#8a7de8', '#6f60dd', C.violet, '#c3bbf6'],
};
export const wheel = (x, y, s = 1, rx = 35) =>
  group(`translate(${n(x)} ${n(y)}) scale(${s})`, oval(0, 0, rx, 48, C.ink), oval(0, 0, rx * 0.67, 32, C.steel), line(`M0 -28V28M${-rx * 0.55} -14L${rx * 0.55} 14M${-rx * 0.55} 14L${rx * 0.55} -14`, C.grey, 6), oval(0, 0, 7, 10, C.ink));
export const eye = (x, y, r, look = [0, 0], rim = C.peach) =>
  circle(x, y, r, C.ink) + ring(x, y, r * 0.88, rim, r * 0.12) + circle(x, y, r * 0.72, '#1f4f78') + circle(x + look[0] * r * 0.16, y + look[1] * r * 0.16, r * 0.53, C.sky) + circle(x + look[0] * r * 0.25, y + look[1] * r * 0.25, r * 0.27, C.ink) + circle(x + look[0] * r * 0.25 - r * 0.15, y + look[1] * r * 0.25 - r * 0.2, r * 0.14, C.white);

/** The robot of the lessons, standing on x, y. At size 1 it is 200 wide and 305 high. It faces right; `flip` turns it. */
export function robot(x, y, s = 1, { look = [0.6, 0], color = 'orange', flip = false, ghost = false, lamp = C.green, asleep = false } = {}) {
  const [light, main, dark, shine] = paint[color];
  const id = `b${color}`;
  if (ghost) {
    const o = { stroke: ghost, 'stroke-width': 5, 'stroke-linejoin': 'round' };
    return group(`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`, line('M0 -248V-278', ghost, 5), circle(0, -291, 14, 'none', o), path('M-96 -150C-96 -215 -60 -248 0 -248S96 -215 96 -150V-85C96 -60 60 -47 0 -47S-96 -60 -96 -85Z', 'none', o), line('M-96 -110C-50 -128 50 -128 96 -110M-60 -240C-40 -180 -40 -110 -60 -56M0 -248V-47M-90 -180C-40 -196 40 -196 90 -180', ghost, 3), circle(38, -151, 54, 'none', o), circle(38, -151, 26, 'none', o), oval(-65, -41, 34, 47, 'none', o), oval(-65, -41, 14, 20, 'none', o));
  }
  return group(`translate(${n(x)} ${n(y)}) scale(${flip ? -s : s} ${s})`,
    `<linearGradient id="${id}"><stop stop-color="${light}"/><stop offset=".55" stop-color="${main}"/><stop offset="1" stop-color="${main}"/></linearGradient>`,
    oval(5, -4, 118, 13, C.ink, { opacity: 0.2 }),
    oval(74, -40, 22, 36, C.ink),
    rect(-5, -285, 10, 45, 0, C.grey), circle(0, -291, 15, lamp),
    path('M-96 -150C-96 -215 -60 -248 0 -248S96 -215 96 -150V-85C96 -60 60 -47 0 -47S-96 -60 -96 -85Z', `url(#${id})`),
    path('M-96 -104C-60 -126 60 -126 96 -104V-85C96 -60 60 -47 0 -47S-96 -60 -96 -85Z', dark, { opacity: 0.45 }),
    group('translate(-41 -214) rotate(-32)', oval(0, 0, 28, 14, shine)),
    asleep ? circle(38, -151, 55, C.ink) + ring(38, -151, 48, shine, 7) + line('M10 -148Q38 -128 66 -148', C.grey, 7) : eye(38, -151, 55, look, shine),
    rect(-18, -88, 104, 32, 16, C.ink), circle(4, -72, 9, C.sky), circle(34, -72, 9, C.yellow), circle(64, -72, 9, C.orange),
    wheel(-65, -41));
}
/** The same robot from above, facing right. */
export const topRobot = (x, y, s = 1, angle = 0) =>
  group(`translate(${n(x)} ${n(y)}) rotate(${angle}) scale(${s})`, rect(-24, -50, 42, 16, 5, C.ink), rect(-24, 34, 42, 16, 5, C.ink), rect(-46, -36, 88, 72, 26, C.orange), rect(-36, -24, 32, 48, 11, '#ff8a3f'), eye(22, 0, 21, [0.7, 0], C.ink), line('M-20 -8L-36 -22', C.ink, 5), circle(-38, -24, 6, C.ink));
/** A robot arm from a shoulder to a hand, with an open gripper that points along `angle`. */
export const reach = (d, x, y, angle, color = C.grey, w = 13) =>
  line(d, C.ink, w + 6) + line(d, color, w) + group(`translate(${x} ${y}) rotate(${angle})`, line('M0 0L10 -17H28M0 0L10 17H28', C.ink, 9), circle(0, 0, 10, C.ink));

/** A chip seen from above, with legs on two or four sides. */
export function chip(x, y, w, h, { legs = 6, sides = 4, fill = C.ink, leg = C.steel, label = '', size = 24, dot = true } = {}) {
  const across = many(legs, (i) => {
    const px = x - w / 2 + ((i + 0.5) * w) / legs;
    const py = y - h / 2 + ((i + 0.5) * h) / legs;
    return (sides === 4 ? rect(px - 4, y - h / 2 - 15, 8, h + 30, 2, leg) : '') + rect(x - w / 2 - 15, py - 4, w + 30, 8, 2, leg);
  });
  return across + rect(x - w / 2, y - h / 2, w, h, 9, fill) + (dot ? circle(x - w / 2 + 16, y - h / 2 + 16, 5, C.grey) : '') + (label ? text(x, y + size * 0.36, label, size, C.white) : '');
}
export const screen = (x, y, w, h, fill = C.ink, bar = C.slate) =>
  rect(x, y, w, h, 14, fill) + path(`M${x} ${y + 30}V${y + 14}a14 14 0 0 1 14 -14H${x + w - 14}a14 14 0 0 1 14 14V${y + 30}Z`, bar) + circle(x + 20, y + 15, 5, C.red) + circle(x + 38, y + 15, 5, C.yellow) + circle(x + 56, y + 15, 5, C.green);
export const bubble = (x, y, w, h, fill = C.white) => rect(x, y, w, h, Math.min(h / 2, 34), fill);
export const lens = (x, y, r, rim = C.ink) => circle(x, y, r, rim) + ring(x, y, r * 0.84, C.slate, r * 0.08) + circle(x, y, r * 0.68, '#17476f') + circle(x, y, r * 0.44, C.blue) + circle(x, y, r * 0.2, C.ink) + oval(x - r * 0.26, y - r * 0.3, r * 0.17, r * 0.11, C.white, { transform: `rotate(-35 ${n(x - r * 0.26)} ${n(y - r * 0.3)})` });
export const cone = (x, y, s = 1) => group(`translate(${x} ${y}) scale(${s})`, rect(-44, -12, 88, 12, 4, C.rust), path('M-32 -12L-9 -96H9L32 -12Z', C.orange), path('M-25 -38L-17 -66H17L25 -38Z', C.white));
/** A picture plane: maps the unit square to four corners (clockwise from top left), with perspective. */
export function plane([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den;
  const h = (dx1 * sy - sx * dy1) / den;
  return (u, v) => {
    const w = g * u + h * v + 1;
    return [((x1 - x0 + g * x1) * u + (x3 - x0 + h * x3) * v + x0) / w, ((y1 - y0 + g * y1) * u + (y3 - y0 + h * y3) * v + y0) / w];
  };
}

/** A gear with its hub hole. `turn` (degrees) moves its teeth into the gaps of the next one. */
export function gear(x, y, r, teeth, fill, { turn = 0, hole = r * 0.2, hub = C.ink } = {}) {
  const depth = Math.min(20, r * 0.22);
  const at = (a, k) => [x + k * Math.cos(a), y + k * Math.sin(a)];
  const points = range(teeth, (i) => {
    const a = ((i + turn / (360 / teeth)) * 2 * Math.PI) / teeth;
    const s = (2 * Math.PI) / teeth;
    return [at(a - s * 0.3, r - depth), at(a - s * 0.17, r), at(a + s * 0.17, r), at(a + s * 0.3, r - depth)];
  }).flat();
  return poly(points, fill, { stroke: fill, 'stroke-width': 4, 'stroke-linejoin': 'round' }) + ring(x, y, r * 0.62, C.ink, r * 0.06, { opacity: 0.18 }) + circle(x, y, hole * 1.6, hub) + circle(x, y, hole * 0.8, C.steel);
}
/** A screw from the side: its head at x, y and its thread pointing down. Turn it with a group. */
export const screw = (x, y, length, s = 1, fill = C.steel) =>
  group(`translate(${n(x)} ${n(y)}) scale(${s})`, rect(-9, 0, 18, length, 3, fill), many(Math.floor((length - 14) / 11), (i) => line(`M-10 ${16 + i * 11}L10 ${11 + i * 11}`, C.slate, 4)), rect(-20, -20, 40, 22, 5, C.slate), rect(-20, -20, 40, 8, 4, C.grey));
/** The sea from y down, with a wavy surface. */
export const sea = (y, fill, o) => path(`M0 ${y}${many(8, (i) => `q20 ${i % 2 ? 16 : -16} 40 0t40 0`)}V${H}H0Z`, fill, o);
export const bubbles = (list) => list.map(([x, y, r]) => ring(x, y, r, C.white, 4, { opacity: 0.75 })).join('');
/** A drop of water with its tip at x, y. */
export const drop = (x, y, s = 1, fill = C.sky) => group(`translate(${n(x)} ${n(y)}) scale(${s})`, path('M0 0C10 18 22 30 22 45A22 22 0 0 1 -22 45C-22 30 -10 18 0 0Z', fill), path('M-11 44A11 11 0 0 0 -2 55', 'none', { stroke: C.white, 'stroke-width': 5, 'stroke-linecap': 'round' }));
/** A propeller from above, with a faint disc where it turns. */
export const propeller = (x, y, r, angle = 0, fill = C.ink, disc = C.white) =>
  circle(x, y, r, disc, { opacity: 0.28 }) + group(`translate(${n(x)} ${n(y)}) rotate(${angle}) scale(${r / 60})`, path('M0 -7C-18 -16 -46 -12 -60 -2C-46 8 -20 8 0 7C18 16 46 12 60 2C46 -8 20 -8 0 -7Z', fill), circle(0, 0, 9, C.steel));
/** A thruster from the side that pushes water to the left. */
export const thruster = (x, y, s = 1, angle = 0, fill = C.ink) =>
  group(`translate(${n(x)} ${n(y)}) rotate(${angle}) scale(${s})`, rect(-34, -40, 68, 80, 14, fill), rect(-26, -31, 52, 62, 8, C.slate), oval(0, -16, 9, 17, C.sky), oval(0, 16, 9, 17, C.sky), path('M-40 -9H22Q38 -9 38 0T22 9H-40Z', C.steel));
