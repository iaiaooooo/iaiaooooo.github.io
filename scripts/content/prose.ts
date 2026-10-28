// The Markdown subset of a project text, as a JSON tree: *em*, **strong**, [text](link). No HTML, no headings, no lists.
import type { Inline, Para } from '../../src/content.ts';

export type Link = { href: string; external: boolean };
// `resolve` turns what is written in (...) into a real link, or undefined to keep just the text.
export type Resolve = (href: string) => Link | undefined;

export function inline(src: string, resolve: Resolve): Inline[] {
  const out: Inline[] = [];
  let buf = '';
  const flush = () => {
    if (buf) out.push({ t: 'text', v: buf });
    buf = '';
  };
  for (let i = 0; i < src.length; ) {
    const rest = src.slice(i);
    const strong = /^\*\*(?=\S)(.+?)\*\*(?!\*)/.exec(rest);
    const em = /^\*(?=\S)([^*]+?)\*/.exec(rest);
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)/.exec(rest);
    if (strong) (flush(), out.push({ t: 'strong', c: inline(strong[1], resolve) }), (i += strong[0].length));
    else if (em) (flush(), out.push({ t: 'em', c: inline(em[1], resolve) }), (i += em[0].length));
    else if (link) {
      flush();
      const to = resolve(link[2]);
      if (to) out.push({ t: 'link', ...to, c: inline(link[1], resolve) });
      else out.push(...inline(link[1], resolve));
      i += link[0].length;
    } else if (src[i] === '\\' && i + 1 < src.length) (buf += src[i + 1], (i += 2));
    else buf += src[i++];
  }
  flush();
  return out;
}

// Paragraphs are separated by a blank line; `line` is where each one starts in the file.
export function paragraphs(body: string, firstLine: number) {
  const out: { text: string; line: number }[] = [];
  let rows: string[] = [];
  let start = 0;
  const close = () => rows.length && (out.push({ text: rows.join(' '), line: firstLine + start }), (rows = []));
  body.split('\n').forEach((row, i) => {
    if (!row.trim()) return close();
    if (!rows.length) start = i;
    rows.push(row.trim());
  });
  close();
  return out;
}

export type Line = { text: string; line: number };
export type BlockSrc = { t: 'p'; lines: Line[] } | { t: 'list'; items: Line[] } | { t: 'check'; items: (Line & { done: boolean })[] };
export type NoteSrc = { title?: Line; blocks: BlockSrc[] };

const HEADING = /^#{1,6}\s+(.+)$/;
const CHECK = /^[-*+]\s+\[([ xX])\]\s+(.+)$/;
const ITEM = /^[-*+]\s+(.+)$/;

// A project text: "## title" starts a note (a post-it); inside, paragraphs keep the lines as she wrote them,
// "- item" makes a list and "- [x] item" a checklist. A blank line closes a block.
export function notes(body: string, firstLine: number): NoteSrc[] {
  const out: NoteSrc[] = [];
  let block: BlockSrc | undefined;
  const open = (b: BlockSrc) => {
    if (!out.length) out.push({ blocks: [] });
    out[out.length - 1].blocks.push((block = b));
  };
  body.split('\n').forEach((raw, i) => {
    const row = raw.trim();
    const line = firstLine + i;
    const h = HEADING.exec(row);
    if (!row || h) {
      if (h) out.push({ title: { text: h[1].trim(), line }, blocks: [] });
      return void (block = undefined);
    }
    const c = CHECK.exec(row);
    const item = ITEM.exec(row);
    const kind = c ? 'check' : item ? 'list' : 'p';
    if (block?.t !== kind) open(kind === 'p' ? { t: 'p', lines: [] } : kind === 'list' ? { t: 'list', items: [] } : { t: 'check', items: [] });
    const b = block!;
    if (b.t === 'p') b.lines.push({ text: row, line });
    else if (b.t === 'list') b.items.push({ text: item![1].trim(), line });
    else b.items.push({ text: c![2].trim(), line, done: c![1] !== ' ' });
  });
  return out;
}

// Every line of text in the notes (titles, paragraph lines, items): what the checks and the leak check read.
export const textLines = (ns: NoteSrc[]): Line[] =>
  ns.flatMap((n) => [...(n.title ? [n.title] : []), ...n.blocks.flatMap((b) => (b.t === 'p' ? b.lines : b.items))]);

// What the site does not draw: told to the author instead of showing the raw characters.
export const unsupported = (text: string) =>
  /^#{1,6}\s/.test(text) ? 'titolo' : /^([-*+]|\d+\.)\s/.test(text) ? 'elenco' : /!\[/.test(text) ? 'immagine' : /<\/?[a-z][^>]*>/i.test(text) ? 'html' : undefined;

export const parseProse = (body: string, resolve: Resolve): Para[] => paragraphs(body, 1).map((p) => inline(p.text, resolve));
