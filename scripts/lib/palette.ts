// Palette rules: contrast checks (light and evening), the default for `dark`, the draw mode's pens and the generated CSS.
import { chroma, contrast, luminance, mix, nudge, rgb, toLab } from './oklab.ts';
import type { Problem } from '../content/problem.ts';

export type PaletteIn = {
  name: string;
  bg: string;
  on: string;
  a1: string;
  a2?: string;
  mark: string;
  pool?: boolean;
  dark?: boolean;
  eve?: { sheet?: string; mark?: string };
};

// Evening constants, shared with the CSS and with the mockup.
const DIM = 34; // % of the ground that survives in a dimmed evening ground
const NIGHT = '#141210';
const CHALK = '#EDE6D6'; // text and sheet ink in the evening
const SHEET_BASE = '#1E1B18';
const TOKENS: Record<string, string> = { paper: '#FBFAF7', ink: '#1F1C1A' };
const TEXT = 4.5;
const MARK = 3;

const solve = (c: string) => TOKENS[c.replace(/^var\(--(\w+)\)$/, '$1')] ?? c; // 'ink', 'var(--ink)' or a hex
export const isDark = (bg: string) => luminance(bg) <= 0.18 && chroma(bg) <= 0.12;
const hasDark = (p: PaletteIn) => p.dark ?? isDark(p.bg);

// What the table looks like after dusk: the same colours the generated CSS asks the browser to compute.
export function evening(p: PaletteIn) {
  if (hasDark(p)) {
    return { bg: p.bg, on: solve(p.on), a1: solve(p.a1), mark: solve(p.mark), sheet: p.eve?.sheet ?? mix(p.bg, 50, SHEET_BASE) };
  }
  const dim = mix(p.bg, DIM, NIGHT);
  return { bg: dim, on: CHALK, a1: p.bg, mark: p.eve?.mark ?? p.bg, sheet: p.eve?.sheet ?? mix(dim, 50, SHEET_BASE) };
}

const FILE = 'content/palettes.json';
const round = (n: number) => Math.round(n * 1000) / 1000;

export function checkPalette(p: PaletteIn): Problem[] {
  const out: Problem[] = [];
  const bad = (field: string, value: string) =>
    out.push({ level: 'error', file: FILE, path: `${p.name}.${field}`, key: 'palette.color', args: { name: p.name, field, value } });
  if (!rgb(p.bg)) bad('bg', p.bg);
  for (const f of ['on', 'a1', 'mark'] as const) if (!rgb(solve(p[f]))) bad(f, p[f]);
  for (const f of ['sheet', 'mark'] as const) if (p.eve?.[f] && !rgb(p.eve[f])) bad('eve.' + f, p.eve[f]);
  if (out.length) return out;

  const check = (field: string, scheme: 'light' | 'evening', fg: string, bg: string, min: number, fixable = true) => {
    const ratio = contrast(fg, bg);
    if (ratio >= min) return;
    const suggest = fixable ? nudge(fg, bg, min) : undefined;
    out.push({ level: 'error', file: FILE, path: `${p.name}.${field}`, key: 'palette.contrast', args: { name: p.name, field, fg, bg, ratio: round(ratio), min, scheme, suggest } });
  };

  check('on', 'light', solve(p.on), p.bg, TEXT);
  check('mark', 'light', solve(p.mark), p.bg, MARK);

  const e = evening(p);
  if (!hasDark(p)) {
    check('on', 'evening', e.on, e.bg, TEXT, false);
    check('mark', 'evening', e.mark, e.bg, MARK);
  }
  // Text on the dark sheets: the ink, its 76% shade (`.where`, notes) and the pull-tab strip.
  const strip = mix(e.a1, 14, e.sheet);
  check('sheet', 'evening', CHALK, e.sheet, TEXT, false);
  check('sheet', 'evening', mix(CHALK, 76, e.sheet), e.sheet, TEXT, false);
  check('sheet', 'evening', CHALK, strip, TEXT, false);
  return out;
}

const PEN = 2; // a pen line is decoration: 2:1 on its ground is enough to see it
const NEUTRAL = 3;
const NEAR = 0.11; // closer than this in OKLab, two pens look the same
const ON_SHEET = 0.15; // pen 1 must still show on the greeting sheet (the ink goes over it)
// Saturated and in the middle of the lightness range: a red, a yellow, a pink; not a navy, not a cream.
const bright = (c: string) => {
  if (!rgb(c)) return false;
  const { L } = toLab(c);
  return chroma(c) > 0.09 && L > 0.45 && L < 0.88;
};
const far = (x: string, y: string, d: number) => {
  const a = toLab(x);
  const b = toLab(y);
  return Math.hypot(a.L - b.L, a.a - b.a, a.b - b.b) >= d;
};

