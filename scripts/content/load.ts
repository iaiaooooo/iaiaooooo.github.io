// Reads content/ and validates each file on its own (shape, files named, links). The cross-checks are in checks.ts.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { z } from 'zod';
import type { Problem } from './problem.ts';
import { parseYaml, type Parsed, type Path } from './yaml.ts';
import { About, check, Labels, Palettes, Project, Site, Timeline } from './schema.ts';
import { notes, paragraphs, textLines, type NoteSrc } from './prose.ts';
import { slugify } from './text.ts';

export type Image = { file: string; caption?: string; alt?: string; hero?: boolean; mobile?: string; poster?: string; webm?: string; w?: number; h?: number; path: Path };
export type Para = { text: string; line: number };
export type ProjectSrc = {
  folder: string; slug: string; dir: string; file: string; fm: z.output<typeof Project>; doc: Parsed;
  cover?: Image; finished: Image[]; process: Image[]; notes: NoteSrc[]; paras: Para[]; files: string[]; // paras: every line of the notes
};
export type Loaded = {
  problems: Problem[]; projects: ProjectSrc[];
  site?: z.output<typeof Site>; siteDoc?: Parsed; about?: z.output<typeof About>; aboutDoc?: Parsed; aboutParas: Para[];
  labels?: z.output<typeof Labels>; labelsDoc?: Parsed; timeline?: z.output<typeof Timeline>['items']; timelineDoc?: Parsed;
  palettes?: z.output<typeof Palettes>['palettes']; palettesText: string; files: string[];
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

const image = (v: { file: string } & Omit<Image, 'file' | 'path'>, path: Path): Image => ({ ...v, path });

export function loadContent(root = 'content'): Loaded {
  const out: Loaded = { problems: [], projects: [], aboutParas: [], palettesText: '', files: [] };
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

  for (const folder of dirs(file('projects'))) {
    const dir = `${root}/projects/${folder}`;
    const indexFile = `${dir}/index.md`;
    const files = readdirSync(dir).filter((n) => !n.startsWith('.') && statSync(`${dir}/${n}`).isFile());
    if (!existsSync(indexFile)) {
      put([{ level: 'error', file: dir, key: 'project.noIndex', args: { folder, files } }]);
      continue;
    }
    const parts = split(read(indexFile), indexFile);
    if (parts.problem) { put([parts.problem]); continue; }
    const fm = load(Project, parts.fm!, indexFile, 2);
    if (!fm) continue;
    const { data, doc } = fm;
    const cover = typeof data.cover === 'string' ? image({ file: data.cover }, ['cover']) : data.cover ? image(data.cover, ['cover', 'file']) : undefined;
    const ns = notes(parts.body, parts.bodyLine);
    out.projects.push({
      folder, slug: slugify(folder), dir, file: indexFile, fm: data, doc, cover, files,
      finished: (data.finished ?? []).map((v, i) => image(v, ['finished', i, 'file'])),
      process: (data.process ?? []).map((v, i) => image(v, ['process', i, 'file'])),
      notes: ns, paras: textLines(ns),
    });
  }
  return out;
}
