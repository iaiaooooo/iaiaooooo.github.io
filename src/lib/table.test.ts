// The table layout: the seed reproduces a visit, and no piece ever lands on the title, the hint or a margin blocker.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ImageRef, TableArt } from '../content.ts';
import { deal, hits, type Rect, type ShapePlan } from './deal.ts';
import { rng } from './rng.ts';
import { scatter } from './scatter.ts';

const image = (w: number, h: number, video = false): ImageRef => ({
  key: 'k',
  id: 'id',
  w,
  h,
  ws: [480],
  color: '#000',
  alt: '',
  ...(video ? { video: { mp4: '/v.mp4' } } : {}),
});
const art: TableArt[] = [
  [998, 1000],
  [1000, 1000],
  [1000, 857],
  [1000, 711],
  [892, 1000],
  [750, 1000],
  [1000, 750],
].map(([w, h], i) => ({ slug: 'p' + i, image: image(w, h) }));

// Title sheet, hint and marker as the browser measures them (rotation included), grown by the 16 px the table adds. The table is
// one screen under the 76 px header; a desktop table is at most 1440 wide. A short phone has room for the title alone.
const grow = (l: number, t: number, r: number, b: number, pad = 16): Rect => ({ l: l - pad, t: t - pad, r: r + pad, b: b + pad });
const VIEWPORTS = [
  { name: 'phone 390x664', W: 390, H: 588, narrow: true, blocked: [grow(14, 25, 376, 357), grow(16, 376, 374, 427), grow(283, 431, 381, 459)] },
  { name: 'tablet 768x950', W: 768, H: 874, narrow: true, blocked: [grow(28, 32, 740, 390), grow(31, 407, 474, 458), grow(384, 462, 481, 490)] },
  { name: 'laptop 1280x640', W: 1280, H: 564, narrow: false, blocked: [grow(47, 39, 655, 438), grow(51, 454, 495, 504), grow(364, 506, 506, 551)] },
  { name: 'desktop 1920x1004', W: 1440, H: 928, narrow: false, blocked: [grow(51, 64, 661, 582), grow(56, 598, 500, 648), grow(368, 650, 511, 695)] },
  { name: 'short phone 375x553', W: 375, H: 477, narrow: true, full: true, blocked: [grow(14, 22, 361, 353), grow(16, 373, 359, 424), grow(268, 428, 366, 456)] },
];

test('rng is deterministic per seed and key', () => {
  const draw = (seed: number, key: string) => Array.from({ length: 8 }, rng(seed, key).f);
  assert.deepEqual(draw(42, 'table'), draw(42, 'table'));
  assert.notDeepEqual(draw(42, 'table'), draw(43, 'table'));
  assert.notDeepEqual(draw(42, 'table'), draw(42, 'brand'));
  for (const x of draw(7, 'range')) assert.ok(x >= 0 && x < 1);
});

test('deal never covers the title or the hint, stays on the table and places the swatch wherever there is room', () => {
  for (const vp of VIEWPORTS) {
    for (let seed = 1; seed <= 500; seed++) {
      const plan = deal({ ...vp, seed, art });
      const where = `${vp.name}, seed ${seed}`;
      assert.equal(plan.filter((p) => p.kind === 'swatch').length, 'full' in vp ? 0 : 1, `swatch: ${where}`);
      for (const p of plan) {
        assert.ok(!vp.blocked.some(hits(p.x, p.y, p.w, p.h)), `${p.id} on the title or hint: ${where}`);
        assert.ok(p.x >= 0 && p.y >= 0 && p.x + p.w <= vp.W && p.y + p.h <= vp.H, `${p.id} off the table: ${where}`);
      }
    }
  }
});

test('an image marked always is on the table at every visit; a video is not, unless it is marked', () => {
  const loop = { slug: 'umbrella', image: image(1000, 711, true) };
  const prints = (seed: number, extra: TableArt[]) => deal({ ...VIEWPORTS[3], seed, art: [...art, ...extra] }).filter((p) => p.kind === 'print');
  for (let seed = 1; seed <= 50; seed++) assert.ok(prints(seed, [{ ...loop, always: true }]).some((p) => p.slug === 'umbrella'), `seed ${seed}`);
  assert.ok([...Array(50).keys()].some((s) => !prints(s + 1, [loop]).some((p) => p.slug === 'umbrella')), 'a video without always is dealt at random');
});

test('a table is never all paper: some shape is in a1, and a tile always draws in a1', () => {
  for (const vp of VIEWPORTS) {
    for (let seed = 1; seed <= 500; seed++) {
      const shapes = deal({ ...vp, seed, art }).filter((p): p is ShapePlan => p.kind === 'cut' || p.kind === 'tile');
      const where = `${vp.name}, seed ${seed}`;
      if (shapes.length) assert.ok(shapes.some((p) => p.c1 === 'var(--a1)'), `all paper: ${where}`);
      for (const p of shapes) if (p.kind === 'tile') assert.equal(p.c1, 'var(--a1)', `blank tile: ${where}`);
    }
  }
});

test('the same seed gives the same table', () => {
  for (const vp of VIEWPORTS) assert.deepEqual(deal({ ...vp, seed: 1234, art }), deal({ ...vp, seed: 1234, art }));
  assert.notDeepEqual(deal({ ...VIEWPORTS[2], seed: 1, art }), deal({ ...VIEWPORTS[2], seed: 2, art }));
});

test('scatter never overlaps a blocker or another piece, and never exceeds its count', () => {
  const blockers: Rect[] = [
    { l: 0, t: 0, r: 900, b: 180 },
    { l: 100, t: 260, r: 1100, b: 900 },
    { l: 1180, t: 400, r: 1400, b: 520 },
  ];
  for (let seed = 1; seed <= 500; seed++) {
    const count = 1 + (seed % 3);
    const made = scatter({ W: 1400, H: 1000, blockers, count, seed, key: 'work', narrow: false });
    assert.ok(made.length <= count, `seed ${seed}: ${made.length} > ${count}`);
    made.forEach((p, i) => {
      assert.ok(!blockers.some(hits(p.x, p.y, p.w, p.h)), `seed ${seed}: ${p.id} on a blocker`);
      for (const q of made.slice(i + 1)) assert.ok(!hits(p.x, p.y, p.w, p.h)({ l: q.x, t: q.y, r: q.x + q.w, b: q.y + q.h }), `seed ${seed}: overlap`);
    });
  }
  assert.ok(scatter({ W: 1400, H: 1000, blockers, count: 3, seed: 9, key: 'k', narrow: true }).length > 0, 'room left but nothing placed');
});
