// Title, description and social preview of each page: the prerender writes all the tags, the router sets the title.
import { bySlug, site, type ImageRef } from '../content.ts';
import { COVER_SIZES, imgUrl, srcset } from './media.ts';
import type { Route } from './router.ts';

type Head = { title: string; description: string; path: string; image: string; cover?: ImageRef; noindex?: boolean };

export function headFor(r: Route): Head {
  if (r.page === 'project') {
    const p = bySlug[r.slug];
    const description = p.lede ?? p.text[0];
    return { title: `${p.title} — ${site.name}`, description, path: `/work/${p.slug}/`, image: imgUrl(p.cover), cover: p.cover };
  }
  if (r.page === 'missing') {
    return { title: `Page not found — ${site.name}`, description: site.description, path: '/', image: site.image, noindex: true };
  }
  return { title: site.title, description: site.description, path: '/', image: site.image };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function headTags(h: Head) {
  const url = site.url + h.path;
  return [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}">`,
    h.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:title" content="${esc(h.title)}">`,
    `<meta property="og:description" content="${esc(h.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${site.url + h.image}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    h.cover &&
      `<link rel="preload" as="image" imagesrcset="${srcset(h.cover)}" imagesizes="${COVER_SIZES}" fetchpriority="high">`,
  ]
    .filter(Boolean)
    .join('\n    ');
}
