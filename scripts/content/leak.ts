// After the build: nothing of a draft (its address, text, image or link) may be in the public site.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { hashOf } from '../lib/encode.ts';
import type { Image, Loaded, ProjectSrc } from './load.ts';
import type { Problem } from './problem.ts';
import { inline } from './prose.ts';
import { isUrl, isVideo } from './refs.ts';
import { nfc } from './text.ts';

type Needle = { kind: string; what: string; title: string; forms: string[] };
const BINARY = new Set(['.webp', '.png', '.jpg', '.jpeg', '.gif', '.avif', '.mp4', '.webm', '.woff', '.woff2', '.ico']);
const json = (s: string) => JSON.stringify(s).slice(1, -1); // how a text looks inside the bundled JSON

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
const words = (nodes: ReturnType<typeof inline>): string[] => nodes.flatMap((n) => (n.t === 'text' ? [n.v] : words(n.c)));
const sentences = (text: string) => words(inline(text, () => undefined)).filter((t) => t.length >= 24); // long enough to be nobody else's

// every file of a project, by the content id the image step gives it (video files are named differently)
function ids(p: ProjectSrc) {
  const out: string[] = [];
  const images: Image[] = [...(p.cover ? [p.cover] : []), ...p.finished, ...p.process];
  for (const i of images) {
    for (const name of [i.file, i.poster, i.mobile, i.webm]) {
      const file = name && !isUrl(name) ? join(p.dir, nfc(name)) : '';
      if (file && existsSync(file)) out.push(hashOf(readFileSync(file), isVideo(name!) || /\.webm$/i.test(name!) ? 'video' : undefined));
    }
  }
  return out;
}

export function leakCheck(dist: string, l: Loaded): Problem[] {
  const drafts = l.projects.filter((p) => p.fm.draft);
  const live = new Set(l.projects.filter((p) => !p.fm.draft).flatMap(ids));
  const needles: Needle[] = [];
  for (const p of drafts) {
    const t = p.fm.title;
    needles.push({ kind: 'indirizzo', what: `/work/${p.slug}/`, title: t, forms: [`/work/${p.slug}/`, `/work/${p.slug}"`] });
    for (const x of [...(p.fm.credits ?? []), ...p.paras.map((x) => x.text)]) for (const s of sentences(x)) needles.push({ kind: 'testo', what: s, title: t, forms: [s, json(s)] });
    for (const id of new Set(ids(p))) if (!live.has(id)) needles.push({ kind: 'immagine', what: id, title: t, forms: [id] });
    const urls = [p.fm.link?.url, ...[p.cover, ...p.finished, ...p.process].map((i) => i?.file)].filter((u): u is string => !!u && isUrl(u));
    for (const u of urls) needles.push({ kind: 'link', what: u, title: t, forms: [u] });
  }
  for (const e of l.timeline ?? []) {
    if (e.draft) for (const s of e.more ? sentences(e.more) : []) needles.push({ kind: 'testo', what: s, title: e.title, forms: [s, json(s)] });
  }

  const found = new Map<Needle, string>();
  for (const file of walk(dist)) {
    const name = file.split('/').slice(-1)[0];
    const text = BINARY.has(extname(file).toLowerCase()) ? '' : readFileSync(file, 'utf8');
    for (const n of needles) {
      const byName = n.kind === 'immagine' && name.startsWith(n.what);
      if (!found.has(n) && (byName || n.forms.some((f) => text.includes(f)))) found.set(n, file);
    }
  }
  const out: Problem[] = [...found].map(([n, file]) => ({ level: 'error', file, key: 'leak.found', args: { kind: n.kind, what: n.what, title: n.title } }));
  for (const p of drafts) {
    const dir = join(dist, 'work', p.slug);
    if (existsSync(dir)) out.push({ level: 'error', file: dir, key: 'leak.found', args: { kind: 'indirizzo', what: `/work/${p.slug}/`, title: p.fm.title } });
  }
  return out;
}
