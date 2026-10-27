// Title, description and social preview of each page: the prerender writes all the tags, the router sets the title.
import { bySlug, labels, site, type ImageRef, type Para } from '../content.ts';
import { COVER_SIZES, shareUrl, srcset } from './media.ts';
import type { Route } from './router.ts';

type Head = { title: string; description: string; path: string; image: string; cover?: ImageRef; noindex?: boolean };

const plain = (p: Para): string => p.map((n) => (n.t === 'text' ? n.v : plain(n.c))).join('');
// A hotlinked draft image is already an absolute URL.
const share = (im: ImageRef) => im.url ?? site.meta.url + shareUrl(im);

export function headFor(r: Route): Head {
  if (r.page === 'project') {
    const p = bySlug[r.slug];
    return { title: `${p.title} — ${site.name}`, description: plain(p.lede), path: `/work/${p.slug}/`, image: share(p.cover), cover: p.cover };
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
