// Reads a project page (progetto.txt): the fields on top, then blocks that open with "--- type" and close with a lone "---".
// Pure (no node:fs) so a browser page can reuse it. Each problem has its line; the loader adds the file.
import type { Problem } from './problem.ts';
import type { Line } from './prose.ts';
import { closest, nfc } from './text.ts';

const FIELDS = ['title', 'kind', 'tech', 'palette', 'year', 'context', 'boards', 'hero', 'draft', 'link'];
const WORDS = ['label', 'note', 'sheet'];
const KNOWN = [...FIELDS, ...WORDS];
const TYPES = ['cover', 'image', 'group', 'grid', 'section'] as const;
const SIZE = { cover: [1, 1], image: [1, 1], group: [2, 6], grid: [2, Infinity], section: [4, Infinity] }; // fewer than 4 sheets: a group or an image
// "name.png" or "name.png: alt"; "https://.../a.png 1200x800" (a hotlinked draft image needs its size)
const IMAGE = /^(\S+?\.\w{2,4})(?:\s+(\d+)x(\d+))?(?:\s*:\s*(.*))?$/;
// the forms that are gone: "hero name.png" (now the hero: field) and "video.mp4 + poster.png" (the poster goes by name)
const OLD_HERO = /^hero\s+(\S+\.\w{2,4})/i;
const OLD_PLUS = /^(\S+?\.\w{2,4})\s*\+\s*\S+\.\w{2,4}/;
const MEDIA = /\.(jpe?g|png|gif|webp|avif|mp4|webm|mov|heic|heif|tiff?)$/i;
const HTML = /<\/?[a-z][^>]*>/i;
const RUNS = ['head.line', 'block.outside', 'image.line', 'label.text']; // a run of such lines gets one message

export type PageImage = { file: string; alt?: string; w?: number; h?: number; label?: Line; line: number }; // label: only in a grid, where each image has its own
export type PageNote = { kind: 'note' | 'sheet'; title?: string; text: Line[]; line: number };
export type PageBlock = { type: (typeof TYPES)[number]; title?: string; images: PageImage[]; labels: Line[]; note?: PageNote; line: number };
// clean: the structure has no error, so the page rules ran and the blocks are what she meant
export type Page = { head: Record<string, Line>; link?: { label: Line; url: Line }; blocks: PageBlock[]; problems: Omit<Problem, 'file'>[]; clean: boolean };

// "word: value"; a known word may skip the space ("label:Apples"), so "https://..." stays text
function keyword(row: string) {
  const m = /^([a-z]+):(\s*)(.*)$/.exec(row);
  return m && (m[2] || !m[3] || KNOWN.includes(m[1])) ? { word: m[1], value: m[3] } : undefined;
}
// "Label: Apples" where only words go: the words are lowercase
function capital(row: string) {
  const m = /^([A-Za-z]+):\s*(.*)$/.exec(row);
  const word = m?.[1].toLowerCase() ?? '';
  return m && word !== m[1] && KNOWN.includes(word) ? { word: m[1], fix: `${word}: ${m[2]}`.trim() } : undefined;
}
const named = (row: string) => MEDIA.test(IMAGE.exec(row)?.[1] ?? '');

