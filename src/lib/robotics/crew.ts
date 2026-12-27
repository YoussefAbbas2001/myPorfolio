/**
 * The two recurring characters of the lessons, drawn from any side:
 * the rover (the orange robot of every lesson and video) and the diver (the yellow underwater robot).
 * One file for the site and the films, so they look the same everywhere. The rover is a copy of the one in the films:
 * don't redesign it. The proportions of the diver are in `diver`. Its reference sheet is kept with the brand files of the videos.
 */
type Ctx = CanvasRenderingContext2D;

export interface CrewLook {
  /** Where it looks: 0 is right, π/2 is towards you, π is left, −π/2 is away. */
  h?: number;
  /** Seconds, for blinking and propellers. */
  t?: number;
  /** Where the pupil goes, −1 to 1. */
  look?: [number, number];
  /** How far the lid is closed, 0 to 1. */
  lid?: number;
  mood?: 'happy' | 'lost' | '';
  /** The three lamps: sense, think, act. */
  lamps?: [number, number, number];
  shadow?: boolean;
}
export interface RoverLook extends CrewLook {
  rolled?: number;
}
export interface DiverLook extends CrewLook {
  /** Leaning to the front, in radians. */
  tilt?: number;
  /** Speed of the propellers, 0 to 1. */
  thrust?: number;
  /** Headlights, 0 to 1. */
  light?: number;
  tether?: boolean;
  /** What it carries. All of it by default. */
  gear?: { sonar?: boolean; dvl?: boolean; depth?: boolean };
}

const ink = '#0f1c27';
const sea = { light: '#ffe08a', main: '#ffc94d', dark: '#e39a1c', shine: '#fff0c2', frame: '#22405a', frame2: '#3d6484', steel: '#c9d6e0', steel2: '#9db0bf', brass: '#d9a441' } as const;
const sun = { light: '#ff8a3d', main: '#ff6b1a', dark: '#d9530b', shine: '#ffb37a' } as const;
const lampColour = ['#5db2f7', '#ffc94d', '#ff6b1a'] as const;

/** The diver's measurements, in its own units. One unit is 2 mm. x is ahead, y is to its right, z is up from its middle. */
export const diver = {
  length: 184, width: 148, height: 132,
  skid: { y: 66, z: -92, from: -88, to: 84 },
  thrusters: [[44, 94], [44, -94], [-72, 88], [-72, -88]] as const,
  lifters: [[-8, 52], [-8, -52]] as const,
  sonar: { x: 34, z: 74 },
  dvl: { x: -30, z: -74 },
  depth: { x: -84, y: 30, z: 20 },
} as const;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, v: number) => {
  const u = clamp((v - a) / (b - a));
  return u * u * (3 - 2 * u);
};
function disc(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient | null, stroke?: string, wide = 4, turn = 0) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), turn, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = wide; c.stroke(); }
}
function box(c: Ctx, x: number, y: number, w: number, h: number, r: number | number[], fill: string) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
}
function bar(c: Ctx, points: readonly (readonly [number, number])[], color: string, wide: number, cap: CanvasLineCap = 'round') {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = color;
  c.lineWidth = wide;
  c.lineCap = cap;
  c.lineJoin = 'round';
  c.stroke();
}

/** The eye both of them share, around 0, 0. `front` is how much of it we see. */
function eye(c: Ctx, skin: { main: string; dark: string; shine: string }, { t = 0, look = [0, 0], lid = 0, mood = '' }: CrewLook, side: number) {
  disc(c, 0, 0, 52, 52, ink);
  disc(c, 0, 0, 44, 44, null, skin.shine, 6);
  const [lx, ly] = look;
  if (mood === 'happy') {
    c.beginPath();
    c.arc(0, 12, 24, Math.PI * 1.12, Math.PI * 1.88);
    c.strokeStyle = '#5db2f7';
    c.lineWidth = 12;
    c.lineCap = 'round';
    c.stroke();
    return;
  }
  disc(c, lx * 10, ly * 10, 34, 34, '#1d4e7a');
  disc(c, lx * 14, ly * 14, 26, 26, '#5db2f7');
  disc(c, lx * 17, ly * 17, 13, 13, '#0a121a');
  disc(c, lx * 10 - 12, ly * 10 - 13, 8, 8, '#ffffff');
  disc(c, lx * 12 + 10, ly * 10 + 10, 4, 4, '#cfe8ff');
  const p = t % 3.3;
  const closed = Math.max(p < 0.15 && t > 0 ? Math.sin((p / 0.15) * Math.PI) : 0, lid);
  c.save();
  c.beginPath();
  c.arc(0, 0, 41, 0, 7);
  c.clip();
  if (closed > 0.01) {
    c.fillStyle = skin.main;
    c.fillRect(-60, -46, 120, 92 * closed);
    c.fillStyle = skin.dark;
    c.fillRect(-60, -53 + 92 * closed, 120, 7);
  }
  if (mood === 'lost') {
    c.translate(0, -26);
    c.rotate(-0.35 * (side < 0 ? -1 : 1));
    c.fillStyle = skin.main;
    c.fillRect(-70, -50, 140, 52);
  }
  c.restore();
}
function lampRow(c: Ctx, on: readonly number[]) {
  box(c, -44, -14, 88, 28, 14, ink);
  on.forEach((v, i) => disc(c, -26 + i * 26, 0, 8, 8, v > 0 ? lampColour[i]! : '#2d4152'));
}

