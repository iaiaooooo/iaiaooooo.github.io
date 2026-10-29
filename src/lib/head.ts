// Title, description and social preview of each page: the prerender writes all the tags, the router sets the title.
import { bySlug, labels, site, type ImageRef, type Para, type Project } from '../content.ts';
import { COVER_SIZES, shareUrl, srcset } from './media.ts';
import type { Route } from './router.ts';

type Head = { title: string; description: string; path: string; image: string; cover?: ImageRef; noindex?: boolean };

const plain = (p: Para): string => p.map((n) => (n.t === 'text' ? n.v : plain(n.c))).join('');
// Whole sentences that fit in 160 characters (what Google shows); a first sentence too long for it is cut at a word.
function summary(text: string, max = 160) {
  let out = '';
  for (const s of text.match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g) ?? []) {
    if ((out + s).trim().length > max) break;
    out += s;
  }
  if (out.trim()) return out.trim();
  const cut = text.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:]+$/, '') + '…';
}

// The page description: the start of the first paragraph.
const opening = (p: Project) => {
  const first = p.notes.flatMap((n) => n.blocks).find((b) => b.t === 'p');
  return first?.t === 'p' ? summary(first.lines.map(plain).join(' ')) : p.kind;
};
// A hotlinked draft image is already an absolute URL.
const share = (im: ImageRef) => im.url ?? site.meta.url + shareUrl(im);

export function headFor(r: Route): Head {
  if (r.page === 'project') {
    const p = bySlug[r.slug];
    return { title: `${p.title} — ${site.name}`, description: opening(p), path: `/work/${p.slug}/`, image: share(p.cover), cover: p.cover };
  }
  const { title, description, share: img } = site.meta;
  if (r.page === 'missing') {
    return { title: `${labels.notFoundTitle} — ${site.name}`, description, path: '/', image: share(img), noindex: true };
  }
  return { title, description, path: '/', image: share(img) };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function headTags(h: Head) {
  const url = site.meta.url + h.path;
  const c = h.cover;
  return [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}">`,
    h.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:title" content="${esc(h.title)}">`,
    `<meta property="og:description" content="${esc(h.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${esc(h.image)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    c && !c.url && `<link rel="preload" as="image" type="image/webp" imagesrcset="${srcset(c)}" imagesizes="${COVER_SIZES}" fetchpriority="high">`,
  ]
    .filter(Boolean)
    .join('\n    ');
}
