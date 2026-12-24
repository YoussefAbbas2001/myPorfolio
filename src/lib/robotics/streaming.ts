/**
 * The sums behind the video streaming lesson: packets, queues, losses, buffers and the delay from light to screen.
 * Pure functions, so the figures, the text and the tests agree. Times are in milliseconds and rates in Mbit/s.
 */
import { random } from './filters.ts';

/* ---------------------------------------------------------------- numbers from many measurements */

/** The value below which a share `q` of the list lies (nearest rank). */
export function percentile(list: readonly number[], q: number): number {
  if (!list.length) return NaN;
  const sorted = [...list].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(q * sorted.length) - 1)]!;
}
export function median(list: readonly number[]): number {
  if (!list.length) return NaN;
  const s = [...list].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}
/** Pairs like "12:03.567 12:03.441" or "567 441", one per line, to differences. A clock that wrapped a second is repaired. */
export function readPairs(text: string): number[] {
  return text.split('\n').flatMap((line) => {
    const [a, b] = (line.match(/\d+(?:[:.]\d+)*/g) ?? []).map(clockToMs);
    if (a === undefined || b === undefined) return [];
    const d = a - b;
    return [d < 0 && a < 1000 && b < 1000 ? d + 1000 : d];
  });
}
/** "567" is milliseconds, "3.567" seconds, "1:03.567" minutes and seconds. */
function clockToMs(s: string): number {
  if (!/[:.]/.test(s)) return Number(s);
  const parts = s.split(':').map(Number);
  return Math.round(parts.reduce((sum, p) => sum * 60 + p, 0) * 1000);
}

/* ---------------------------------------------------------------- packets */

/** Ethernet with preamble, checksum and gap 38, IPv4 20, UDP 8, RTP 12. */
export const headers = { ethernet: 38, ip: 20, udp: 8, rtp: 12 } as const;
export const headerBytes = headers.ethernet + headers.ip + headers.udp + headers.rtp;
/** The largest IP packet that normal Ethernet carries. */
export const MTU = 1500;

export interface Packets {
  /** RTP packets for one picture. */
  count: number;
  /** Pieces on the wire. More than `count` when the packets are too big for the link. */
  pieces: number;
  /** All bytes on the wire. */
  wire: number;
  /** Bytes that aren't video, as a share of the wire. */
  overhead: number;
}
export function packetize(bytes: number, payload: number, mtu = MTU): Packets {
  const count = Math.ceil(bytes / payload);
  let pieces = 0;
  for (let i = 0; i < count; i++) {
    const inside = Math.min(payload, bytes - i * payload) + headers.rtp + headers.udp;
    pieces += Math.ceil(inside / (mtu - headers.ip));
  }
  const wire = bytes + count * (headers.rtp + headers.udp) + pieces * (headers.ip + headers.ethernet);
  return { count, pieces, wire, overhead: 1 - bytes / wire };
}
/** The chance that at least one of `pieces` is lost. */
export const hurtChance = (loss: number, pieces: number): number => 1 - (1 - loss) ** pieces;

/* ---------------------------------------------------------------- does it fit, and when? */

/** Bits of a normal picture and of a keyframe, for a stream with one keyframe per `gop` pictures. */
export function frameBits(mbps: number, fps: number, gop: number, ratio = 4.5): { delta: number; key: number } {
  const delta = ((mbps * 1e6) / fps) * (gop / (gop - 1 + ratio));
  return { delta, key: delta * ratio };
}
export interface Second {
  /** Mbit that the cameras hand over in each picture time. */
  offered: number[];
  /** How long the last bit of each picture time waits, in ms. */
  wait: number[];
}
/** One second of `cams` cameras on one link, after the queue has settled. */
export function oneSecond(cams: number, mbps: number, link: number, staggered: boolean, fps = 30): Second {
  const { delta, key } = frameBits(mbps, fps, fps);
  const offered = Array.from({ length: fps }, (_, f) => {
    let bits = 0;
    for (let cam = 0; cam < cams; cam++) bits += (staggered ? Math.floor((cam * fps) / cams) : 0) === f ? key : delta;
    return bits / 1e6;
  });
  const wait: number[] = [];
  let queue = 0;
  for (let round = 0; round < 2; round++) {
    offered.forEach((mbit, f) => {
      queue += mbit;
      wait[f] = (queue / link) * 1000;
      queue = Math.max(0, queue - link / fps);
    });
  }
  return { offered, wait };
}

