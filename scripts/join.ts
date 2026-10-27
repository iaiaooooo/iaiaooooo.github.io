// Content + image manifest -> src/generated/content.json (what src/content.ts reads) and palettes.css.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build, type Manifest } from './content/build.ts';
import { staging } from './content/env.ts';
import { loadContent } from './content/load.ts';
import { paletteCss } from './lib/palette.ts';

const loaded = loadContent();
const errors = loaded.problems.filter((p) => p.level === 'error');
if (errors.length) {
  for (const p of errors) console.error(`${p.file}${p.line ? `:${p.line}` : ''} ${p.key} ${JSON.stringify(p.args)}`);
  console.error('The content has errors: run `yarn validate` for the explanation.');
  process.exit(1);
}

const manifest: Manifest = JSON.parse(await readFile('src/generated/images.json', 'utf8').catch(() => '{}'));
const content = build(loaded, manifest, staging());
await mkdir('src/generated', { recursive: true });
await writeFile('src/generated/content.json', JSON.stringify(content));
await writeFile('src/generated/palettes.css', paletteCss(content.palettes));
console.log(`content: ${content.projects.length} projects, ${content.timeline.length} experiences, ${content.palettes.length} palettes (${staging() ? 'staging' : 'production'})`);
