// Upload checks on the image files (metadata only, no encoding): what the site cannot read, what is too big or too small.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, extname } from 'node:path';
import type { Problem } from '../content/problem.ts';
import { sizeOf } from './encode.ts';
import type { Ref } from '../content/refs.ts';

const MB = 1024 * 1024;
const LIMIT = 20 * MB; // GitHub's upload page stops at 25 MB
const GIF_MAX = 1 * MB;
const SMALL = 1000; // longest side below this looks soft on a retina screen
const HUGE = 6000;
const READABLE = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'];
const VIDEO = ['.mp4', '.webm'];
const OTHER_IMAGES = ['.heic', '.heif', '.tif', '.tiff', '.psd', '.ai', '.bmp', '.raw']; // known, but unreadable here

const q = (s: string) => `"${s}"`;
// Quoted because the filter holds parentheses and a star. The poster is the first frame as a still, with the video's name.
export function ffmpegCommands(gif: string) {
  const mp4 = gif.replace(/\.gif$/i, '.mp4');
  const still = gif.replace(/\.gif$/i, '.png');
  return {
    command: `ffmpeg -i ${q(gif)} -an -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -c:v libx264 -crf 26 -pix_fmt yuv420p -movflags +faststart ${q(mp4)}`,
    posterCommand: `ffmpeg -i ${q(gif)} -frames:v 1 ${q(still)}`,
  };
}

const round = (n: number) => Math.round(n * 10) / 10;

export async function guardImages(refs: Ref[]): Promise<Problem[]> {
  const out: Problem[] = [];
  const add = (level: Problem['level'], file: string, key: string, args: Record<string, unknown> = {}) =>
    out.push({ level, file, key: `image.${key}`, args: { file, ...args } });

  const files = new Map<string, Ref | undefined>(); // every file the content names; poster refs also name their videos
  for (const r of refs) {
    if (r.url) continue;
    files.set(r.file, r);
    for (const k of Object.values(r.video ?? {})) if (k) files.set(`${dirname(r.file)}/${basename(k)}`, undefined); // the video sits beside its poster
  }

  const seen = new Map<string, string>(); // content hash -> first file with it
  for (const [file, ref] of files) {
    if (!existsSync(file)) continue; // a missing file is the content check's finding
    const ext = extname(file).toLowerCase();
    const size = statSync(file).size;
    const mb = round(size / MB);
    if (!(ref ? READABLE : VIDEO).includes(ext)) {
      add('error', file, 'format', { ext });
      continue;
    }
    if (ext === '.gif' && size > GIF_MAX) {
      add('error', file, 'gifTooBig', { mb, ...ffmpegCommands(file) });
      continue;
    }
    if (size > LIMIT) {
      add('error', file, 'tooBig', { mb });
      continue;
    }
    const bytes = readFileSync(file);
    const hash = createHash('sha1').update(bytes).digest('hex');
    if (seen.has(hash)) add('warn', file, 'duplicate', { other: seen.get(hash) });
    else seen.set(hash, file);
    if (!ref) continue;
    try {
      const { w, h } = await sizeOf(bytes);
      const longest = Math.max(w, h);
      if (longest > HUGE || size > 8 * MB) add('warn', file, 'huge', { w, h, mb, max: HUGE });
      else if (longest < SMALL && !ref.poster) add('warn', file, 'small', { w, h, min: SMALL });
    } catch (e) {
      add('error', file, 'unreadable', { reason: (e as Error).message });
    }
  }

  // Images sitting in a project folder that no reference names: missing from the page, so an error unless it is a draft.
  const dirs = new Map(refs.filter((r) => r.key.startsWith('projects/')).map((r) => [dirname(r.file), r.draft]));
  for (const [d, draft] of dirs) {
    for (const name of readdirSync(d)) {
      const ext = extname(name).toLowerCase();
      if ([...READABLE, ...OTHER_IMAGES, ...VIDEO].includes(ext) && !files.has(`${d}/${name}`)) add(draft ? 'warn' : 'error', `${d}/${basename(name)}`, 'unused');
    }
  }
  return out;
}
