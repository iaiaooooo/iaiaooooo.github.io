// After `vite build`: one HTML file per page with its own <head> and a <noscript> fallback, plus 404.html, sitemap.xml and robots.txt.
// The body stays empty (D2); the tags of a page come from src/lib/head.ts, so the router and the build never disagree.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { projects, site } from '../src/content.ts';
import { headFor, headTags } from '../src/lib/head.ts';
import type { Route } from '../src/lib/router.ts';
import { staging } from './content/env.ts';

const template = await readFile('dist/index.html', 'utf8');
for (const marker of ['<!--head-->', '<!--noscript-->']) if (!template.includes(marker)) throw new Error(`dist/index.html has no ${marker} placeholder`);

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const published = projects.filter((p) => !p.draft);

// Only words that already live in content: the title, the description and the links.
function fallback(route: Route) {
  const h = headFor(route);
  const links =
    route.page === 'home'
      ? `<ul>${published.map((p) => `<li><a href="/work/${p.slug}/">${esc(p.title)}</a></li>`).join('')}</ul>`
      : `<p><a href="/">${esc(site.name)}</a></p>`;
  return `<noscript><h1>${esc(h.title)}</h1><p>${esc(h.description)}</p>${links}</noscript>`;
}

const page = (route: Route, palette?: string) => {
  const head = headFor(route);
  return template
    .replace('<!--head-->', headTags({ ...head, noindex: head.noindex || staging() }))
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
