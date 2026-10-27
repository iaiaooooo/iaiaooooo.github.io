// The image step: encode what the published refs need into the cache, copy it to the public folder, return the manifest.
import { copyFile, mkdir, readdir, readFile, rm, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { cpus } from 'node:os';
import { extname, join } from 'node:path';
import { encode, encodeShare, hashOf, sizeOf, type Meta } from './encode.ts';
import type { Ref } from '../content/refs.ts';

export type Entry = Meta & { id: string; draft: boolean; video?: { mp4: string; webm?: string } };
type Options = { cache: string; out: string; production: boolean; prune: boolean };

const BUDGET_KB: Record<number, number> = { 480: 60, 960: 150, 1600: 350 }; // WebP targets, warned about in the log only

async function pool<T>(items: T[], fn: (t: T) => Promise<void>) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(4, cpus().length) }, async () => { while (i < items.length) await fn(items[i++]); }));
}

export async function emit(refs: Ref[], o: Options) {
  const live = (r: Ref) => !(o.production && r.draft);
  const files = refs.filter((r) => !r.url);
  const ids = new Map<string, { file: string; live: boolean; share: boolean }>(); // one entry per distinct file content
  const idOf = new Map<string, string>(); // key -> id
  for (const r of files) {
    const id = hashOf(await readFile(r.file));
    const prev = ids.get(id);
    ids.set(id, { file: r.file, live: !!prev?.live || live(r), share: !!prev?.share || (!!r.share && live(r)) });
    idOf.set(r.key, id);
  }

  await mkdir(o.cache, { recursive: true });
  await mkdir(o.out, { recursive: true });
  const meta = new Map<string, Meta>();
  const wanted = new Set<string>();
  let encoded = 0;
  await pool([...ids], async ([id, it]) => {
    const bytes = await readFile(it.file);
    if (!it.live) return void meta.set(id, { ...(await sizeOf(bytes)), ws: [], color: '' }); // draft in production: size only, nothing leaves
    const m = await encode(bytes, id, o.cache);
    if (m.fresh) encoded++;
    meta.set(id, m);
    for (const w of m.ws) {
      wanted.add(`${id}-${w}.webp`);
      const kb = (await stat(join(o.cache, `${id}-${w}.webp`))).size / 1024;
      if (BUDGET_KB[w] && kb > BUDGET_KB[w]) console.warn(`images: ${it.file} at ${w}px is ${Math.round(kb)} KB (target ${BUDGET_KB[w]})`);
    }
    if (it.share) wanted.add(await encodeShare(bytes, id, o.cache).then((f) => f.split('/').pop()!));
  });

  // Videos are copied as they are, under a name made from their content.
  const videoPath = new Map<string, string>();
  for (const r of files.filter((r) => r.video && live(r))) {
    for (const key of Object.values(r.video!)) {
      const bytes = await readFile('content/' + key);
      const name = `${hashOf(bytes, 'video')}${extname(key).toLowerCase()}`;
      await copyFile('content/' + key, join(o.out, name));
      wanted.add(name);
      videoPath.set(key, `/img/${name}`);
    }
  }

  const manifest: Record<string, Entry> = {};
  for (const r of [...files].sort((a, b) => a.key.localeCompare(b.key))) {
    const id = idOf.get(r.key)!;
    const { w, h, ws, color } = meta.get(id)!;
    const entry: Entry = { id, w, h, ws, color, draft: r.draft };
    if (r.video && live(r)) entry.video = { mp4: videoPath.get(r.video.mp4)!, ...(r.video.webm && { webm: videoPath.get(r.video.webm)! }) };
    manifest[r.key] = entry;
  }

  // The public folder holds exactly what is wanted: copy what is missing, drop the rest (the cache keeps it).
  for (const name of await readdir(o.out)) if (!wanted.has(name)) await rm(join(o.out, name), { recursive: true });
  for (const name of wanted) {
    const to = join(o.out, name);
    if (!existsSync(to) && existsSync(join(o.cache, name))) await copyFile(join(o.cache, name), to);
  }
  // A CI cache restored from an older key may hold files nobody names any more.
  if (o.prune) for (const name of await readdir(o.cache)) if (![...ids.keys()].some((id) => name.startsWith(id))) await rm(join(o.cache, name));

  return { manifest, encoded, cached: ids.size - encoded, files: wanted.size };
}
