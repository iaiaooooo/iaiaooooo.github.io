// Palette contrast, the `dark` default and the generated CSS, on the ten palettes shipped at the reveal.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contrast } from './oklab.ts';
import { checkPalette, evening, isDark, paletteCss, pens, pools, type PaletteIn } from './palette.ts';

const arduino: PaletteIn = { name: 'arduino', bg: '#008184', on: '#FFFFFF', a1: '#F3C75F', mark: '#F7D060' };
const others: PaletteIn[] = [
  { name: 'platti', bg: '#F093B5', on: 'ink', a1: '#265649', a2: 'paper', mark: '#265649', pool: true },
  { name: 'lettering', bg: '#96D4EC', on: '#1F1C1A', a1: '#E4442D', a2: '#25456A', mark: '#25456A', pool: true },
  { name: 'verde', bg: '#2B6A56', on: '#FBFAF7', a1: '#F093B5', mark: '#FBFAF7', pool: true },
  { name: 'arancio', bg: '#E1A164', on: '#1F1C1A', a1: '#25456A', mark: '#25456A', pool: true },
  { name: 'kraft', bg: '#C58A5B', on: '#1F1C1A', a1: '#4E2A5A', mark: '#1F1C1A', pool: true },
  { name: 'vetrina', bg: '#552C69', on: '#FBFAF7', a1: '#DBC600', mark: '#DBC600', pool: true },
  { name: 'notte', bg: '#141210', on: '#EDE6D6', a1: '#96D4EC', a2: '#E1A164', mark: '#96D4EC', pool: true, eve: { sheet: '#2D2A27' } },
  { name: 'limoni', bg: '#EEE392', on: '#1F1C1A', a1: '#6E5A00', a2: '#25456A', mark: '#6E5A00' },
  { name: 'fragola', bg: '#A62B2D', on: '#F2ECDB', a1: '#2E2C2C', a2: '#F2ECDB', mark: '#F2ECDB', eve: { sheet: '#5A3430', mark: '#EDE6D6' } },
];

test('Arduino fails with the old values, by the margins found on day one', () => {
  const [on, mark] = checkPalette({ ...arduino, on: '#FBFAF7', mark: '#F3C75F' });
  assert.deepEqual([on.args.field, on.args.ratio, mark.args.field, mark.args.ratio], ['on', 4.498, 'mark', 2.939]);
  assert.equal(on.key, 'palette.contrast');
  assert.ok(contrast(String(on.args.suggest), '#008184') >= 4.5 && contrast(String(mark.args.suggest), '#008184') >= 3);
});

test('Arduino passes with mark #F7D060 on #FFFFFF', () => assert.deepEqual(checkPalette(arduino), []));

test('the other nine palettes pass in light and evening', () => {
  for (const p of others) assert.deepEqual(checkPalette(p), [], p.name);
});

test('an evening mark or sheet that is too weak is reported', () => {
  const weak = { name: 'x', bg: '#E4D9B0', on: '#1F1C1A', a1: '#25456A', mark: '#1F1C1A', eve: { mark: '#6A6040', sheet: '#CCCCCC' } };
  const found = checkPalette(weak).map((p) => `${p.args.field}/${p.args.scheme}`);
  assert.deepEqual(found, ['mark/evening', 'sheet/evening', 'sheet/evening', 'sheet/evening']);
});

test('a colour that is not a hex is an error, not a crash', () => {
  assert.equal(checkPalette({ ...arduino, mark: 'gold' })[0].key, 'palette.color');
});

test('dark by default: Y <= 0.18 and C <= 0.12 (fragola is out by its chroma)', () => {
  const dark = [...others, arduino].filter((p) => isDark(p.bg)).map((p) => p.name);
  assert.deepEqual(dark, ['verde', 'vetrina', 'notte', 'arduino']);
  assert.deepEqual(pools([...others, arduino]).dark, ['verde', 'vetrina', 'notte']);
});

test('evening dims light grounds to 34% and leaves dark ones alone', () => {
  assert.equal(evening(others[0]).bg, '#563A42');
  assert.equal(evening(others[2]).bg, '#2B6A56');
});

test('the CSS keeps the dark-scheme rules of the mockup', () => {
  const css = paletteCss([...others, arduino]).split('\n');
  assert.ok(css.includes('[data-palette="platti"] { --bg: #F093B5; --on: var(--ink); --a1: #265649; --a2: var(--paper); --mark: #265649; }'));
  assert.ok(css.includes('[data-scheme="dark"][data-palette="fragola"] { --bg: color-mix(in oklab, #A62B2D 34%, #141210); --on: #EDE6D6; --a1: #A62B2D; --a2: var(--paper); --mark: #EDE6D6; --sheet: #5A3430; }'));
  assert.ok(css.includes('[data-scheme="dark"][data-palette="arduino"] { --sheet: color-mix(in oklab, var(--bg) 50%, #1E1B18); }'));
});

test('the draw mode pens: platti by day, and 2-4 pens that show on every cloth', () => {
  const all = [...others, arduino];
  assert.deepEqual(pens(others[0], all, 'light'), ['#265649', '#A62B2D', '#FBFAF7', '#1F1C1A']);
  for (const p of all) {
    for (const s of ['light', 'evening'] as const) {
      const list = pens(p, all, s);
      const bg = s === 'light' ? p.bg : evening(p).bg;
      assert.ok(list.length >= 2 && list.length <= 4, `${p.name} ${s}: ${list}`);
      assert.ok(list.every((c) => contrast(c, bg) >= 2), `${p.name} ${s}: ${list}`);
    }
  }
});
