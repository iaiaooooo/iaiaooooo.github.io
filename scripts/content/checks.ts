// What a file alone cannot tell: does the named picture exist, the palette, the project, the link? One Problem per finding.
import type { Problem } from './problem.ts';
import { imagesOf, type Loaded, type ProjectSrc } from './load.ts';
import { textBlocks } from './prose.ts';
import { heroList } from './page.ts';
import { isUrl, isVideo, posterOf } from './refs.ts';
import { closest, nfc } from './text.ts';
import type { Parsed, Path } from './yaml.ts';

const PLACEHOLDER = /\b(todo|xxx|lorem|ipsum|bla bla|bozza)\b/i;
const MEDIA = /\.(jpe?g|png|gif|webp|avif|mp4|webm|heic|heif|tiff?|psd|pdf|bmp)$/i;

export const placeholder = (text: string) => PLACEHOLDER.exec(text)?.[0];
// "https://..." , "mailto:..." , "#path" and "project:folder" are the only links the site draws
export const linkOk = (href: string) => /^(https:\/\/\S+|mailto:\S+|#\S+|project:\S+)$/.test(href);

export function checkContent(l: Loaded): Problem[] {
  const out: Problem[] = [];
  const add = (level: Problem['level'], file: string, doc: Parsed | undefined, path: Path | number, key: string, args: Record<string, unknown> = {}) =>
    out.push({ level, file, line: typeof path === 'number' ? path : doc?.lineOf(path), key, args });
  const palettes = (l.palettes ?? []).map((p) => p.name);
  const folders = new Map(l.projects.map((p) => [p.slug, p]));
  const names = l.projects.map((p) => p.folder);

  // ---- addresses
  const seen = new Map<string, ProjectSrc>();
  for (const p of l.projects) {
    if (!p.slug) add('error', p.dir, undefined, [], 'slug.empty', { folder: p.folder });
    else if (seen.has(p.slug)) add('error', p.dir, undefined, [], 'slug.collision', { folder: p.folder, other: seen.get(p.slug)!.folder, slug: p.slug });
    else seen.set(p.slug, p);
    if (p.slug && p.slug !== p.folder) add('warn', p.dir, undefined, [], 'slug.changed', { folder: p.folder, slug: p.slug });
  }
  const target = (v: string) => folders.get(nfc(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) ?? folders.get(v);

  // a `project:` reference (folder name or address) from a file: must exist; from published text, better not a draft
  const project = (file: string, doc: Parsed | undefined, path: Path | number, v: string, field: string, from: { draft: boolean }) => {
    const p = target(v);
    if (!p) add('error', file, doc, path, 'ref.project', { field, value: v, allowed: names, suggestion: closest(v, names) });
    else if (p.fm.draft && !from.draft) add('warn', file, doc, path, 'ref.draftLink', { field, value: p.folder });
  };

  // ---- projects
  for (const p of l.projects) {
    const f = p.fm;
    const file = p.file;
    const draft = f.draft;
    const level = draft ? 'warn' : 'error'; // a half-written draft is allowed to be incomplete
    const exists = (name: string) => p.files.some((x) => nfc(x) === nfc(name));

    const refs: { name: string; line: number }[] = [];
    for (const i of imagesOf(p)) {
      if (isUrl(i.file)) {
        if (!draft) add('error', file, p.doc, i.line, 'url.remote', { file: i.file });
        else if (!i.w || !i.h) add('error', file, p.doc, i.line, 'url.size', { file: i.file });
        continue;
      }
      refs.push({ name: i.file, line: i.line });
      if (isVideo(i.file) && !posterOf(i.file, p.files)) add('error', file, p.doc, i.line, 'video.poster', { file: i.file, poster: i.file.replace(/\.mp4$/i, '.png') });
    }
    // between two equally close names, suggest the file nobody uses yet ("ombrellino02.png": 0 is taken, 2 is free)
    const named = new Set(refs.map((r) => nfc(r.name)));
    const media = p.files.filter((x) => MEDIA.test(x)).sort((a, b) => +named.has(nfc(a)) - +named.has(nfc(b)));
    for (const r of refs) {
      if (exists(r.name)) continue;
      const near = closest(r.name, media);
      add('error', file, p.doc, r.line, 'ref.file', { file: r.name, near, caseOnly: !!near && nfc(near).toLowerCase() === nfc(r.name).toLowerCase(), files: [...media].sort() });
    }

    if (!f.palette) add('warn', file, p.doc, [], 'palette.missing', { default: l.site?.defaultPalette, allowed: palettes });
    else if (!palettes.includes(f.palette)) add('error', file, p.doc, ['palette'], 'ref.palette', { value: f.palette, allowed: palettes, suggestion: closest(f.palette, palettes), default: l.site?.defaultPalette });
    const notes = p.blocks.flatMap((b) => (b.note ? [b.note] : []));
    if (!notes.some((n) => n.text.some((x) => x.text))) add(level, file, p.doc, [], 'text.missing', {});
    for (const b of notes.flatMap((n) => textBlocks(n.text))) if (b.t === 'check' && b.items.length > 5) add('warn', file, p.doc, b.items[0].line, 'check.long', { count: b.items.length });
    // the year is a fact of the page (the line above the title), not a credit
    const credits = p.blocks.find((b) => b.type === 'cover')?.labels ?? [];
    for (const c of credits) if (/^\d{4}\b/.test(c.text)) add('warn', file, p.doc, c.line, 'credits.year', { text: c.text });
    if (f.link && !linkOk(f.link.url)) add('error', file, p.doc, ['link', 'url'], 'link.scheme', { field: 'link.url', href: f.link.url });

    const texts: [string, number | undefined, string | undefined][] = [
      ['title', p.doc.lineOf(['title']), f.title], ['kind', p.doc.lineOf(['kind']), f.kind],
      ['context', p.doc.lineOf(['context']), f.context], ['role', p.doc.lineOf(['role']), f.role],
      ...p.paras.map((x): [string, number, string] => ['text', x.line, x.text]),
    ];
    for (const [field, line, text] of texts) {
      const found = text && placeholder(text);
      if (found) add('warn', file, p.doc, line ?? 1, 'placeholder', { field, text: text!.length > 60 ? text!.slice(0, 57) + '...' : text, found });
    }
    for (const x of p.paras) {
      const kind = /^\d+\.\s/.test(x.text) ? 'list' : /!\[/.test(x.text) ? 'image' : undefined; // HTML is a rule of page.ts
      if (kind) add('warn', file, p.doc, x.line, 'prose.unsupported', { kind });
      for (const [, href] of x.text.matchAll(/\]\(([^)\s]+)\)/g)) {
        if (!linkOk(href)) add('error', file, p.doc, x.line, 'link.scheme', { field: 'text', href });
        else if (href.startsWith('project:')) project(file, p.doc, x.line, href.slice(8), 'text', f);
      }
    }
    // the cover says what it is by itself; under an image, its label is a description too
    const loose = p.blocks.filter((b) => b.type !== 'cover').flatMap((b) => b.images.filter((i) => !i.alt && !(b.type === 'image' && b.labels.length)));
    const total = p.blocks.filter((b) => b.type !== 'cover').flatMap((b) => b.images).length;
    if (loose.length) add('warn', file, p.doc, loose[0].line, 'alt.missing', { count: loose.length, total });
  }

  // ---- the home table: on a phone it has room for 2 images that are always there
  const always = l.projects.filter((p) => !p.fm.draft).flatMap((p) => heroList(p.fm.hero ?? '').filter((h) => h.always).map((h) => ({ p, file: h.file })));
  const items = always.map((x) => `${x.p.folder}: ${x.file}`);
  if (always.length > 2) for (const p of new Set(always.map((x) => x.p))) add('error', p.file, p.doc, ['hero'], 'hero.always', { count: always.length, items });

  // ---- the order: content/ordine.txt names every project folder, once
  const order = 'content/ordine.txt';
  const listed = new Map<string, number>();
  for (const x of l.order) {
    const name = nfc(x.text);
    if (listed.has(name)) add('error', order, undefined, x.line, 'order.twice', { name: x.text, first: listed.get(name) });
    else if (!l.folders.some((f) => nfc(f) === name)) add('error', order, undefined, x.line, 'order.unknown', { name: x.text, suggestion: closest(x.text, l.folders) });
    listed.set(name, listed.get(name) ?? x.line);
  }
  for (const p of l.projects) if (!listed.has(nfc(p.folder))) add(p.fm.draft ? 'warn' : 'error', order, undefined, [], 'order.missing', { folder: p.folder });

  // ---- timeline
  l.timeline?.forEach((e, i) => {
    const file = 'content/timeline.yaml';
    const doc = l.timelineDoc;
    for (const k of ['from', 'to'] as const) {
      if (e[k] && !/\d{4}/.test(e[k]!)) add('error', file, doc, ['items', i, k], 'field.year', { field: k, value: e[k] });
    }
    const draft = !!e.draft;
    if (e.project) project(file, doc, ['items', i, 'project'], e.project, 'project', { draft });
    if (e.see) {
      if (!!e.see.project === !!e.see.url) add('error', file, doc, ['items', i, 'see'], 'timeline.see', {});
      else if (e.see.project) project(file, doc, ['items', i, 'see', 'project'], e.see.project, 'see.project', { draft });
      else if (!linkOk(e.see.url!)) add('error', file, doc, ['items', i, 'see', 'url'], 'link.scheme', { field: 'see.url', href: e.see.url });
    }
    for (const [field, text] of [['title', e.title], ['where', e.where], ['more', e.more]] as const) {
      const found = text && placeholder(text);
      if (found) add('warn', file, doc, ['items', i, field], 'placeholder', { field, text, found });
    }
  });
  const now = (l.timeline ?? []).filter((e) => e.kind === 'work' && !e.to);
  if (now.length > 1) add('error', 'content/timeline.yaml', l.timelineDoc, ['items', l.timeline!.indexOf(now[1])], 'timeline.now', { titles: now.map((e) => e.title) });

  // ---- site, about, palettes
  const s = l.site;
  if (s) {
    const file = 'content/site.yaml';
    const doc = l.siteDoc;
    if (!palettes.includes(s.defaultPalette)) add('error', file, doc, ['defaultPalette'], 'ref.palette', { value: s.defaultPalette, allowed: palettes, suggestion: closest(s.defaultPalette, palettes) });
    const ids = s.socials.map((x) => x.id);
    if (!ids.includes(s.path.story.social as never)) add('error', file, doc, ['path', 'story', 'social'], 'ref.social', { value: s.path.story.social, allowed: ids });
    ids.forEach((id, i) => ids.indexOf(id) !== i && add('error', file, doc, ['socials', i, 'id'], 'field.duplicate', { field: 'socials', value: id }));
    s.socials.forEach((x, i) => !linkOk(x.url) && add('error', file, doc, ['socials', i, 'url'], 'link.scheme', { field: 'socials.url', href: x.url }));
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s.contact.email)) add('error', file, doc, ['contact', 'email'], 'email.bad', { value: s.contact.email });
    if (!/^https:\/\//.test(s.meta.url)) add('error', file, doc, ['meta', 'url'], 'link.scheme', { field: 'meta.url', href: s.meta.url });
    if (!l.files.some((x) => nfc(x) === nfc(s.meta.share))) add('error', file, doc, ['meta', 'share'], 'ref.file', { file: s.meta.share, near: closest(s.meta.share, l.files), files: l.files, dir: 'content/files' });
    const walk = (v: unknown, path: Path): void => {
      if (typeof v === 'string') {
        const found = path[0] !== 'name' && placeholder(v);
        if (found) add('warn', file, doc, path, 'placeholder', { field: path.join('.'), text: v, found });
      } else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, [...path, k]));
    };
    walk({ hero: s.hero, path: s.path, contact: { title: s.contact.title, note: s.contact.note } }, []);
  }
  if (l.about) {
    const a = l.about;
    if (!l.files.some((x) => nfc(x) === nfc(a.portrait.file))) add('error', 'content/about.md', l.aboutDoc, ['portrait', 'file'], 'ref.file', { file: a.portrait.file, near: closest(a.portrait.file, l.files), files: l.files, dir: 'content/files' });
    for (const x of l.aboutParas) {
      const found = placeholder(x.text);
      if (found) add('warn', 'content/about.md', l.aboutDoc, x.line, 'placeholder', { field: 'text', text: x.text.slice(0, 60), found });
      for (const [, href] of x.text.matchAll(/\]\(([^)\s]+)\)/g)) {
        if (!linkOk(href)) add('error', 'content/about.md', l.aboutDoc, x.line, 'link.scheme', { field: 'text', href });
        else if (href.startsWith('project:')) project('content/about.md', l.aboutDoc, x.line, href.slice(8), 'text', { draft: false });
      }
    }
  }
  const dup = (l.palettes ?? []).map((p) => p.name).filter((n, i, all) => all.indexOf(n) !== i);
  for (const name of new Set(dup)) add('error', 'content/palettes.json', undefined, [], 'palette.duplicate', { name });

  // {tokens}: only the ones a text knows how to fill
  const tokens: [string, unknown, string[], Parsed | undefined, string][] = [
    ['hero.hintLink', l.site?.hero.hintLink, ['count'], l.siteDoc, 'content/site.yaml'],
    ['contact.colophon', l.site?.contact.colophon, ['year'], l.siteDoc, 'content/site.yaml'],
    ['sheets', l.labels?.sheets, ['n'], l.labelsDoc, 'content/labels.yaml'], ['more', l.labels?.more, ['n'], l.labelsDoc, 'content/labels.yaml'],
  ];
  const all = [...tokens, ...Object.entries(l.labels ?? {}).filter(([k]) => !['sheets', 'more'].includes(k)).map(([k, v]): (typeof tokens)[number] => [k, v, [], l.labelsDoc, 'content/labels.yaml'])];
  for (const [field, value, allowed, doc, file] of all) {
    for (const [, token] of String(value ?? '').matchAll(/\{(\w*)\}/g)) {
      if (!allowed.includes(token)) add('error', file, doc, field.split('.'), 'token.unknown', { field, token, allowed });
    }
  }
  return out;
}
