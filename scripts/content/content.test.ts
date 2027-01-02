// The loader and the build: Markdown subset, draft rules, lede, the order of content/ordine.txt, timeline fields.
import assert from 'node:assert/strict';
import test from 'node:test';
import type { Project } from '../../src/content.ts';
import { build, type Manifest } from './build.ts';
import { png, project, tree } from './fixture.ts';
import { loadContent } from './load.ts';
import { inline } from './prose.ts';
import { imageRefs } from './refs.ts';

const resolve = (h: string) => (h.startsWith('https:') ? { href: h, external: true } : h.startsWith('project:') ? { href: `/work/${h.slice(8)}/`, external: false } : undefined);
const pictures = (p: Project) => [p.cover, ...p.blocks.flatMap((b) => (b.t === 'image' ? [b.image] : b.t === 'grid' ? b.items.map((i) => i.image) : b.images))];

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

test('the order of content/ordine.txt; a project left out goes after the others, alphabetically', () => {
  const files = (title: string) => Object.fromEntries(['cover', 'a', 'b'].map((n) => [`projects/${title}/${n}.png`, png(title + n)]));
  const extra = (title: string) => ({ [`projects/${title}/progetto.txt`]: project().replace('title: Menu', `title: ${title}`), ...files(title) });
  const over = { ...extra('zeta'), ...extra('alfa'), ...extra('beta'), 'ordine.txt': 'beta\nmenu\nLab Notes\n' };
  assert.deepEqual(make(over, true).content.projects.map((p) => p.slug), ['beta', 'menu', 'lab-notes', 'alfa', 'zeta']);
});

test('the hero: field puts images on the home table, in page order; always is kept', () => {
  const page = project().replace('draft: false', 'hero: b.png, always cover.png\ndraft: false');
  const art = make({ 'projects/menu/progetto.txt': page }).content.tableArt;
  assert.deepEqual(art.map((a) => [a.slug, a.image.key.split('/').pop(), a.always]), [['menu', 'cover.png', true], ['menu', 'b.png', undefined]]);
});

test('production: draft images are not listed, staging lists them', () => {
  assert.equal(make().refs.some((r) => r.key.includes('Lab Notes')), false);
  assert.equal(make({}, true).refs.some((r) => r.key.includes('Lab Notes')), true);
});

test('the sheet beside the cover, a post-it beside an image; lines, lists and checklists keep their shape', () => {
  const sheet = make().content.projects[0].opening;
  assert.deepEqual([sheet?.title, sheet?.blocks.map((b) => b.t)], [undefined, ['p', 'p']]);
  const cover = '--- cover\ncover.png\nlabel: Art direction: Someone\nlabel: [A studio](https://e.org)\nsheet:\nLine one.\nLine two.\n---';
  const box = '--- image\na.png\nnote: The box\nFour editions.\n- **Spring:** pastries\n- Summer\n\n- [x] observe\n- [ ] simplify\n---';
  const p = make({ 'projects/menu/progetto.txt': `title: M\nkind: K\ntech: digital\ndraft: false\n\n${cover}\n\n${box}\n` }).content.projects[0];
  assert.deepEqual(p.opening?.blocks, [{ t: 'p', lines: [[{ t: 'text', v: 'Line one.' }], [{ t: 'text', v: 'Line two.' }]] }]);
  const [first] = p.blocks;
  assert.equal(first.t === 'image' && first.note?.title, 'The box');
  const [para, list, check] = first.t === 'image' ? first.note!.blocks : [];
  assert.equal(para.t, 'p');
  assert.deepEqual(list.t === 'list' && list.items[0][0], { t: 'strong', c: [{ t: 'text', v: 'Spring:' }] });
  assert.deepEqual(check.t === 'check' && check.items.map((i) => i.done), [true, false]);
  assert.deepEqual(p.credits[0], { role: 'Art direction', name: [{ t: 'text', v: 'Someone' }] });
  assert.equal(p.credits[1].role, undefined); // the colon of https: is not a role
});

test('alt falls back to the label under the image, then to "<title>, image N of M"; the cover says what it is', () => {
  const [cover, a, b] = pictures(make().content.projects[0]);
  assert.equal(a.alt, 'First one');
  assert.equal(b.alt, 'Menu, image 2 of 2');
  assert.equal(cover.alt, 'Menu: patterns');
});

test('the blocks in her order; a draft that breaks the rules is still drawn (an empty block is left out, a group of one is an image)', () => {
  const sheets = Object.fromEntries(['p1', 'p2', 'p3', 'p4', 'p5'].map((n) => [`projects/menu/${n}.png`, png(n)]));
  const shape = (draft: boolean, blocks: string) =>
    make({ ...sheets, 'projects/menu/progetto.txt': `title: M\nkind: K\ntech: digital\ndraft: ${draft}\n\n--- cover\ncover.png\n---\n\n${blocks}` }, true)
      .content.projects.find((p) => p.title === 'M')!
      .blocks.map((b) => (b.t === 'section' ? `section:${b.title}:${b.images.length}` : b.t === 'group' ? `group:${b.images.length}:${b.label}:${b.note?.title}` : b.t === 'grid' ? `grid:${b.items.map((i) => `${i.caption?.title}=${i.caption?.text.map((x) => (x.t === 'text' ? x.v : '')).join('')}`).join('|')}:${b.note?.title}` : `image:${b.label}`));
  const page = '--- group\np1.png\np2.png\nlabel: Two\nnote: N\nx\n---\n\n--- image\na.png\nlabel: Caption\n---\n\n--- section Sketches\np3.png\np4.png\np5.png\nb.png\n---\n';
  assert.deepEqual(shape(false, page), ['group:2:Two:N', 'image:Caption', 'section:Sketches:4']);
  assert.deepEqual(shape(false, '--- grid\np1.png: Alt\nlabel: Balengu: odd, silly\n\np2.png\nlabel: Plain\nnote: N\nx\n---\n'), ['grid:Balengu=odd, silly|undefined=Plain:N']);
  assert.deepEqual(shape(true, '--- group\np1.png\n---\n\n--- image\n---\n\n--- section\np2.png\n---\n'), ['image:undefined', 'section::1']);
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
