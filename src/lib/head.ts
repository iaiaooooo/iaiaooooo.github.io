// Title, description, social preview and structured data of each page: the prerender writes all the tags, the router sets the title.
import { bySlug, labels, site, type ImageRef, type Para, type Project } from '../content.ts';
import { COVER_SIZES, imgUrl, shareUrl, srcset } from './media.ts';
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
  const notes = [p.opening, ...p.blocks.map((b) => (b.t === 'section' ? undefined : b.note))];
  const first = notes.flatMap((n) => n?.blocks ?? []).find((b) => b.t === 'p');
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

// Who made the site and each work, for search engines (schema.org JSON-LD). Only the prerender needs it.
export function structuredData(r: Route): object | undefined {
  const home = site.meta.url + '/';
  const ilaria = { '@type': 'Person', '@id': `${home}#ilaria`, name: site.name, url: home };
  if (r.page === 'project') {
    const p = bySlug[r.slug];
    return {
      '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.title, genre: p.kind, description: opening(p),
      url: `${site.meta.url}/work/${p.slug}/`, image: share(p.cover), creator: ilaria, ...(p.year ? { dateCreated: p.year } : {}),
    };
  }
  if (r.page !== 'home') return undefined;
  const person = { ...ilaria, jobTitle: site.hero.eyebrow, image: site.meta.url + imgUrl(site.about.portrait), sameAs: site.socials.map((s) => s.url) };
  return { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebSite', url: home, name: site.name }, person] };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function headTags(h: Head, data?: object) {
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
    data && `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ');
}
