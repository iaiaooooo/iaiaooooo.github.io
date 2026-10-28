// The shape of every content file (zod), and the translation of a zod issue into a Problem with the file line.
import { z } from 'zod';
import type { Fx, TicketTile, Tech } from '../../src/content.ts';
import type { Problem } from './problem.ts';
import { closest } from './text.ts';
import type { Parsed, Path } from './yaml.ts';

// A number is accepted where a text is expected ("year: 2022"); an empty value is "not written" (see dropNulls).
const Text = z.preprocess((v) => (typeof v === 'number' ? String(v) : v), z.string().min(1));
const Color = z.string().regex(/^(#[0-9a-fA-F]{6}|paper|ink|var\(--(paper|ink)\))$/);
const Bool = z.boolean();

const Img = z.strictObject({
  file: Text, caption: Text.optional(), alt: Text.optional(), hero: Bool.optional(), mobile: Text.optional(),
  poster: Text.optional(), webm: Text.optional(), w: z.number().optional(), h: z.number().optional(),
});
const Item = z.preprocess((v) => (typeof v === 'string' ? { file: v } : v), Img); // "- photo.png" is as good as "- { file: photo.png }"
const techs = ['handmade', 'digital'] as const satisfies readonly Tech[];

export const Project = z.strictObject({
  title: Text, kind: Text,
  tech: z.preprocess((v) => (typeof v === 'string' ? [v] : v), z.array(z.enum(techs)).min(1)),
  palette: Text.optional(), order: z.number().optional(), year: Text.optional(), context: Text.optional(), role: Text.optional(),
  with: Text.optional(), credits: z.preprocess((v) => (typeof v === 'string' ? [v] : v), z.array(Text).min(1)).optional(),
  link: z.strictObject({ label: Text, url: Text }).optional(),
  boards: Bool.optional(), processTitle: Text.optional(), draft: Bool,
  cover: z.union([Text, Img]).optional(), finished: z.array(Item).optional(), process: z.array(Item).optional(),
});

const Entry = z.strictObject({
  kind: z.enum(['work', 'study']), from: Text, to: Text.optional(), when: Text.optional(), title: Text, where: Text,
  project: Text.optional(), more: Text.optional(), draft: Bool.optional(),
  see: z.strictObject({ label: Text, project: Text.optional(), url: Text.optional() }).optional(),
});
export const Timeline = z.strictObject({ items: z.array(Entry) });

const fxs = ['music', 'bridge', 'sea'] as const satisfies readonly Fx[];
const tiles = [
  'checker', 'rays', 'concentric', 'step', 'halftri', 'lframe', 'tri', 'half', 'wedge', 'moon', 'pizza', 'clam', 'square',
] as const satisfies readonly TicketTile[];
export const About = z.strictObject({
  title: Text, portrait: z.strictObject({ file: Text, alt: Text }), note: Text,
  tickets: z.array(z.strictObject({ label: Text, fx: z.enum(fxs), tile: z.enum(tiles) })).min(1).max(4),
});

export const Site = z.strictObject({
  name: Text, defaultPalette: Text,
  meta: z.strictObject({ url: Text, title: Text, description: Text, share: Text }),
  hero: z.strictObject({ eyebrow: Text, title: Text, lede: Text, button: Text, or: Text, hint: Text, hintLink: Text }),
  work: z.strictObject({ title: Text }),
  path: z.strictObject({ title: Text, intro: Text, story: z.strictObject({ label: Text, social: Text }) }),
  contact: z.strictObject({ title: Text, note: Text, draft: Bool, email: Text, colophon: Text }),
  socials: z.array(z.strictObject({ id: z.enum(['instagram', 'behance', 'linkedin']), label: Text, url: Text })).min(1),
});

export const LABELS = [
  'navWork', 'navAbout', 'navHi', 'filterAll', 'filterHandmade', 'filterDigital', 'shuffle', 'swatch', 'now', 'kindWork',
  'kindStudy', 'copy', 'copied', 'back', 'myPart', 'with', 'workTable', 'sheets', 'more', 'fewer', 'nextOnTable', 'allWork',
  'draft', 'draftProject', 'notFound', 'notFoundTitle',
] as const;
export const Labels = z.strictObject(Object.fromEntries(LABELS.map((k) => [k, Text])) as Record<(typeof LABELS)[number], typeof Text>);

export const Palettes = z.strictObject({
  palettes: z.array(
    z.strictObject({
      name: z.string().regex(/^[a-z0-9-]+$/), bg: Color, on: Color, a1: Color, a2: Color.optional(), mark: Color,
      pool: Bool.optional(), dark: Bool.optional(), eve: z.strictObject({ sheet: Color.optional(), mark: Color.optional() }).optional(),
    }),
  ),
});

// An empty value ("year:") means "not written": drop it so optional fields stay optional and required ones read "missing".
export function dropNulls(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(dropNulls);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== null).map(([k, x]) => [k, dropNulls(x)]));
  return v;
}

