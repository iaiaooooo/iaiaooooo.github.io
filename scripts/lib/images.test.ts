// The image step on small generated files: EXIF rotation, no metadata, never upscaled, drafts kept out, upload checks.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import sharp from 'sharp';
import { encode, hashOf, sizeOf, widthsFor } from './encode.ts';
import { emit } from './emit.ts';
import { guardImages } from './guard.ts';
import type { Ref } from '../content/refs.ts';

const tmp = mkdtempSync(join(tmpdir(), 'images-'));
process.chdir(tmp); // the scripts work with paths from the repo root
mkdirSync('content/projects/p', { recursive: true });
after(() => rmSync(tmp, { recursive: true }));

const solid = (w: number, h: number, c: string) => sharp({ create: { width: w, height: h, channels: 3, background: c } });
const ref = (name: string, o: Partial<Ref> = {}): Ref => ({ key: `projects/p/${name}`, file: `content/projects/p/${name}`, draft: false, ...o });

test('a phone photo turned by EXIF keeps its real size, and the output carries no metadata', async () => {
  const photo = await solid(400, 200, '#c33').jpeg().withMetadata({ orientation: 6, exif: { IFD0: { Copyright: 'someone' } } }).toBuffer();
  assert.deepEqual(await sizeOf(photo), { w: 200, h: 400 });
  const m = await encode(photo, hashOf(photo), join(tmp, 'cache1'));
  assert.deepEqual([m.w, m.h, m.ws], [200, 400, [200]]);
  const out = await sharp(join(tmp, 'cache1', `${hashOf(photo)}-200.webp`)).metadata();
  assert.deepEqual([out.width, out.height, out.exif, out.orientation], [200, 400, undefined, undefined]);
});

test('widths are never upscaled and a near-step original is not added', () => {
  assert.deepEqual(widthsFor(300), [300]);
  assert.deepEqual(widthsFor(750), [480, 750]);
  assert.deepEqual(widthsFor(1000), [480, 960]);
  assert.deepEqual(widthsFor(1152), [480, 960, 1152]);
  assert.deepEqual(widthsFor(4000), [480, 960, 1600]);
});

test('production emits only published images, and keeps draft ids in the manifest without files', async () => {
  const files = { 'pub.png': '#e44', 'secret.png': '#44e' };
  for (const [name, c] of Object.entries(files)) writeFileSync(`content/projects/p/${name}`, await solid(900, 600, c).png().toBuffer());
  mkdirSync('public/img', { recursive: true });
  writeFileSync('public/img/stale.jpg', 'old');
  const refs = [ref('pub.png', { share: true }), ref('secret.png', { draft: true })];
  const { manifest } = await emit(refs, { cache: '.media', out: 'public/img', production: true, prune: false });
  const [pub, secret] = [manifest['projects/p/pub.png'], manifest['projects/p/secret.png']];
  assert.deepEqual([pub.ws, secret.ws, secret.draft], [[480, 900], [], true]);
  const names = await readdir('public/img');
  assert.deepEqual(names.sort(), [`${pub.id}-480.webp`, `${pub.id}-900.webp`, `${pub.id}-share.jpg`].sort());
  const staging = await emit(refs, { cache: '.media', out: 'public/img', production: false, prune: false });
  assert.equal(staging.manifest['projects/p/secret.png'].ws.length, 2);
});

test('a video is copied as it is and its poster carries the public paths', async () => {
  writeFileSync('content/projects/p/loop.mp4', 'not really a video');
  writeFileSync('content/projects/p/poster.png', await solid(329, 224, '#222').png().toBuffer());
  const poster = ref('poster.png', { poster: true, video: { mp4: 'projects/p/loop.mp4' } });
  const { manifest } = await emit([poster], { cache: '.media', out: 'public/img', production: true, prune: false });
  const e = manifest['projects/p/poster.png'];
  assert.deepEqual([e.w, e.h, e.ws], [329, 224, [329]]);
  assert.match(e.video!.mp4, /^\/img\/[0-9a-f]{10}\.mp4$/);
  assert.equal(readFileSync('public' + e.video!.mp4, 'utf8'), 'not really a video');
});

test('the upload guard: formats, size, GIF over 1 MB with the ffmpeg command, duplicates, unused (an error unless a draft), small', async () => {
  const d = 'content/projects/q/';
  mkdirSync(d);
  writeFileSync(d + 'IMG_1.HEIC', 'x');
  writeFileSync(d + 'big.gif', Buffer.alloc(1.2 * 1024 * 1024));
  writeFileSync(d + 'huge.png', Buffer.alloc(21 * 1024 * 1024));
  const tiny = await solid(100, 100, '#999').png().toBuffer();
  writeFileSync(d + 'tiny.png', tiny);
  writeFileSync(d + 'tiny-copy.png', tiny);
  writeFileSync(d + 'forgotten.png', tiny);
  const names = ['IMG_1.HEIC', 'big.gif', 'huge.png', 'tiny.png', 'tiny-copy.png'];
  const found = await guardImages(names.map((n) => ref(n, { file: d + n })));
  const by = (k: string) => found.filter((p) => p.key === `image.${k}`);
  assert.equal(by('format')[0].args.ext, '.heic');
  assert.equal(by('tooBig')[0].level, 'error');
  const gif = by('gifTooBig')[0];
  assert.equal(gif.level, 'error');
  assert.equal(
    gif.args.command,
    'ffmpeg -i "content/projects/q/big.gif" -an -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -c:v libx264 -crf 26 -pix_fmt yuv420p -movflags +faststart "content/projects/q/big.mp4"'
  );
  assert.equal(by('duplicate')[0].args.other, d + 'tiny.png');
  assert.equal(by('small').length, 2);
  assert.deepEqual(by('unused').map((p) => p.args.file), [d + 'forgotten.png']);
  assert.ok(by('unused').every((p) => p.level === 'error')); // the published page would miss it
  const draft = await guardImages(names.map((n) => ref(n, { file: d + n, draft: true })));
  assert.equal(draft.find((p) => p.key === 'image.unused')?.level, 'warn');
});