/* ---------------------------------------------------------------- a lost packet, four ways to live with it */

export type Transport = 'udp' | 'nack' | 'fec' | 'tcp';
export interface Arrival {
  /** From the camera's side to the decoder. */
  delay: number;
  state: 'ok' | 'repaired' | 'hurt';
}
/** Linux doesn't wait less than this before it sends a silent loss again. */
export const minRto = 200;
/** One extra packet for each group of this many. */
export const fecGroup = 5;

/**
 * `count` pictures of `size` packets. A receiver of UDP waits `buffer` ms before it shows a picture, and what isn't there by then
 * is lost. TCP waits as long as it takes, and everything behind waits too.
 */
export function deliver({ mode, loss, rtt, buffer, count = 150, size = 9, fps = 30 }: { mode: Transport; loss: number; rtt: number; buffer: number; count?: number; size?: number; fps?: number }, seed = 5): Arrival[] {
  const { uniform } = random(seed);
  const gap = 1000 / fps;
  const oneWay = rtt / 2;
  /** The moment until which TCP is blocked. */
  let blocked = 0;
  return Array.from({ length: count }, (_, i) => {
    // The same losses for every way of sending, so they can be compared.
    const lost = Array.from({ length: size }, () => uniform() < loss);
    const again = uniform() < loss;
    const missing = lost.filter(Boolean).length;
    if (mode === 'tcp') {
      const sent = i * gap;
      let there = sent + oneWay;
      // Three later packets tell the sender about the loss. At the end of a picture, those come with the next one.
      if (missing) there += rtt + (lost.slice(-3).some(Boolean) ? gap : 0) + (again ? Math.max(minRto, rtt * 2) : 0);
      blocked = Math.max(blocked, there);
      return { delay: Math.max(there, blocked) - sent, state: 'ok' };
    }
    const delay = oneWay + buffer;
    if (!missing) return { delay, state: 'ok' };
    if (mode === 'nack' && !again && rtt + 5 <= buffer) return { delay, state: 'repaired' };
    if (mode === 'fec') {
      for (let g = 0; g < size; g += fecGroup) if (lost.slice(g, g + fecGroup).filter(Boolean).length > 1) return { delay, state: 'hurt' };
      return { delay, state: 'repaired' };
    }
    return { delay, state: 'hurt' };
  });
}

/* ---------------------------------------------------------------- the jitter buffer */

/** Extra travel time of each picture. Most are quick and a few are very late, as on a real network. `spread` is their mean. */
export function travel(spread: number, count: number, seed = 3): number[] {
  const { uniform } = random(seed);
  return Array.from({ length: count }, () => -Math.log(1 - uniform()) * spread);
}
export const lateShare = (extra: readonly number[], buffer: number): number => extra.filter((d) => d > buffer).length / extra.length;

/* ---------------------------------------------------------------- glass to glass */

export type Encoder = 'fast' | 'bframes' | 'default';
export type Path = 'cable' | 'wifi' | 'internet';
export type Screen = 'monitor' | 'tv';
/** Pictures that an encoder keeps before it gives out the first one. 41 is measured with x264's defaults; the number changes with threads. */
export const held: Record<Encoder, number> = { fast: 0, bframes: 2, default: 41 };
export interface Stage {
  name: string;
  ms: number;
}
export function glassToGlass({ fps, encoder, path, buffer, screen }: { fps: number; encoder: Encoder; path: Path; buffer: number; screen: Screen }): Stage[] {
  const frame = 1000 / fps;
  return [
    { name: 'Camera', ms: frame },
    { name: 'Encoder', ms: 10 + held[encoder] * frame },
    { name: 'Network', ms: { cable: 2, wifi: 12, internet: 40 }[path] },
    { name: 'Jitter buffer', ms: buffer },
    { name: 'Decoder', ms: 8 },
    { name: 'Screen', ms: { monitor: 25, tv: 85 }[screen] },
  ];
}
export const total = (stages: readonly Stage[]): number => stages.reduce((sum, s) => sum + s.ms, 0);