export function parsePage(src: string): Page {
  const out: Page = { head: {}, blocks: [], problems: [], clean: false };
  const seen = new Map<string, number>(); // the fields already written
  let b: PageBlock | undefined; // the open block; one of an unknown type is read but not kept
  let part: 'images' | 'label' | 'note' = 'images';
  let link: Line | undefined; // "link: label", until its address on the next line
  let started = false, gap = false, hit = false;
  let run: string | undefined;
  const bad = (line: number, key: string, args: Record<string, unknown> = {}) => {
    if (key !== run || !RUNS.includes(key)) out.problems.push({ level: 'error', line, key, args });
    [hit, run] = [true, key];
  };
  const noUrl = () => link && (bad(link.line, 'link.url', { label: link.text }), (link = undefined));
  const close = () => {
    const t = b?.note?.text ?? [];
    while (t.length && !t[0].text) t.shift();
    while (t.length && !t[t.length - 1].text) t.pop();
    b = undefined;
  };

  function open(type: string, title: string, line: number) {
    noUrl();
    if (b) bad(b.line, 'block.unclosed', { type: b.type, before: `--- ${type}`, at: line }), close();
    const known = (TYPES as readonly string[]).includes(type);
    if (!known) bad(line, 'block.unknown', { word: type, suggestion: closest(type, [...TYPES]) });
    else if (title && type !== 'section') bad(line, 'block.title', { type, title });
    b = { type: type as PageBlock['type'], title: title || undefined, images: [], labels: [], line };
    if (known) out.blocks.push(b);
    [started, part, gap] = [true, 'images', false];
  }

  function head(row: string, line: number) {
    if (link) {
      const label = link;
      link = undefined;
      if (!keyword(row)) return void (out.link = { label, url: { text: row, line } });
      bad(label.line, 'link.url', { label: label.text });
    }
    if (row.startsWith('#')) return;
    const w = keyword(row), cap = capital(row);
    if (cap) return bad(line, 'word.case', cap);
    if (!w || WORDS.includes(w.word)) return bad(line, 'head.line', { text: row });
    if (w.word === 'order') return bad(line, 'head.order'); // the order of the projects is in content/ordine.txt now
    if (w.word === 'role' || w.word === 'with') return bad(line, 'head.credits', { word: w.word }); // who did what is on the cover's label
    if (!FIELDS.includes(w.word)) return bad(line, 'word.unknown', { word: w.word, suggestion: closest(w.word, FIELDS), where: 'head' });
    if (seen.has(w.word)) return bad(line, 'head.twice', { word: w.word, first: seen.get(w.word) });
    seen.set(w.word, line);
    if (w.word === 'link') link = { text: w.value, line };
    else out.head[w.word] = { text: w.value, line };
  }

  function word(blk: PageBlock, w: string, value: string, line: number, inText: boolean) {
    if (FIELDS.includes(w)) return bad(line, 'head.late', { word: w });
    if (w === 'label') {
      if (inText) return bad(line, 'label.afterNote');
      if (blk.type === 'section') return bad(line, 'section.label');
      if (blk.type === 'grid') return gridLabel(blk, value, line);
      if (blk.labels.length && blk.type !== 'cover') return bad(line, 'label.twice', { first: blk.labels[0].line });
      part = 'label';
      if (value) blk.labels.push({ text: value, line });
    } else if (w === 'note' || w === 'sheet') {
      if (blk.note) return bad(line, 'note.twice', { first: blk.note.line });
      if (blk.type === 'section') bad(line, 'section.note');
      else if (w === 'sheet' && blk.type !== 'cover') bad(line, 'sheet.where');
      else if (w === 'note' && blk.type === 'cover') bad(line, 'note.cover', { title: value }); // the same first screen in every project
      else if (w === 'note' && !value) bad(line, 'note.title');
      part = 'note';
      blk.note = w === 'note' ? { kind: w, title: value || undefined, text: [], line } : { kind: w, text: value ? [{ text: value, line }] : [], line };
    } else bad(line, 'word.unknown', { word: w, suggestion: closest(w, WORDS), where: inText ? 'text' : 'block' });
  }

  // In a grid the label goes under its image, and the next image follows; labels keeps them all for the checks on the texts.
  function gridLabel(blk: PageBlock, text: string, line: number) {
    const image = blk.images.at(-1);
    if (!image) return bad(line, 'grid.label');
    if (image.label) return bad(line, 'label.twice', { first: image.label.line });
    if (text) blk.labels.push((image.label = { text, line }));
  }

  function inBlock(blk: PageBlock, row: string, line: number) {
    const note = part === 'note' ? blk.note : undefined;
    if (!row) {
      if (note) note.text.push({ text: '', line });
      else if (part === 'images') gap = blk.type !== 'grid' && blk.images.length > 0;
      return;
    }
    const w = keyword(row);
    if (w) return word(blk, w.word, w.value, line, !!note);
    if (note) {
      if (named(row)) bad(line, 'image.late', { text: row });
      return void note.text.push({ text: row, line });
    }
    const cap = capital(row);
    if (cap) return bad(line, 'word.case', cap);
    if (part === 'label') return bad(line, named(row) ? 'image.late' : 'label.text', { text: row });
    const old = OLD_HERO.exec(row) ?? OLD_PLUS.exec(row);
    if (old) return bad(line, old[0].startsWith('hero') ? 'image.hero' : 'image.plus', { file: old[1] });
    const m = IMAGE.exec(row);
    if (!m) return bad(line, 'image.line', { text: row, spaces: MEDIA.test(row.split(':')[0].trim()) });
    if (gap) bad(line, 'image.gap'), (gap = false);
    const [, file, width, height, alt] = m;
    blk.images.push({ file, alt: alt || undefined, ...(width ? { w: +width, h: +height } : {}), line });
  }

  function step(raw: string, line: number) {
    const row = raw.trim();
    const note = part === 'note' ? b?.note : undefined;
    if (note && /^\s/.test(raw)) return void note.text.push({ text: row, line }); // a leading space: plain text
    const d = /^-{3,}\s*(\S*)\s*(.*)$/.exec(row);
    if (d?.[1]) return open(d[1], d[2], line);
    if (d) return void (b ? close() : !RUNS.includes(run ?? '') && bad(line, 'block.stray')); // after a stray piece, its own "---"
    if (b) return inBlock(b, row, line);
    if (!row) return;
    if (!started) return head(row, line);
    if (row.startsWith('#')) return;
    const w = keyword(row)?.word;
    bad(line, w && FIELDS.includes(w) ? 'head.late' : 'block.outside', { word: w, text: row });
  }

  src.replace(/^﻿/, '').split(/\r?\n/).forEach((raw, i) => {
    hit = false;
    step(raw, i + 1);
    if (!hit && raw.trim()) run = undefined;
  });
  noUrl();
  if (b) bad(b.line, 'block.unclosed', { type: b.type }), close();
  out.clean = !out.problems.length;
  if (out.clean) rules(out); // on a broken structure they would only repeat the same slip
  return out;
}

