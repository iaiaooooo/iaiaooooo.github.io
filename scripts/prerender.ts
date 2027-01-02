// After `vite build`: one HTML file per page with its own <head> and a <noscript> fallback, plus 404.html, sitemap.xml and robots.txt.
// The body stays empty (D2); the tags of a page come from src/lib/head.ts, so the router and the build never disagree.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { bySlug, pictures, projects, site, timeline, type Block, type ImageRef, type Inline, type Note, type ProjectBlock } from '../src/content.ts';
import { headFor, headTags, structuredData } from '../src/lib/head.ts';
import { imgUrl } from '../src/lib/media.ts';
import type { Route } from '../src/lib/router.ts';
import { staging } from './content/env.ts';

const template = await readFile('dist/index.html', 'utf8');
for (const marker of ['<!--head-->', '<!--noscript-->']) if (!template.includes(marker)) throw new Error(`dist/index.html has no ${marker} placeholder`);

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const published = projects.filter((p) => !p.draft);

// The page as plain HTML for readers without JavaScript (and the crawlers that do not run it): every text, every image with its alt.
const inl = (c: Inline[]): string =>
  c.map((n) => (n.t === 'text' ? esc(n.v) : n.t === 'link' ? `<a href="${esc(n.href)}">${inl(n.c)}</a>` : `<${n.t}>${inl(n.c)}</${n.t}>`)).join('');
const block = (b: Block) =>
  b.t === 'p' ? `<p>${b.lines.map(inl).join('<br>')}</p>` : `<ul>${(b.t === 'list' ? b.items : b.items.map((i) => i.c)).map((c) => `<li>${inl(c)}</li>`).join('')}</ul>`;
const pic = (im: ImageRef) => `<img src="${imgUrl(im, im.ws.includes(960) ? 960 : im.w)}" alt="${esc(im.alt)}" width="${im.w}" height="${im.h}">`;

function projectText(slug: string) {
  const p = bySlug[slug];
  const facts = [p.kind, p.year, p.context].filter(Boolean).join(' · ');
  const credits = p.credits.length ? `<ul>${p.credits.map((c) => `<li>${c.role ? `${esc(c.role)}: ` : ''}${inl(c.name)}</li>`).join('')}</ul>` : '';
  const note = (n?: Note) => (n?.title ? `<h2>${esc(n.title)}</h2>` : '') + (n?.blocks.map(block).join('') ?? '');
  const captions = (g: Extract<ProjectBlock, { t: 'grid' }>) =>
    `<ul>${g.items.flatMap(({ caption: c }) => (c ? `<li>${c.title ? `${esc(c.title)}: ` : ''}${inl(c.text)}</li>` : [])).join('')}</ul>`;
  const texts = p.blocks.map((b) => (b.t === 'section' ? `<h2>${esc(b.title)}</h2>` : (b.t === 'group' && b.label ? `<p>${esc(b.label)}</p>` : b.t === 'grid' ? captions(b) : '') + note(b.note)));
  const link = p.link ? `<p><a href="${esc(p.link.href)}">${esc(p.link.label)}</a></p>` : '';
  return `<p>${esc(facts)}</p>${credits}${note(p.opening)}${texts.join('')}${link}${pictures(p).map(pic).join('')}`;
}

function homeText() {
  const { hero, work, about, path, contact, socials } = site;
  const works = published.map((p) => `<li><a href="/work/${p.slug}/">${esc(p.title)}</a>, ${esc(p.kind)}</li>`).join('');
  const steps = timeline.map((e) => `<li>${esc(e.when)}: ${esc(e.title)}, ${esc(e.where)}${e.more ? `. ${inl(e.more)}` : ''}</li>`).join('');
  return (
    `<p>${esc(hero.lede)}</p><h2>${esc(work.title)}</h2><ul>${works}</ul>` +
    `<h2>${esc(about.title)}</h2>${pic(about.portrait)}${about.text.map((t) => `<p>${inl(t)}</p>`).join('')}` +
    `<h2>${esc(path.title)}</h2><ul>${steps}</ul>` +
    `<h2>${esc(contact.title.join(' '))}</h2><p><a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a></p>` +
    `<ul>${socials.map((s) => `<li><a href="${esc(s.url)}">${esc(s.label)}</a></li>`).join('')}</ul>`
  );
}

function fallback(route: Route) {
  const h = headFor(route);
  const body =
    route.page === 'home' ? homeText()
    : route.page === 'project' ? `${projectText(route.slug)}<p><a href="/">${esc(site.name)}</a></p>`
    : `<p>${esc(h.description)}</p><p><a href="/">${esc(site.name)}</a></p>`;
  return `<noscript><h1>${esc(h.title)}</h1>${body}</noscript>`;
}

const page = (route: Route, palette?: string) => {
  const head = headFor(route);
  return template
    .replace('<!--head-->', headTags({ ...head, noindex: head.noindex || staging() }, structuredData(route)))
    .replace('<!--noscript-->', fallback(route))
    .replace('<html lang="en">', palette ? `<html lang="en" data-palette="${palette}">` : '<html lang="en">');
};

await writeFile('dist/index.html', page({ page: 'home' }));
await writeFile('dist/404.html', page({ page: 'missing' }));
for (const p of projects) {
  await mkdir(`dist/work/${p.slug}`, { recursive: true });
  await writeFile(`dist/work/${p.slug}/index.html`, page({ page: 'project', slug: p.slug }, p.palette));
}

const urls = ['/', ...published.map((p) => `/work/${p.slug}/`)].map((path) => `  <url><loc>${site.meta.url}${path}</loc></url>`);
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
await writeFile('dist/robots.txt', staging() ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${site.meta.url}/sitemap.xml\n`);
console.log(`prerender: ${projects.length + 2} pages, sitemap with ${urls.length} urls${staging() ? ' (staging: noindex, robots disallow)' : ''}`);
