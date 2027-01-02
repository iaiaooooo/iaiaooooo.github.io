// The loaded content + the image manifest -> the typed data the site reads (draft rules, order, notes, derived timeline fields).
import { aria } from '../../src/aria.ts';
import type { Block, Experience, ImageRef, Inline, Labels, Note, Palette, Para, Project, ProjectBlock, Site, TableArt } from '../../src/content.ts';
import { isDark } from '../lib/palette.ts';
import { isUrl, isVideo, posterOf } from './refs.ts';
import { coverOf, type Image, type Loaded, type ProjectSrc } from './load.ts';
import { heroList, type PageNote } from './page.ts';
import { inline, textBlocks, type BlockSrc, type Resolve } from './prose.ts';
import { nfc, slugify } from './text.ts';

export type Manifest = Record<string, { id: string; w: number; h: number; ws: number[]; color: string; draft?: boolean; video?: ImageRef['video'] }>;
export type Content = { site: Site; labels: Labels; projects: Project[]; timeline: Experience[]; palettes: Palette[]; tableArt: TableArt[] };

const token = (c: string) => (c === 'paper' || c === 'ink' ? `var(--${c})` : c);
const year = (s: string) => +(/\d{4}/.exec(s)?.[0] ?? 0);

export function build(l: Loaded, manifest: Manifest, staging: boolean, now = new Date()): Content {
  const { site, about, labels, timeline } = l;
  if (!site || !about || !labels || !timeline || !l.palettes) throw new Error('build: the content has errors, run the check first');

  const palettes: Palette[] = l.palettes.map((p) => ({
    name: p.name, bg: p.bg, on: token(p.on), a1: token(p.a1), a2: token(p.a2 ?? 'paper'), mark: token(p.mark),
    pool: !!p.pool, dark: p.dark ?? isDark(p.bg), ...(p.eve ? { eve: p.eve } : {}),
  }));

  // the order of content/ordine.txt; a project missing from it goes after the others, alphabetically
  const listed = l.order.map((x) => nfc(x.text));
  const rank = (p: ProjectSrc) => {
    const i = listed.indexOf(nfc(p.folder));
    return i < 0 ? listed.length : i;
  };
  const sources = l.projects
    .filter((p) => (staging || !p.fm.draft) && coverOf(p)) // a draft with no cover yet cannot be drawn
    .sort((a, b) => rank(a) - rank(b) || a.folder.localeCompare(b.folder));
  const included = new Map(sources.map((p) => [p.slug, p]));
  const slugOf = (name: string) => included.get(slugify(name))?.slug; // `project:` accepts the folder name or the address

  const resolve: Resolve = (href) => {
    if (href.startsWith('project:')) {
      const slug = slugOf(href.slice(8));
      return slug ? { href: `/work/${slug}/`, external: false } : undefined;
    }
    if (href.startsWith('#')) return { href: `/${href}`, external: false };
    if (href.startsWith('mailto:')) return { href, external: false };
    return /^https:\/\//.test(href) ? { href, external: true } : undefined;
  };
  const para = (text: string): Para => inline(text.replace(/ →/g, '\u00a0→'), resolve); // an arrow stays on the line of the word before it
  // "Role: Name" -> both parts; a line without a role (or a link's https:) stays whole
  const credit = (line: string) => {
    const m = /^([^:[\]()]+):\s+(.+)$/.exec(line);
    return m ? { role: m[1].trim(), name: para(m[2]) } : { name: para(line) };
  };

  const caption = (line: string) => {
    const { role, name } = credit(line);
    return { ...(role ? { title: role } : {}), text: name };
  };

  const image = (key: string, i: Image | undefined, alt: string): ImageRef => {
    const m = manifest[key];
    if (isUrl(key)) return { key, id: '', w: i?.w ?? 0, h: i?.h ?? 0, ws: [], color: '#cccccc', alt, url: key };
    if (!m) throw new Error(`build: no manifest entry for ${key} (run the image step first)`);
    return { key, id: m.id, w: m.w, h: m.h, ws: m.ws, color: m.color, alt, ...(m.video ? { video: m.video } : {}) };
  };
  const block = (b: BlockSrc): Block =>
    b.t === 'p' ? { t: 'p', lines: b.lines.map((x) => para(x.text)) }
    : b.t === 'list' ? { t: 'list', items: b.items.map((x) => para(x.text)) }
    : { t: 'check', items: b.items.map((x) => ({ done: x.done, c: para(x.text) })) };
  const note = (n: PageNote): Note => ({ ...(n.title ? { title: n.title } : {}), blocks: textBlocks(n.text).map(block) });

  const tableArt: TableArt[] = []; // the images her hero: fields put on the home table, in page order
  const projects: Project[] = sources.map((p) => {
    const f = p.fm;
    const dir = `projects/${p.folder}`;
    const keyOf = (i: Image) => (isUrl(i.file) ? i.file : `${dir}/${nfc((isVideo(i.file) && posterOf(i.file, p.files)) || i.file)}`);
    const heroes = heroList(f.hero ?? '');
    const make = (i: Image, alt: string) => {
      const ref = image(keyOf(i), i, i.alt ?? alt);
      const h = heroes.find((x) => !x.word && nfc(x.file) === nfc(i.file));
      if (h) tableArt.push({ slug: p.slug, image: ref, ...(h.always ? { always: true } : {}) });
      return ref;
    };
    const cover = p.blocks.find((b) => b.type === 'cover')!;
    const coverImage = make(cover.images[0], aria.coverAlt(f.title, f.kind));
    const rest = p.blocks.filter((b) => b.type !== 'cover');
    const total = rest.flatMap((b) => b.images).length;
    let n = 0;
    const next = (i: Image, label?: string) => {
      const alt = aria.imageAlt(f.title, ++n, total);
      return make(i, label ?? alt);
    };
    // A draft may still break the rules (warnings): an empty block is left out, a group of one is an image, a group stops at 6.
    const blocks = rest.flatMap((b): ProjectBlock[] => {
      const label = b.labels[0]?.text;
      const images = b.images.map((i) => next(i, b.type === 'image' ? label : i.label?.text));
      const extra = { ...(label ? { label } : {}), ...(b.note ? { note: note(b.note) } : {}) };
      if (!images.length) return [];
      if (b.type === 'section') return [{ t: 'section', title: b.title ?? '', images }];
      if (b.type === 'grid') {
        const items = images.map((im, i) => ({ image: im, ...(b.images[i].label ? { caption: caption(b.images[i].label!.text) } : {}) }));
        return [{ t: 'grid', items, ...(b.note ? { note: note(b.note) } : {}) }];
      }
      if (b.type === 'image' || images.length === 1) return [{ t: 'image', image: images[0], ...extra }];
      return [{ t: 'group', images: images.slice(0, 6), ...extra }];
    });
    return {
      slug: p.slug, title: f.title, kind: f.kind, tech: f.tech, palette: f.palette ?? site.defaultPalette,
      ...(f.year ? { year: f.year } : {}), ...(f.context ? { context: f.context } : {}),
      credits: cover.labels.map((x) => credit(x.text)),
      ...(cover.note ? { opening: note(cover.note) } : {}),
      ...(f.link ? { link: { label: f.link.label, href: f.link.url } } : {}),
      cover: coverImage, blocks, boards: !!f.boards, draft: f.draft,
    };
  });

  // the newest first: by start year, then by end year (still going = latest)
  const end = (e: { to?: string }) => (e.to ? year(e.to) : 9999);
  const items = [...timeline].sort((a, b) => year(b.from) - year(a.from) || end(b) - end(a));
  const experiences: Experience[] = items.map((e) => {
    const draft = !!e.draft;
    const hidden = draft && !staging; // a draft keeps its line but loses the pull tab
    const to = e.to ? (e.to === e.from ? '' : ` – ${e.to}`) : ' → now';
    const target = e.project ? slugOf(e.project) : undefined;
    const seeSlug = e.see?.project ? slugOf(e.see.project) : undefined;
    const seeHref = e.see?.url ?? (seeSlug ? `/work/${seeSlug}/` : undefined);
    return {
      kind: e.kind, when: e.when ?? `${e.from}${to}`, title: e.title, where: e.where, now: e.kind === 'work' && !e.to,
      ...(target ? { href: `/work/${target}/` } : {}),
      ...(e.more && !hidden ? { more: para(e.more) } : {}),
      ...(e.see && seeHref && !hidden ? { see: { label: e.see.label, href: seeHref } } : {}),
      draft,
    };
  });

  const social = site.socials.find((s) => s.id === site.path.story.social)!;
  const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);
  const tokens = (s: string, vars: Record<string, string | number>) => s.replace(/\{(count|year)\}/g, (m, k: string) => String(vars[k] ?? m));
  const vars = { count: projects.length, year: now.getFullYear() };
  const fileImage = (name: string, alt: string) => image(`files/${nfc(name)}`, undefined, alt);

  const aboutText: Inline[][] = l.aboutParas.map((x) => para(x.text));
  return {
    site: {
      name: site.name, defaultPalette: site.defaultPalette,
      meta: { url: site.meta.url.replace(/\/+$/, ''), title: site.meta.title, description: site.meta.description, share: fileImage(site.meta.share, site.meta.title) },
      hero: { ...site.hero, title: lines(site.hero.title), hintLink: tokens(site.hero.hintLink, vars) },
      work: site.work,
      about: { title: about.title, portrait: fileImage(about.portrait.file, about.portrait.alt), text: aboutText, note: about.note, tickets: about.tickets },
      path: { title: site.path.title, intro: site.path.intro, story: { label: site.path.story.label, href: social.url } },
      contact: { title: lines(site.contact.title), note: site.contact.note, draft: site.contact.draft && staging, email: site.contact.email, colophon: tokens(site.contact.colophon, vars) },
      socials: site.socials,
    },
    labels, projects, timeline: experiences, palettes,
    tableArt,
  };
}
