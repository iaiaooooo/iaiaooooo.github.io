// The loader and the build: Markdown subset, draft rules, lede, order, timeline fields.
import assert from 'node:assert/strict';
import test from 'node:test';
import type { Project } from '../../src/content.ts';
import { build, type Manifest } from './build.ts';
import { png, tree } from './fixture.ts';
import { loadContent } from './load.ts';
import { inline } from './prose.ts';
import { imageRefs } from './refs.ts';

const resolve = (h: string) => (h.startsWith('https:') ? { href: h, external: true } : h.startsWith('project:') ? { href: `/work/${h.slice(8)}/`, external: false } : undefined);
const pictures = (p: Project) => [p.cover, ...p.blocks.flatMap((b) => (b.t === 'image' ? [b.image] : b.images))];

function make(over: Record<string, string | Buffer | null> = {}, staging = false) {
  const root = tree(over);
  const loaded = loadContent(root);
  assert.deepEqual(loaded.problems.filter((p) => p.level === 'error'), []);
  const refs = imageRefs(loaded, root, staging);
  const manifest: Manifest = Object.fromEntries(refs.filter((r) => !r.url).map((r, i) => [r.key, { id: `id${i}`, w: 100, h: 50, ws: [480], color: '#fff' }]));
  return { content: build(loaded, manifest, staging, new Date('2031-05-05')), refs };
}

test('prose: em, strong and links become a tree; an unknown link keeps its text', () => {
  const t = inline('a **b *c*** [x](https://e.org) [y](project:menu) [z](ftp://no) \\*', resolve);
  assert.deepEqual(t[1], { t: 'strong', c: [{ t: 'text', v: 'b ' }, { t: 'em', c: [{ t: 'text', v: 'c' }] }] });
  assert.deepEqual(t[3], { t: 'link', href: 'https://e.org', external: true, c: [{ t: 'text', v: 'x' }] });
  assert.equal((t[5] as { href: string }).href, '/work/menu/');
  assert.deepEqual(t.slice(6), [{ t: 'text', v: ' ' }, { t: 'text', v: 'z' }, { t: 'text', v: ' *' }]);
});

test('production removes a draft project, staging keeps it with its flag', () => {
  assert.deepEqual(make().content.projects.map((p) => p.slug), ['menu']);
  const staging = make({}, true).content;
  assert.deepEqual(staging.projects.map((p) => [p.slug, p.draft]), [['lab-notes', true], ['menu', false]]); // the slug comes from "Lab Notes"
});

test('production: draft images are not listed, staging lists them', () => {
  assert.equal(make().refs.some((r) => r.key.includes('Lab Notes')), false);
  assert.equal(make({}, true).refs.some((r) => r.key.includes('Lab Notes')), true);
});

test('a text without titles is the sheet beside the cover; "## title" starts a post-it; lines, lists and checklists keep their shape', () => {
  const sheet = make().content.projects[0].opening;
  assert.deepEqual([sheet?.sheet, sheet?.title, sheet?.blocks.map((b) => b.t)], [true, undefined, ['p', 'p']]);
  const body = 'Opening, line one.\nLine two.\n\n## The box\nFour editions.\n- **Spring:** pastries\n- Summer\n\n- [x] observe\n- [ ] simplify\n';
  const p = make({ 'projects/menu/index.md': '---\ntitle: M\nkind: K\ntech: [digital]\ndraft: false\ncover: cover.png\nfinished: [a.png]\ncredits: ["Art direction: Someone", "[A studio](https://e.org)"]\n---\n' + body }).content.projects[0];
  assert.deepEqual([p.opening?.sheet, p.opening?.title], [false, undefined]); // beside a titled note, the first text is a post-it too
  assert.deepEqual(p.opening?.blocks, [{ t: 'p', lines: [[{ t: 'text', v: 'Opening, line one.' }], [{ t: 'text', v: 'Line two.' }]] }]);
  const [first] = p.blocks;
  assert.equal(first.t === 'image' && first.note?.title, 'The box');
  const [para, list, check] = first.t === 'image' ? first.note!.blocks : [];
  assert.equal(para.t, 'p');
  assert.deepEqual(list.t === 'list' && list.items[0][0], { t: 'strong', c: [{ t: 'text', v: 'Spring:' }] });
  assert.deepEqual(check.t === 'check' && check.items.map((i) => i.done), [true, false]);
  assert.deepEqual(p.credits[0], { role: 'Art direction', name: [{ t: 'text', v: 'Someone' }] });
  assert.equal(p.credits[1].role, undefined); // the colon of https: is not a role
});

test('alt falls back to the caption, then to "<title>, image N of M"; the cover says what it is', () => {
  const [cover, a, b] = pictures(make().content.projects[0]);
  assert.equal(a.alt, 'First one');
  assert.equal(b.alt, 'Menu, image 2 of 2');
  assert.equal(cover.alt, 'Menu: patterns');
});

test('index.md as blocks: post-its beside the finished images in order; 4 process images make a section, fewer join the plates', () => {
  const sheets = Object.fromEntries(['p1', 'p2', 'p3', 'p4'].map((n) => [`projects/menu/${n}.png`, png(n)]));
  const page = (process: string) =>
    make({ ...sheets, 'projects/menu/index.md': `---\ntitle: M\nkind: K\ntech: [digital]\ndraft: false\ncover: cover.png\nfinished: [a.png, b.png]\n${process}---\n## One\nx\n\n## Two\ny\n` }).content.projects[0];
  const shape = (p: Project) => [p.opening?.title, ...p.blocks.map((x) => (x.t === 'section' ? `${x.title} ${x.images.length}` : x.t === 'image' ? (x.note?.title ?? 'image') : 'group'))];
  assert.deepEqual(shape(page('process: [p1.png, p2.png, p3.png, p4.png]\nprocessTitle: Variants\n')), ['One', 'Two', 'image', 'Variants 4']);
  assert.deepEqual(shape(page('process: [p1.png, p2.png, p3.png, p4.png]\n')), ['One', 'Two', 'image', 'workTable 4']); // the label of the fixture
  assert.deepEqual(shape(page('process: [p1.png, p2.png]\n')), ['One', 'Two', 'image', 'image', 'image']);
});

test('timeline: newest first, dates derived, one current job, a draft entry loses its pull tab in production', () => {
  const prod = make().content.timeline;
  assert.deepEqual(prod.map((e) => [e.when, e.now]), [['2023 → now', true], ['2022 – 2023', false], ['2019 – 2022', false]]);
  assert.equal(prod[0].more, undefined);
  assert.equal(prod[0].see, undefined);
  assert.equal(prod[2].more?.length, 3); // "Learned *things*."
  const staging = make({}, true).content.timeline;
  assert.equal(staging[0].see?.href, '/work/menu/');
  assert.equal(staging[0].href, '/work/menu/');
});

test('site: tokens are filled, lines are split, the postcard badge is staging only', () => {
  const prod = make().content.site;
  assert.equal(prod.hero.hintLink, 'scroll for 1 works');
  assert.equal(prod.contact.colophon, '© 2031 Name');
  assert.deepEqual(prod.hero.title, ['Hello!', "I'm here."]);
  assert.equal(prod.contact.draft, false);
  assert.equal(make({}, true).content.site.contact.draft, true);
  assert.equal(prod.meta.url, 'https://example.org');
});
