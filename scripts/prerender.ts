// After `vite build`: one HTML file per page with its own <head> (title, description, social preview) and,
// on a project, its palette already on <html>, so the first frame has the right colour. The body stays empty (D2).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { projects } from '../src/content.ts';
import { headFor, headTags } from '../src/lib/head.ts';
import type { Route } from '../src/lib/router.ts';

const template = await readFile('dist/index.html', 'utf8');
if (!template.includes('<!--head-->')) throw new Error('dist/index.html has no <!--head--> placeholder');

const page = (route: Route, palette?: string) =>
  template
    .replace('<!--head-->', headTags(headFor(route)))
    .replace('<html lang="en">', palette ? `<html lang="en" data-palette="${palette}">` : '<html lang="en">');

await writeFile('dist/index.html', page({ page: 'home' }));
await writeFile('dist/404.html', page({ page: 'missing' }));
for (const p of projects) {
  await mkdir(`dist/work/${p.slug}`, { recursive: true });
  await writeFile(`dist/work/${p.slug}/index.html`, page({ page: 'project', slug: p.slug }, p.palette));
}
console.log(`prerender: ${projects.length + 2} pages`);
