import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildOutline, outlineProblems, type ModuleFile, type TopicFile } from '../../src/lib/robotics/outline.ts';

const module = (over: Partial<ModuleFile> = {}): ModuleFile => ({
  slug: 'vision',
  title: 'Vision',
  summary: '',
  order: 1,
  part: 'camera',
  topics: [
    { slug: 'lens', videos: [] },
    { slug: 'later', title: 'Later', videos: [{ title: 'v', url: 'https://example.com' }] },
  ],
  ...over,
});
const lens: TopicFile = { slug: 'lens', title: 'Lenses', summary: 's', minutes: 5, videos: [], draft: false };

test('a good outline has no problems', () => assert.deepEqual(outlineProblems([module()], [lens]), []));

test('every mistake in the files is reported by name', () => {
  assert.match(outlineProblems([module()], [])[0]!, /"lens" in "vision" has no folder/);
  assert.match(outlineProblems([module()], [lens, { ...lens, slug: 'lost' }])[0]!, /"lost" has a folder but no module/);
  const twin = module({ slug: 'other', topics: [{ slug: 'lens', videos: [] }] });
  const problems = outlineProblems([module(), twin], [lens]).join('\n');
  assert.match(problems, /both have order 1/);
  assert.match(problems, /"lens" is listed in both "vision" and "other"/);
  const clash = module({ topics: [{ slug: 'vision', title: 'x', videos: [] }] });
  assert.match(outlineProblems([clash], [])[0]!, /share one address/);
});

test('modules are ordered, and a written topic brings its own title', () => {
  const second = module({ slug: 'b', order: 2, topics: [{ slug: 'z', title: 'Z', videos: [] }] });
  const [first] = buildOutline([second, module()], [lens]);
  assert.equal(first!.slug, 'vision');
  assert.deepEqual(first!.topics.map((t) => [t.title, t.written]), [['Lenses', true], ['Later', false]]);
  assert.equal(first!.topics[1]!.videos.length, 1);
});

test('our own video comes from the topic, or from the module file while the topic is planned', () => {
  const planned = module({ video: 'm', topics: [{ slug: 'lens', video: 'old', videos: [] }, { slug: 'later', title: 'Later', video: 'l', videos: [] }] });
  const [first] = buildOutline([planned], [{ ...lens, video: 'new' }]);
  assert.equal(first!.video, 'm');
  assert.deepEqual(first!.topics.map((t) => t.video), ['new', 'l']);
});

test('a draft topic counts as planned unless drafts are shown', () => {
  const draft = { ...lens, draft: true };
  assert.equal(buildOutline([module()], [draft])[0]!.topics[0]!.written, false);
  assert.equal(buildOutline([module()], [draft], true)[0]!.topics[0]!.written, true);
});