/** x, y is the floor under its middle. At size 1 it is 160 wide and 237 high. */
export function drawRover(c: Ctx, x: number, y: number, s: number, o: RoverLook = {}): void {
  const { h = 0, t = 0, rolled = 0, lamps = [0, 0, 0], shadow = true } = o;
  const [vx, vy] = [Math.cos(h), Math.sin(h)];
  const wheel = (a: number) => {
    c.save();
    c.translate(Math.cos(a) * 80, Math.sin(a) * 80 * 0.42 - 40);
    c.scale(Math.max(0.3, Math.abs(Math.sin(a))), 1);
    disc(c, 0, 0, 40, 40, '#1b2a36');
    disc(c, 0, 0, 27, 27, sea.steel);
    for (let i = 0; i < 5; i++) {
      const q = (rolled / 40) * (Math.sin(a) > 0 ? 1 : -1) + (i * Math.PI * 2) / 5;
      bar(c, [[0, 0], [Math.cos(q) * 24, Math.sin(q) * 24]], sea.steel2, 7);
    }
    disc(c, 0, 0, 8, 8, '#1b2a36');
    c.restore();
  };
  const sides = [h + Math.PI / 2, h - Math.PI / 2].sort((a, b) => Math.sin(a) - Math.sin(b));
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (shadow) disc(c, 0, 4, 108, 32, 'rgb(7 16 26 / 0.25)');
  wheel(sides[0]!);
  disc(c, -vx * 52, -vy * 22 - 12, 13, 13, '#1b2a36');
  const sway = Math.sin(t * 3) * 2;
  bar(c, [[0, -180], [sway, -216]], sea.steel2, 8);
  disc(c, sway, -224, 13, 13, '#46c98b');
  const g = c.createLinearGradient(-80, 0, 80, 0);
  g.addColorStop(0, sun.light);
  g.addColorStop(0.55, sun.main);
  g.addColorStop(1, sun.dark);
  c.save();
  c.beginPath();
  c.moveTo(-80, -46);
  c.lineTo(-80, -104);
  c.bezierCurveTo(-80, -164, -48, -188, 0, -188);
  c.bezierCurveTo(48, -188, 80, -164, 80, -104);
  c.lineTo(80, -46);
  c.bezierCurveTo(80, -12, -80, -12, -80, -46);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.clip();
  disc(c, 0, -52, 84, 26, null, sun.dark, 7);
  disc(c, -34, -160, 24, 12, sun.shine, undefined, 0, -0.5);
  c.restore();
  const f = smooth(-0.85, 0.35, vy);
  if (f > 0.03) {
    c.save();
    c.translate(vx * (44 + (1 - f) * 20), -112 + vy * 7);
    c.scale(Math.max(0.05, 0.25 + 0.75 * f) * (1 - 0.14 * Math.abs(vx)), 1);
    eye(c, sun, { ...o, look: o.look ?? [vx * 0.5, vy * 0.25] }, vx);
    c.restore();
    c.save();
    c.translate(vx * 36, -44 + vy * 6);
    c.scale(0.3 + 0.7 * f, 1);
    lampRow(c, lamps);
    c.restore();
  }
  wheel(sides[1]!);
  c.restore();
}