// The rules that change the page: errors in a published project, warnings in a draft.
function rules(page: Page) {
  const level = page.head.draft?.text === 'true' ? 'warn' : 'error';
  const rule = (line: number | undefined, key: string, args: Record<string, unknown> = {}) => page.problems.push({ level, line, key, args });
  const blocks = page.blocks;
  const covers = blocks.filter((x) => x.type === 'cover');
  if (!covers.length && level === 'error') rule(blocks[0]?.line, 'cover.none');
  covers.forEach((c, i) => (i ? rule(c.line, 'cover.twice', { first: covers[0].line }) : c !== blocks[0] && rule(c.line, 'cover.first', { first: blocks[0].line })));
  const names = new Map<string, number>();
  for (const x of blocks) {
    const [min, max] = SIZE[x.type];
    if (x.images.length < min || x.images.length > max) rule(x.line, 'block.size', { type: x.type, count: x.images.length });
    if (x.type === 'section' && !x.title) rule(x.line, 'section.title');
    for (const i of x.images) {
      if (names.has(nfc(i.file))) rule(i.line, 'image.twice', { file: i.file, first: names.get(nfc(i.file)) });
      else names.set(nfc(i.file), i.line);
    }
    const texts = [...x.labels, ...(x.note ? [{ text: x.note.title ?? '', line: x.note.line }, ...x.note.text] : [])];
    for (const t of texts) if (HTML.test(t.text)) rule(t.line, 'text.html', { text: t.text });
  }
  // the hero: field names images of this page, each once, with "always" as the only word before a name
  const hero = page.head.hero;
  const seen = new Set<string>();
  for (const h of hero ? heroList(hero.text) : []) {
    const f = nfc(h.file);
    if (h.word) rule(hero!.line, 'hero.word', { word: h.word, suggestion: closest(h.word, ['always']) });
    else if (seen.has(f)) rule(hero!.line, 'hero.twice', { file: h.file });
    else if (!names.has(f)) rule(hero!.line, 'hero.file', { file: h.file, suggestion: closest(h.file, [...names.keys()]) });
    seen.add(f);
  }
}

// "a.png, always b.mp4": the images that may be dealt on the home table; "always" puts one there at every visit, first.
export function heroList(text: string) {
  return text.split(',').map((s) => s.trim()).filter(Boolean).map((item) => {
    const [first, ...rest] = item.split(/\s+/);
    const always = first === 'always' && rest.length > 0;
    return { file: rest.length ? rest.join(' ') : first, always, ...(rest.length && !always ? { word: first } : {}) };
  });
}