/* ---------------------------------------------------------------- a queue that only grows */

/** Delay after `seconds`, when the camera makes `inFps` pictures and the player shows `outFps`. A short queue drops the oldest one. */
export function drift(seconds: number, inFps: number, outFps: number, short: boolean, start = 130): number {
  if (short) return start + 1000 / outFps;
  return start + Math.max(0, (inFps / outFps - 1) * seconds * 1000);
}

/* ---------------------------------------------------------------- following the link */

export interface Moment {
  t: number;
  capacity: number;
  rate: number;
  /** Time that a new packet waits in the queue. */
  delay: number;
  /** Mbit thrown away because the queue was full. */
  dropped: number;
}
/** The link of the figure: good, then much worse, then good again. */
export const roughLink = (t: number, worst: number): number => (t < 8 || t >= 22 ? 10 : worst);
/** A sender on a link that changes. `follow` lowers the bitrate when the queue grows, and tries more when it stays empty. */
export function followLink({ follow, worst, want = 6, queueMs = 1000, seconds = 32 }: { follow: boolean; worst: number; want?: number; queueMs?: number; seconds?: number }): Moment[] {
  const dt = 0.1;
  let queue = 0;
  let rate = want;
  let calm = 0;
  return Array.from({ length: Math.round(seconds / dt) }, (_, i) => {
    const t = i * dt;
    const capacity = roughLink(t, worst);
    queue += (rate - capacity) * dt;
    const room = (queueMs / 1000) * capacity;
    const dropped = Math.max(0, queue - room);
    queue = Math.min(room, Math.max(0, queue));
    const delay = (queue / capacity) * 1000;
    const now = { t, capacity, rate, delay, dropped };
    if (follow) {
      if (delay > 25) {
        rate = Math.min(rate, capacity * 0.8);
        calm = 0;
      } else if ((calm += dt) > 1) rate = Math.min(want, rate * 1.015);
    }
    return now;
  });
}

/* ---------------------------------------------------------------- sharing one link between cameras */

export interface Cam {
  name: string;
  /** 1 is served first. */
  priority: number;
  min: number;
  max: number;
}
export interface Share extends Cam {
  mbps: number;
  state: 'live' | 'reduced' | 'paused';
}
/** What is left for video: a part stays free for bursts, and some is for control and measurements. */
export const videoBudget = (throughput: number, control = 0.5): number => Math.max(0, throughput * 0.7 - control);
/** First everybody's minimum, in order of importance. What doesn't fit is paused. Then the rest, in the same order. */
export function share(cams: readonly Cam[], budget: number): Share[] {
  let left = budget;
  const got = new Map<Cam, number>();
  const order = [...cams].sort((a, b) => a.priority - b.priority);
  for (const cam of order) {
    const fits = left >= cam.min - 1e-9;
    got.set(cam, fits ? cam.min : 0);
    if (fits) left -= cam.min;
  }
  for (const cam of order) {
    const now = got.get(cam)!;
    if (!now) continue;
    const more = Math.min(left, cam.max - now);
    got.set(cam, now + more);
    left -= more;
  }
  return cams.map((cam) => {
    const mbps = got.get(cam)!;
    return { ...cam, mbps, state: !mbps ? 'paused' : mbps >= cam.max * 0.6 ? 'live' : 'reduced' };
  });
}

/* ---------------------------------------------------------------- heat */

