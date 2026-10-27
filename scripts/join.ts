// Content + image manifest -> src/generated/content.json (what src/content.ts reads) and palettes.css.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build, type Manifest } from './content/build.ts';
import { staging } from './content/env.ts';
import { loadContent } from './content/load.ts';
import { report } from './content/report.ts';
import { paletteCss } from './lib/palette.ts';

const loaded = loadContent();
if (loaded.problems.some((p) => p.level === 'error')) {
  report(loaded.problems);
  process.exit(1);
}

const manifest: Manifest = JSON.parse(await readFile('src/generated/images.json', 'utf8').catch(() => '{}'));
const content = build(loaded, manifest, staging());
await mkdir('src/generated', { recursive: true });
await writeFile('src/generated/content.json', JSON.stringify(content));
await writeFile('src/generated/palettes.css', paletteCss(content.palettes));
console.log(`content: ${content.projects.length} projects, ${content.timeline.length} experiences, ${content.palettes.length} palettes (${staging() ? 'staging' : 'production'})`);