// The draw mode's pens on the cloth: at most 4, only colours of the palettes. Pen 1 is the mark (the links' marker) unless
// it vanishes on the sheet; one saturated colour of hers on every cloth; the neutral (ink or paper) last, at 3:1.
export function pens(p: PaletteIn, all: PaletteIn[], scheme: 'light' | 'evening'): string[] {
  const e = scheme === 'evening' ? evening(p) : undefined;
  const paper = e ? '#E6DFCF' : TOKENS.paper; // = --paper in app.css
  const bg = e?.bg ?? p.bg;
  const sheet = e?.sheet ?? TOKENS.paper;
  const a2 = e && !hasDark(p) ? paper : solve(p.a2 ?? 'paper');
  const out: string[] = [];
  const ok = (c: string) => !!rgb(c) && contrast(c, bg) >= PEN && out.every((o) => far(o, c, NEAR));
  const neutral = [TOKENS.ink, paper].sort((x, y) => contrast(y, bg) - contrast(x, bg)).find((c) => contrast(c, bg) >= NEUTRAL);
  const score = (c: string) => chroma(c) * Math.min(contrast(c, bg), 4);
  const vivid = all
    .flatMap((q) => [q.bg, q.a1, q.a2 ?? '', q.mark].map(solve))
    .filter(bright)
    .sort((x, y) => score(y) - score(x));
  const mark = e?.mark ?? solve(p.mark);
  const first = ok(mark) && far(mark, sheet, ON_SHEET) ? mark : vivid.find((c) => ok(c) && far(c, sheet, ON_SHEET));
  if (first) out.push(first);
  const lively = !out.some(bright) && vivid.find(ok);
  if (lively) out.push(lively);
  for (const c of [e?.a1 ?? solve(p.a1), a2, ...vivid]) if (out.length < (neutral ? 3 : 4) && ok(c) && (!neutral || far(c, neutral, NEAR))) out.push(c);
  if (neutral && out.length < 4 && out.every((o) => far(o, neutral, 0.1))) out.push(neutral);
  return out.length ? out : [contrast(TOKENS.ink, bg) >= contrast(paper, bg) ? TOKENS.ink : paper];
}
// --pens is the count, so an evening with fewer pens never shows a leftover pen of the day.
const penVars = (list: string[]) => `--pens: ${list.length}; ${list.map((c, i) => `--pen-${i + 1}: ${c};`).join(' ')}`;

const value = (c: string) => (c in TOKENS ? `var(--${c})` : c); // tokens become CSS variables

export function paletteCss(palettes: PaletteIn[]): string {
  const rules = palettes.flatMap((p) => {
    const a2 = value(p.a2 ?? 'paper');
    const light = `[data-palette="${p.name}"] { --bg: ${p.bg}; --on: ${value(p.on)}; --a1: ${value(p.a1)}; --a2: ${a2}; --mark: ${value(p.mark)}; }`;
    const sheet = p.eve?.sheet ?? 'color-mix(in oklab, var(--bg) 50%, #1E1B18)';
    const dim = hasDark(p)
      ? ''
      : `--bg: color-mix(in oklab, ${p.bg} ${DIM}%, ${NIGHT}); --on: ${CHALK}; --a1: ${p.bg}; --a2: var(--paper); --mark: ${p.eve?.mark ?? p.bg}; `;
    return [
      light,
      `[data-scheme="dark"][data-palette="${p.name}"] { ${dim}--sheet: ${sheet}; }`,
      `[data-palette="${p.name}"] { ${penVars(pens(p, palettes, 'light'))} }`,
      `[data-scheme="dark"][data-palette="${p.name}"] { ${penVars(pens(p, palettes, 'evening'))} }`,
    ];
  });
  return `/* Generated by scripts/lib/palette.ts from content/palettes.json: do not edit. */\n${rules.join('\n')}\n`;
}

// The names the home page can deal from, per scheme: a dark system only gets the evening grounds.
export function pools(palettes: PaletteIn[]) {
  const pool = palettes.filter((p) => p.pool);
  return { light: pool.map((p) => p.name), dark: pool.filter(hasDark).map((p) => p.name) };
}