/** The computer slows down here to protect itself (Raspberry Pi). */
export const throttleAt = 80;
export interface Minute {
  temperature: number;
  fps: number;
}
/**
 * A computer in a closed case. `watts` is the work of the encoder, `resistance` how badly the case lets the heat out (°C per watt).
 * An estimate for the shape of the curve, not for one real board.
 */
export function warmUp({ watts, resistance, outside, minutes = 40, idle = 3 }: { watts: number; resistance: number; outside: number; minutes?: number; idle?: number }): Minute[] {
  let temperature = outside + 8;
  let speed = 1;
  return Array.from({ length: minutes * 4 + 1 }, () => {
    const now = { temperature, fps: 30 * speed };
    const goal = outside + (idle + watts * speed) * resistance;
    temperature += (goal - temperature) * (0.25 / 6);
    if (temperature > throttleAt) speed = Math.max(0.35, speed - 0.03);
    else if (temperature < throttleAt - 2) speed = Math.min(1, speed + 0.02);
    return now;
  });
}

/* ---------------------------------------------------------------- which parts go together? */

export type Codec = 'h264' | 'h265' | 'av1' | 'mjpeg';
export type Way = 'rtsp' | 'webrtc' | 'srt' | 'hls' | 'http';
export type Player = 'browser' | 'app';
export interface Fit {
  verdict: 'good' | 'careful' | 'no';
  text: string;
}
export const wayDelay: Record<Way, string> = { rtsp: '0.1 to 0.3 s', webrtc: '0.1 to 0.3 s', srt: '0.2 to 1 s', hls: '6 to 30 s', http: '0.1 to 0.3 s' };
export function fit(codec: Codec, way: Way, player: Player): Fit {
  const no = (text: string): Fit => ({ verdict: 'no', text });
  const careful = (text: string): Fit => ({ verdict: 'careful', text });
  const good = (text: string): Fit => ({ verdict: 'good', text });
  if (way === 'http') {
    if (codec !== 'mjpeg') return no('This way sends one JPEG after the other, so it only works with MJPEG.');
    return careful(`${player === 'browser' ? 'One <img> tag shows it, without any player.' : 'Every player opens it.'} But it needs several times the bits, and it runs over TCP: after a loss, everything waits.`);
  }
  if (codec === 'mjpeg' && way !== 'rtsp') return no('MJPEG has no place here. Send it over RTP or plain HTTP, or encode it to H.264 first.');
  if (way === 'rtsp') {
    if (player === 'browser') return no('Browsers don\'t speak RTSP. Put a gateway like MediaMTX in between: RTSP goes in, WebRTC comes out.');
    if (codec === 'mjpeg') return careful('It works, and a lost packet hurts only one picture. The price is several times the bits of H.264.');
    if (codec === 'av1') return careful('There is a way to pack AV1 into RTP, but few cameras and players use it over RTSP. Test yours.');
    return good('The classic of IP cameras. Tell the player to use UDP and a small buffer.');
  }
  if (way === 'webrtc') {
    if (player === 'app') return careful('It works with GStreamer and other WebRTC libraries. A simple player like ffplay can\'t open it, and RTSP is easier there.');
    if (codec === 'h264') return good('The best choice for a live picture in a browser. Every browser has H.264. Switch B-frames off.');
    if (codec === 'h265') return careful('Only some browsers, and often only with the right graphics chip. Ask the browser first, and keep H.264 ready.');
    return careful('Newer browsers can show it. But encoding AV1 live needs a very new chip or a lot of processor.');
  }
  if (way === 'srt') {
    if (player === 'browser') return no('Browsers don\'t speak SRT. Use it for the long way over the internet, and turn it into WebRTC at the end.');
    if (codec === 'av1') return careful('SRT itself doesn\'t care, but the usual box inside it, MPEG-TS, has little support for AV1.');
    return good('Made for bad links over a long distance. It sends lost packets again, within the delay that you allow.');
  }
  if (codec === 'h264') return careful('It plays everywhere, for thousands of people at once. But you see the past, so never steer with it.');
  return careful('It plays on many devices, not on all of them. And you see the past, so never steer with it.');
}