/** x, y is the middle of its body: it floats. At size 1 it is about 230 wide and 230 high. */
export function drawDiver(c: Ctx, x: number, y: number, s: number, o: DiverLook = {}): void {
  const { h = 0, t = 0, tilt = 0, thrust = 0.4, light = 0, tether = true, lamps = [0, 0, 0], gear = {} } = o;
  const { sonar = true, dvl = true, depth = true } = gear;
  const [vx, vy] = [Math.cos(h), Math.sin(h)];
  /** From the diver's own axes to the picture, seen a little from above. */
  const at = (f: number, r: number, z: number): [number, number] => [f * vx - r * vy, (f * vy + r * vx) * 0.3 - z];
  const near = (f: number, r: number) => f * vy + r * vx;
  const spin = t * (6 + 16 * thrust);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.rotate(tilt * (vx < 0 ? -1 : 1));

  const parts: [number, () => void][] = [];
  const add = (f: number, r: number, paint: () => void) => parts.push([near(f, r), paint]);

  for (const side of [-1, 1]) {
    const { y: r, z, from, to } = diver.skid;
    add(0, side * r, () => {
      for (const f of [-56, 52]) bar(c, [at(f, side * r * 0.8, -40), at(f, side * r, z)], sea.frame, 13);
      bar(c, [at(from, side * r, z), at(to, side * r, z), at(to + 16, side * r, z + 14)], sea.frame, 17);
      bar(c, [at(from + 6, side * r, z + 4), at(to - 6, side * r, z + 4)], sea.frame2, 4);
    });
  }
  // Four thrusters at the corners, turned by 45 degrees: they push ahead, sideways and around.
  for (const [f, r] of diver.thrusters) {
    add(f, r, () => {
      const [px, py] = at(f, r, -14);
      bar(c, [at(f * 0.72, r * 0.55, -14), [px, py]], sea.frame, 18);
      const face = h + (f * r > 0 ? -1 : 1) * (Math.PI / 4);
      const wide = Math.max(0.34, Math.abs(Math.sin(face)));
      c.save();
      c.translate(px, py);
      const deep = Math.cos(face) * 15 * (Math.sin(face) > 0 ? -1 : 1);
      disc(c, deep, 0, 31 * wide, 31, '#16283a');
      disc(c, 0, 0, 32 * wide, 32, sea.frame);
      disc(c, 0, 0, 25 * wide, 25, '#7cc4fa');
      for (let i = 0; i < 3; i++) {
        const q = spin + (i * Math.PI * 2) / 3;
        bar(c, [[0, 0], [Math.cos(q) * 21 * wide, Math.sin(q) * 21]], '#ffffff', 8);
      }
      disc(c, 0, 0, 7 * Math.max(0.5, wide), 7, sun.main);
      c.restore();
    });
  }
  if (depth) add(diver.depth.x, diver.depth.y, () => {
    const [px, py] = at(diver.depth.x, diver.depth.y, diver.depth.z);
    const [qx, qy] = at(diver.depth.x - 14, diver.depth.y, diver.depth.z);
    bar(c, [[px, py], [qx, qy]], sea.brass, 17);
    if (vy < 0.2) disc(c, qx, qy, 5, 5, ink);
  });
  if (tether) add(-88, 0, () => {
    const [px, py] = at(-78, 0, 44);
    const back = -vx * 150 - vy * 40;
    c.beginPath();
    c.moveTo(px, py);
    c.bezierCurveTo(px - vx * 60, py - 14, px + back * 0.7, py - 40 + Math.sin(t * 1.4) * 8, px + back, py - 190);
    c.strokeStyle = sun.main;
    c.lineWidth = 8;
    c.lineCap = 'round';
    c.stroke();
    disc(c, px, py, 12, 12, ink);
  });

  // The Doppler log under the belly: a black puck with four small eyes that listen downwards.
  if (dvl) {
    const [px, py] = at(diver.dvl.x, 0, diver.dvl.z);
    box(c, px - 30, py - 28, 60, 44, [4, 4, 10, 10], ink);
    disc(c, px, py + 16, 28, 6, '#2d4152');
    for (const k of [-15, -5, 5, 15]) disc(c, px + k, py + 17, 3.6, 2.6, '#5db2f7');
  }

  parts.sort((a, b) => a[0] - b[0]);
  for (const [z, paint] of parts) if (z < 0) paint();

  // The body: a pebble that is longer than wide, with a round shell of foam above.
  const half = Math.hypot((diver.length / 2) * vx, (diver.width / 2) * vy);
  const high = diver.height / 2;
  const g = c.createLinearGradient(-half, 0, half, 0);
  g.addColorStop(0, sea.light);
  g.addColorStop(0.5, sea.main);
  g.addColorStop(1, sea.dark);
  c.save();
  c.beginPath();
  c.roundRect(-half, -high, half * 2, high * 2, [62, 62, 48, 48]);
  c.fillStyle = g;
  c.fill();
  c.clip();
  c.fillStyle = sea.frame;
  c.fillRect(-half, 40, half * 2, 40);
  c.fillStyle = '#ffffff';
  c.fillRect(-half, 33, half * 2, 9);
  disc(c, -half * 0.42, -46, 27, 11, sea.shine, undefined, 0, -0.3);
  c.restore();
  // Two thrusters in the shell push up and down.
  for (const [f, r] of [...diver.lifters].sort((a, b) => near(a[0], a[1]) - near(b[0], b[1]))) {
    const [px, py] = at(f, r, high - 4);
    box(c, px - 27, py - 13, 54, 20, [3, 3, 8, 8], sea.frame);
    disc(c, px, py - 13, 27, 9, '#7cc4fa', sea.frame2, 4);
    const w = 20 * Math.cos(spin * 1.3 + r);
    bar(c, [[px - w, py - 13], [px + w, py - 13]], '#ffffff', 5);
  }
  if (sonar) {
    const [px, py] = at(diver.sonar.x, 0, diver.sonar.z);
    box(c, px - 6, py - 6, 12, 18, 2, sea.steel2);
    box(c, px - 19, py - 40, 38, 36, [12, 12, 5, 5], ink);
    box(c, px - 19, py - 22, 38, 7, 0, sun.main);
  }

  const f = smooth(-0.85, 0.35, vy);
  if (f > 0.03) {
    const [ex, ey] = [vx * (half - 40 + (1 - f) * 12), -12 + vy * 5];
    c.save();
    c.translate(ex, ey);
    c.scale(Math.max(0.05, 0.25 + 0.75 * f) * (1 - 0.14 * Math.abs(vx)), 1);
    eye(c, sea, { ...o, look: o.look ?? [vx * 0.5, vy * 0.25] }, vx);
    c.restore();
    c.save();
    c.translate(vx * (half - 46), 53 + vy * 2);
    c.scale((0.3 + 0.7 * f) * 0.86, 0.86);
    lampRow(c, lamps);
    c.restore();
  }
  for (const side of [-1, 1]) {
    // The headlights sit left and right of the eye.
    const r = side * 58;
    if (near(70, r) < 12) continue;
    const [px, py] = at(74, r, -28);
    if (light > 0) {
      const beam = c.createRadialGradient(px, py, 4, px, py, 60);
      beam.addColorStop(0, `rgb(255 244 200 / ${0.9 * light})`);
      beam.addColorStop(1, 'rgb(255 244 200 / 0)');
      disc(c, px, py, 60, 60, beam);
    }
    disc(c, px, py, 13, 13, light > 0 ? '#fffbe6' : '#fff0be', sea.frame, 5);
  }
  for (const [z, paint] of parts) if (z >= 0) paint();
  c.restore();
}

/** The diver on a map, seen from above, heading along `a`. `r` is half its length. */
export function drawDiverTop(c: Ctx, x: number, y: number, r: number, a: number, t = 0): void {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(r / 100, r / 100);
  for (const side of [-1, 1]) for (const f of [-1, 1]) {
    c.save();
    c.translate(f > 0 ? 44 : -72, side * 84);
    c.rotate(f * side * (Math.PI / 4));
    box(c, -28, -14, 56, 28, 8, sea.frame);
    const w = 11 * Math.cos(t * 14);
    bar(c, [[0, -w], [0, w]], '#ffffff', 6);
    c.restore();
  }
  box(c, -92, -66, 184, 132, [44, 62, 62, 44], sea.main);
  box(c, -74, -50, 58, 100, 20, sea.light);
  for (const side of [-1, 1]) disc(c, 4, side * 40, 21, 21, '#7cc4fa', sea.frame, 7);
  disc(c, 56, 0, 41, 41, ink);
  disc(c, 59, 0, 31, 31, '#5db2f7');
  disc(c, 69, -11, 9, 9, '#ffffff');
  c.restore();
}