// The keys the schema allows at `path` (for "did you mean"); [] when unknown.
function allowedAt(schema: unknown, path: Path): string[] {
  let s = schema as { _zod?: { def?: any } } | undefined;
  const unwrap = (): void => {
    const d = s?._zod?.def;
    if (!d) return;
    if (d.innerType) (s = d.innerType), unwrap();
    else if (d.type === 'pipe') (s = d.out), unwrap();
    else if (d.type === 'union') s = d.options.find((o: any) => o._zod.def.type === 'object') ?? s;
  };
  unwrap();
  for (const p of path) {
    const d = s?._zod?.def;
    s = typeof p === 'number' ? d?.element : d?.shape?.[p];
    unwrap();
  }
  return Object.keys(s?._zod?.def?.shape ?? {});
}

const at = (data: unknown, path: Path) => path.reduce<any>((v, k) => v?.[k], data);
// "finished[2].file"
export const name = (path: Path) => path.reduce<string>((s, p) => (typeof p === 'number' ? `${s}[${p + 1}]` : s ? `${s}.${p}` : String(p)), '');

export function check<S extends z.ZodType>(schema: S, data: unknown, file: string, doc: Parsed): { data?: z.output<S>; problems: Problem[] } {
  const clean = dropNulls(data);
  const r = schema.safeParse(clean);
  if (r.success) return { data: r.data, problems: [] };
  const out: Problem[] = [];
  for (const issue of r.error.issues) {
    const path = issue.path as Path;
    const base = { level: 'error' as const, file };
    const here = { ...base, line: doc.lineOf(path) };
    if (issue.code === 'unrecognized_keys') {
      const allowed = allowedAt(schema, path);
      for (const key of issue.keys) {
        out.push({ ...base, line: doc.lineOf([...path, key]), key: 'field.unknown', args: { field: name([...path, key]), suggestion: closest(key, allowed), allowed } });
      }
    } else if (issue.code === 'invalid_value') {
      const value = String(at(clean, path));
      const allowed = issue.values.map(String);
      out.push({ ...here, key: 'field.enum', args: { field: name(path.filter((p) => typeof p === 'string')), value, allowed, suggestion: closest(value, allowed) } });
    } else if (issue.code === 'invalid_type' && at(clean, path) === undefined) {
      out.push({ ...base, line: doc.lineOf(path.slice(0, -1)), key: 'field.missing', args: { field: name(path) } });
    } else if (issue.code === 'invalid_type') {
      const v = at(clean, path);
      out.push({ ...here, key: 'field.type', args: { field: name(path), expected: issue.expected, got: Array.isArray(v) ? 'array' : typeof v } });
    } else if (issue.code === 'too_small') {
      out.push({ ...here, key: 'field.empty', args: { field: name(path) } });
    } else if (issue.code === 'invalid_format') {
      out.push({ ...here, key: 'field.color', args: { field: name(path), value: String(at(clean, path)) } });
    } else out.push({ ...here, key: 'field.invalid', args: { field: name(path), detail: issue.message } });
  }
  return { problems: out };
}
