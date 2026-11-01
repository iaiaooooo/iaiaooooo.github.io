// The images the site uses, as the list the image step reads: only files that exist, drafts left out in production.
import { existsSync } from 'node:fs';
import { staging } from './env.ts';
import { loadContent, type Image, type Loaded } from './load.ts';
import { nfc } from './text.ts';

// key = path under content/; file = path from the repo root; video: keys of the video files (this ref is the poster).
export type Ref = { key: string; file: string; draft: boolean; share?: boolean; poster?: boolean; video?: { mp4: string; webm?: string }; url?: string };

export const isUrl = (f: string) => /^https?:\/\//i.test(f);
export const isVideo = (f: string) => /\.mp4$/i.test(f);
// The poster of a video is the image with its name: x.mp4 -> x.png or x.jpg, in the same folder.
export const posterOf = (video: string, files: string[]) =>
  ['.png', '.jpg'].map((ext) => video.replace(/\.mp4$/i, ext)).find((f) => files.some((x) => nfc(x) === nfc(f)));

export function imageRefs(loaded: Loaded = loadContent(), root = 'content', drafts = staging()): Ref[] {
  const refs = new Map<string, Ref>();
  const add = (r: Ref) => {
    if (!existsSync(r.file) && !r.url) return;
    const old = refs.get(r.key);
    refs.set(r.key, { ...old, ...r, ...(r.share || old?.share ? { share: true } : {}) });
  };
  const at = (rel: string, draft: boolean, extra: Partial<Ref> = {}) =>
    add({ key: rel, file: `${root}/${rel}`, draft, ...extra });

  const share = loaded.site?.meta.share;
  if (share) at(`files/${nfc(share)}`, false, { share: true });
  if (loaded.about) at(`files/${nfc(loaded.about.portrait.file)}`, false);

  for (const p of loaded.projects) {
    const draft = p.fm.draft;
    if (draft && !drafts) continue;
    const dir = `projects/${p.folder}`;
    const one = (i: Image, extra: Partial<Ref> = {}) => {
      if (isUrl(i.file)) return add({ key: i.file, file: '', draft, url: i.file, ...extra });
      const poster = isVideo(i.file) ? posterOf(i.file, p.files) : undefined;
      if (poster) return at(`${dir}/${nfc(poster)}`, draft, { poster: true, video: { mp4: `${dir}/${nfc(i.file)}` }, ...extra });
      at(`${dir}/${nfc(i.file)}`, draft, extra);
    };
    for (const b of p.blocks) for (const i of b.images) one(i, b.type === 'cover' ? { share: true } : {});
  }
  return [...refs.values()];
}
