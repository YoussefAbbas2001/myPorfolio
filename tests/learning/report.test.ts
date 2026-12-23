import { test } from 'node:test';
import assert from 'node:assert/strict';
import { belongsTo, buildReport, type CatalogCourse } from '../../src/lib/learning/report.ts';

const course: CatalogCourse = {
  id: 'egx',
  title: 'EGX',
  home: ['/learn/egx', '/learn/egx/en', '/learn/egx/ar'],
  languages: { '/learn/egx/en': 'English', '/learn/egx/ar': 'Arabic' },
  units: [
    {
      id: 'meet-the-egx',
      number: 1,
      title: 'Meet the EGX',
      paths: ['/learn/egx/en/meet-the-egx', '/learn/egx/ar/meet-the-egx'],
      questions: [
        { id: 'q1', text: 'What is a share?', kind: 'quiz' },
        { id: 'q2', text: 'Who runs the EGX?', kind: 'quiz' },
        { id: 'c1', text: 'A check', kind: 'check' },
      ],
    },
    { id: 'first-order', number: 2, title: 'Your first order', paths: ['/learn/egx/en/first-order'], questions: [] },
  ],
  extras: [{ id: 'final-quiz', title: 'Final quiz', paths: ['/learn/egx/en/final-quiz'], questions: [{ id: 'meet-the-egx.q1', text: 'What is a share?', kind: 'quiz' }] }],
};

const counts = [
  { path: '/learn/egx/en/', count: 30 },
  { path: '/learn/egx/en/meet-the-egx/', count: 20 },
  { path: '/learn/egx/ar/meet-the-egx', count: 5 },
  { path: '/learn/egx/en/first-order', count: 8 },
  { path: 'learn/egx/meet-the-egx/read/50', count: 18 },
  { path: 'learn/egx/meet-the-egx/read/100', count: 12 },
  { path: 'learn/egx/meet-the-egx/start', count: 10 },
  { path: 'learn/egx/meet-the-egx/quiz/q1/right', count: 9 },
  { path: 'learn/egx/meet-the-egx/quiz/q1/wrong', count: 1 },
  { path: 'learn/egx/meet-the-egx/quiz/q2/right', count: 2 },
  { path: 'learn/egx/meet-the-egx/quiz/q2/wrong', count: 6 },
  { path: 'learn/egx/meet-the-egx/check/c1/right', count: 4 },
  { path: 'learn/egx/meet-the-egx/score/2-of-2', count: 2 },
  { path: 'learn/egx/meet-the-egx/score/1-of-2', count: 6 },
  { path: 'learn/egx/meet-the-egx/retry', count: 3 },
  { path: 'learn/egx/meet-the-egx/done', count: 7 },
  { path: 'learn/egx/meet-the-egx/figure/price-lab', count: 11 },
  { path: 'learn/egx/final-quiz/quiz/meet-the-egx.q1/wrong', count: 3 },
  { path: 'learn/egx/final-quiz/score/10-of-15', count: 2 },
  { path: 'learn/egx/old-chapter/done', count: 1 },
  { path: 'learn/robotics/choosing-a-camera/done', count: 50 },
];

test('builds the funnel of each chapter', () => {
  const r = buildReport(course, counts);
  const u = r.units[0]!;
  assert.equal(r.homeVisitors, 30);
  assert.equal(u.visitors, 25); // both languages, trailing slash ignored
  assert.equal(u.read[50], 18);
  assert.equal(u.read[100], 12);
  assert.equal(u.quizStarted, 10);
  assert.equal(u.quizFinished, 8);
  assert.equal(u.done, 7);
  assert.equal(u.retries, 3);
  assert.deepEqual(u.figures, [{ name: 'price-lab', count: 11 }]);
  assert.equal(r.unitVisits, 33);
});

test('quiz results per question, score spread and averages', () => {
  const r = buildReport(course, counts);
  const u = r.units[0]!;
  const q2 = u.questions.find((q) => q.id === 'q2')!;
  assert.equal(q2.accuracy, 25);
  assert.equal(q2.text, 'Who runs the EGX?');
  assert.deepEqual(u.scores, [{ score: 1, total: 2, count: 6 }, { score: 2, total: 2, count: 2 }]);
  assert.equal(u.averageScore, 63); // (6×50% + 2×100%) / 8
  assert.equal(r.quizFinishes, 10);
  assert.equal(r.averageScore, Math.round(((6 * 0.5 + 2 * 1 + 2 * (10 / 15)) / 10) * 100));
  assert.deepEqual(r.hardest.slice(0, 2).map((q) => q.id), ['meet-the-egx.q1', 'q2'], 'lowest accuracy first, final quiz included');
  assert.ok(r.hardest.every((q) => q.right + q.wrong >= 3), 'questions with fewer than 3 answers are left out');
  assert.equal(r.extras[0]!.questions[0]!.wrong, 3);
});

test('languages, unknown units and other courses', () => {
  const r = buildReport(course, counts);
  assert.deepEqual(r.languages, [
    { label: 'English', count: 28 + 30 },
    { label: 'Arabic', count: 5 },
  ]);
  assert.deepEqual(r.unknown, [{ path: 'learn/egx/old-chapter/done', count: 1 }]);
  assert.ok(!r.units.some((u) => u.done === 50), 'robotics events stay out of the EGX report');
  assert.ok(belongsTo(course, 'learn/egx/meet-the-egx/done'));
  assert.ok(belongsTo(course, '/learn/egx/ar/anything'));
  assert.ok(!belongsTo(course, 'learn/robotics/x/done'));
  assert.ok(!belongsTo(course, '/books'));
});

test('an empty period gives zeros, not errors', () => {
  const r = buildReport(course, []);
  assert.equal(r.averageScore, null);
  assert.equal(r.accuracy, null);
  assert.equal(r.units[0]!.questions[0]!.accuracy, null);
});
