import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { decide, families, jobs, marks, missions, quantities, score, suite, troubles, wall, type Sensor } from '../../src/lib/robotics/sensors.ts';
import { adc, aliasOf, answer, busLoad, depthOf, drifts, echoTime, fitLine, join, pointsOn, pressureAt, soundInAir, soundInWater, twoPoint } from '../../src/lib/robotics/sensing.ts';

const { sensors } = JSON.parse(readFileSync(new URL('../../src/data/robotics-sensors.json', import.meta.url), 'utf8')) as { sensors: Sensor[] };
const close = (a: number, b: number, by: number) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b} ± ${by}`);
const best = (id: string, change: object = {}) => decide(sensors, { ...jobs[id]!.job, ...change }).left.map((x) => x.sensor.id);

test('every sensor is complete, and points only to sensors that exist', () => {
  const ids = new Set(sensors.map((s) => s.id));
  assert.equal(ids.size, sensors.length);
  const blinders = new Set([...Object.keys(troubles), 'dark-surface', 'angle', 'slow']);
  for (const s of sensors) {
    assert.ok(s.family in families, s.id);
    assert.ok(s.where.length && s.cost >= 1 && s.cost <= 5, s.id);
    for (const [k, v] of Object.entries(s)) if (typeof v === 'string') assert.ok(v.trim(), `${s.id}.${k} is empty`);
    for (const i of s.instead) assert.ok(ids.has(i) && i !== s.id, `${s.id} → ${i}`);
    for (const b of s.stoppedBy) assert.ok(blinders.has(b), `${s.id} is stopped by "${b}"`);
    for (const [k, v] of Object.entries(s.scores)) assert.ok(k in marks && v >= 1 && v <= 5, s.id);
    for (const [from, to] of Object.values(s.can)) assert.ok(from < to, s.id);
  }
  for (const f of Object.keys(families)) assert.ok(sensors.some((s) => s.family === f), f);
  for (const q of Object.keys(quantities)) assert.ok(sensors.some((s) => s.can[q]), `nothing measures ${q}`);
});

test('every job of the matrix has an answer', () => {
  for (const [id, j] of Object.entries(jobs)) assert.ok(decide(sensors, j.job).left.length, id);
});

test('the matrix says what an engineer would say', () => {
  assert.ok(best('glass').includes('ultra') && !best('glass').includes('lidar2') && !best('glass').includes('tof'));
  assert.ok(!best('bump').includes('ultra') && best('bump')[0] === 'tof');
  assert.equal(best('map')[0], 'lidar2');
  assert.equal(best('wheel')[0], 'encinc');
  assert.ok(!best('wheel', { troubles: ['slip'] }).includes('encinc'));
  assert.ok(!best('joint').includes('encinc') && best('joint', { troubles: [] })[0] === 'encinc');
  assert.deepEqual(best('course'), ['fog']);
  assert.equal(best('field')[0], 'rtk');
  assert.ok(best('field', { from: 3 }).includes('gnss'));
  assert.equal(best('depth')[0], 'depth');
  assert.equal(best('seabed', { troubles: ['fog'] })[0], 'dvl');
  assert.ok(best('murky').includes('sonar360') && !best('murky').includes('lidar2'));
  assert.deepEqual(best('murky', { budget: 3 }), ['altimeter']);
  assert.equal(best('egg')[0], 'fsr');
  assert.equal(best('jam')[0], 'current');
  assert.equal(best('hover')[0], 'flow');
  assert.equal(best('smoke')[0], 'thermal');
});

test('a wall beats every wish', () => {
  const lidar = sensors.find((s) => s.id === 'lidar2')!;
  assert.match(wall(lidar, jobs.glass!.job)!, /glass/);
  assert.match(wall(lidar, { ...jobs.map!.job, where: 'water', troubles: [] })!, /under water/);
  assert.equal(score(lidar, { exact: 0, fast: 0, light: 0, tough: 0, easy: 0, cheap: 0 }), 0);
});

test('both missions can be solved, and not by buying everything', () => {
  for (const m of Object.values(missions)) {
    const all = m.parts.map((p) => p.id);
    assert.equal(suite(m, all).works, false);
    const works = Array.from({ length: 2 ** all.length }, (_, i) => all.filter((_, k) => (i >> k) & 1)).filter((x) => suite(m, x).works);
    assert.ok(works.length, m.name);
  }
});

test('sound and light', () => {
  close(soundInAir(20), 343.2, 0.3);
  close(soundInWater(15, 35, 0), 1506, 2);
  close(soundInWater(20, 0, 0), 1481, 5);
  close(echoTime(1, 343) * 1e6, 5831, 2);
  close(echoTime(1, 299_792_458) * 1e9, 6.67, 0.01);
});

test('sampling, steps and beams', () => {
  close(aliasOf(9, 10), 1, 1e-9);
  close(aliasOf(3, 10), 3, 1e-9);
  assert.equal(adc(5, 5, 10), 1023);
  assert.equal(adc(2.5, 5, 10), 512);
  close(pointsOn(0.04, 2, 1), 1.146, 0.01);
});

test('answers of a sensor', () => {
  const clean = { gain: 1, offset: 0, curve: 0, gap: 0, dead: 0, full: 1 };
  assert.equal(answer(0.4, clean), 0.4);
  assert.ok(answer(0.5, { ...clean, gap: 0.05 }, -1) > answer(0.5, { ...clean, gap: 0.05 }, 1));
  assert.equal(answer(0.9, { ...clean, full: 0.7 }), 0.7);
  const { gain, offset } = twoPoint([12, 92], [10, 100]);
  close(gain * 52 + offset, 55, 1e-9);
  const fit = fitLine([0, 1, 2, 3], [1, 3, 5, 7]);
  close(fit.gain, 2, 1e-9);
  close(fit.offset, 1, 1e-9);
  close(fit.rms, 0, 1e-9);
});

test('depth, drift, fusion and wires', () => {
  close(depthOf(pressureAt(12, 101_325, 1025), 101_325, 1025), 12, 1e-9);
  close(drifts.accelerometer(60, 1), 17.7, 0.1);
  const j = join(10, 2, 20, 1);
  close(j.value, 18, 1e-9);
  assert.ok(j.sigma < 1);
  assert.ok(busLoad('i2c', 14, 1000) < 1 && busLoad('uart', 14, 1000) > 1);
  assert.ok(busLoad('usb', 640 * 480 * 2, 30) < 0.1 && busLoad('can', 640 * 480 * 2, 30) > 1);
});
