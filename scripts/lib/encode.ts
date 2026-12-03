// Image encoding: EXIF-aware size, the WebP widths, the dominant colour, and the content-hash cache in .media/.
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

export const STEPS = [480, 960, 1600];
const RECIPE = `webp-q76-${STEPS.join('-')}-v1`; // part of the hash: change the encoding and every URL changes with it
const OPEN = { failOn: 'error' } as const; // a warning in a phone JPEG must not stop the build

export type Meta = { w: number; h: number; ws: number[]; color: string };

export const hashOf = (bytes: Buffer, extra = RECIPE) => createHash('sha1').update(extra).update(bytes).digest('hex').slice(0, 10);

// Never upscaled. The original width is kept only when it sits well above the last step (1000 px: 480 and 960 are enough).
export function widthsFor(w: number): number[] {
  const ws = STEPS.filter((s) => s <= w);
  if (w < STEPS.at(-1)! && w > (ws.at(-1) ?? 0) * 1.12) ws.push(w);
  return ws;
}

// metadata() reports the size before the EXIF rotation: a phone photo with orientation 6..8 is turned on its side.
export async function sizeOf(bytes: Buffer, animated = false) {
  const m = await sharp(bytes, { ...OPEN, animated }).metadata();
  const h = (animated ? m.pageHeight : m.height) ?? m.height!;
  return (m.orientation ?? 1) >= 5 ? { w: h, h: m.width! } : { w: m.width!, h };
}

export async function isAnimated(bytes: Buffer) {
  return ((await sharp(bytes, OPEN).metadata()).pages ?? 1) > 1;
}

// A cut-out (any transparent pixel) gets no mat: the mat stays behind it after loading, so it sits on the paper instead.
async function dominant(bytes: Buffer) {
  if (!(await sharp(bytes, OPEN).stats()).isOpaque) return 'transparent';
  const { dominant: d } = await sharp(bytes, OPEN).rotate().resize(96, 96, { fit: 'inside' }).flatten({ background: '#fbfaf7' }).stats();
  return '#' + [d.r, d.g, d.b].map((v) => v.toString(16).padStart(2, '0')).join('');
}

// Metadata is dropped (GPS included) because sharp writes none unless asked to.
async function variant(bytes: Buffer, width: number, animated: boolean) {
  return sharp(bytes, { ...OPEN, animated })
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 76, smartSubsample: true })
    .toBuffer({ resolveWithObject: true });
}

// Reads the cache when every file is there, otherwise encodes and writes it. `fresh` tells the caller which happened.
export async function encode(bytes: Buffer, id: string, cache: string): Promise<Meta & { fresh: boolean }> {
  const meta = join(cache, `${id}.json`);
  const files = (ws: number[]) => ws.map((w) => join(cache, `${id}-${w}.webp`));
  if (existsSync(meta)) {
    const m: Meta = JSON.parse(await readFile(meta, 'utf8'));
    if (files(m.ws).every(existsSync)) return { ...m, fresh: false };
  }
  await mkdir(cache, { recursive: true });
  const animated = await isAnimated(bytes);
  const { w: ow } = await sizeOf(bytes, animated);
  const ws = widthsFor(ow);
  let h = 0;
  for (const w of ws) {
    const { data, info } = await variant(bytes, w, animated);
    await writeFile(join(cache, `${id}-${w}.webp`), data);
    h = (animated ? info.pageHeight : info.height) ?? info.height;
  }
  const out = { w: ws.at(-1)!, h, ws, color: await dominant(bytes) };
  await writeFile(meta, JSON.stringify(out));
  return { ...out, fresh: true };
}

// The JPEG crawlers read (WhatsApp, LinkedIn): the first frame, 1200 px at most.
export async function encodeShare(bytes: Buffer, id: string, cache: string) {
  const file = join(cache, `${id}-share.jpg`);
  if (existsSync(file)) return file;
  const data = await sharp(bytes, OPEN)
    .rotate()
    .resize({ width: 1200, withoutEnlargement: true })
    .flatten({ background: '#fbfaf7' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  await writeFile(file, data);
  return file;
}
