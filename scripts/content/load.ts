// Reads content/ and validates each file on its own (shape, files named, links). The cross-checks are in checks.ts.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { z } from 'zod';
import type { Problem } from './problem.ts';
import { parseYaml, type Parsed } from './yaml.ts';
import { About, check, Labels, Palettes, Project, Site, Timeline } from './schema.ts';
import { parsePage, type PageBlock, type PageImage } from './page.ts';
import { paragraphs, textBlocks, textLines } from './prose.ts';
import { slugify } from './text.ts';

export type Image = PageImage;
export type Para = { text: string; line: number };
// blocks: as she wrote them, the cover among them; paras: every line of text on the page (labels and titles too)
export type ProjectSrc = {
  folder: string; slug: string; dir: string; file: string; fm: z.output<typeof Project>; doc: Parsed;
  blocks: PageBlock[]; paras: Para[]; files: string[];
};
export type Loaded = {
  problems: Problem[]; projects: ProjectSrc[];
  site?: z.output<typeof Site>; siteDoc?: Parsed; about?: z.output<typeof About>; aboutDoc?: Parsed; aboutParas: Para[];
  labels?: z.output<typeof Labels>; labelsDoc?: Parsed; timeline?: z.output<typeof Timeline>['items']; timelineDoc?: Parsed;
  palettes?: z.output<typeof Palettes>['palettes']; palettesText: string; files: string[];
  folders: string[]; order: Para[]; // every project folder; the names in content/ordine.txt, top to bottom
};

const read = (f: string) => readFileSync(f, 'utf8').replace(/^﻿/, '').replace(/\r\n?/g, '\n'); // BOM and Windows line ends
const dirs = (d: string) => (existsSync(d) ? readdirSync(d).filter((n) => !n.startsWith('_') && !n.startsWith('.') && statSync(`${d}/${n}`).isDirectory()) : []);

// "---\nfront matter\n---\nbody" -> its parts, with the line where each starts
function split(text: string, file: string): { fm?: string; body: string; bodyLine: number; problem?: Problem } {
  if (!/^---[ \t]*\n/.test(text)) return { body: text, bodyLine: 1, problem: { level: 'error', file, line: 1, key: 'frontmatter.missing', args: {} } };
  const rows = text.split('\n');
  const end = rows.findIndex((r, i) => i > 0 && /^---[ \t]*$/.test(r));
  if (end < 0) return { body: '', bodyLine: 1, problem: { level: 'error', file, line: 1, key: 'frontmatter.unclosed', args: {} } };
  return { fm: rows.slice(1, end).join('\n'), body: rows.slice(end + 1).join('\n'), bodyLine: end + 2 };
}

// The fields on top as zod reads them: tech is a list, boards and draft true or false.
const value = (k: string, v: string): unknown =>
  k === 'tech' ? v.split(',').map((t) => t.trim()).filter(Boolean)
  : (k === 'boards' || k === 'draft') && /^(true|false)$/.test(v) ? v === 'true' : v;

export const coverOf = (p: ProjectSrc) => p.blocks.find((b) => b.type === 'cover')?.images[0];
export const imagesOf = (p: ProjectSrc) => p.blocks.flatMap((b) => b.images);

export function loadContent(root = 'content'): Loaded {
  const out: Loaded = { problems: [], projects: [], aboutParas: [], palettesText: '', files: [], folders: [], order: [] };
  const put = (p: Problem[]) => out.problems.push(...p);

  // a YAML file (or the front matter of a .md): parse, then check the shape
  function load<S extends z.ZodType>(schema: S, text: string, file: string, firstLine = 1) {
    const r = parseYaml(text, file, firstLine);
    if (r.problem) return put([r.problem]), undefined;
    const c = check(schema, r.parsed!.data, file, r.parsed!);
    put(c.problems);
    return c.data ? { data: c.data, doc: r.parsed! } : undefined;
  }
  const file = (name: string) => `${root}/${name}`;

  const site = load(Site, read(file('site.yaml')), file('site.yaml'));
  Object.assign(out, { site: site?.data, siteDoc: site?.doc });
  const labels = load(Labels, read(file('labels.yaml')), file('labels.yaml'));
  Object.assign(out, { labels: labels?.data, labelsDoc: labels?.doc });
  const tl = load(Timeline, read(file('timeline.yaml')), file('timeline.yaml'));
  Object.assign(out, { timeline: tl?.data.items, timelineDoc: tl?.doc });

  const aboutFile = file('about.md');
  const about = split(read(aboutFile), aboutFile);
  if (about.problem) put([about.problem]);
  else {
    const a = load(About, about.fm!, aboutFile, 2);
    Object.assign(out, { about: a?.data, aboutDoc: a?.doc, aboutParas: paragraphs(about.body, about.bodyLine) });
  }

  // palettes.json: JSON errors first (YAML reads JSON too, so the same line lookup works afterwards)
  const pf = file('palettes.json');
  out.palettesText = read(pf);
  try {
    JSON.parse(out.palettesText);
    const p = load(Palettes, out.palettesText, pf);
    out.palettes = p?.data.palettes;
  } catch (e) {
    const line = /line (\d+)/.exec(String(e))?.[1];
    put([{ level: 'error', file: pf, line: line ? +line : undefined, key: 'json.syntax', args: { detail: String(e).replace(/^SyntaxError: /, '') } }]);
  }

  out.files = existsSync(file('files')) ? readdirSync(file('files')) : [];

  // one project folder per line; blank lines and # comments do not count
  const orderFile = file('ordine.txt');
  if (existsSync(orderFile)) out.order = read(orderFile).split('\n').map((t, i) => ({ text: t.trim(), line: i + 1 })).filter((x) => x.text && !x.text.startsWith('#'));

  out.folders = dirs(file('projects'));
  for (const folder of out.folders) {
    const dir = `${root}/projects/${folder}`;
    const pageFile = `${dir}/progetto.txt`;
    const files = readdirSync(dir).filter((n) => !n.startsWith('.') && statSync(`${dir}/${n}`).isFile());
    if (!existsSync(pageFile)) {
      put([{ level: 'error', file: dir, key: 'project.noPage', args: { folder, files } }]);
      continue;
    }
    const page = parsePage(read(pageFile));
    put(page.problems.map((x) => ({ ...x, file: pageFile })));
    if (!page.clean) continue; // a broken page is fixed first: what it names is not checked yet
    const { head, link } = page;
    const data = { ...Object.fromEntries(Object.entries(head).map(([k, v]) => [k, value(k, v.text)])), ...(link ? { link: { label: link.label.text, url: link.url.text } } : {}) };
    const doc: Parsed = { data, lineOf: (path) => (path[0] === 'link' ? link?.[path[1] === 'url' ? 'url' : 'label'].line : head[String(path[0])]?.line) };
    const c = check(Project, data, pageFile, doc);
    put(c.problems);
    if (!c.data) continue;
    const paras = page.blocks.flatMap((b) => [
      ...(b.title ? [{ text: b.title, line: b.line }] : []), ...b.labels,
      ...(b.note?.title ? [{ text: b.note.title, line: b.note.line }] : []), ...(b.note ? textLines(textBlocks(b.note.text)) : []),
    ]);
    out.projects.push({ folder, slug: slugify(folder), dir, file: pageFile, fm: c.data, doc, blocks: page.blocks, paras, files });
  }
  return out;
}
