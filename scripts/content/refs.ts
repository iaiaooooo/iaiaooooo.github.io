// The images the site uses, as the list the image step reads: only files that exist, drafts left out in production.
import { existsSync } from 'node:fs';
import { staging } from './env.ts';
import { loadContent, type Image, type Loaded } from './load.ts';
import { nfc } from './text.ts';

// key = path under content/; file = path from the repo root; video: keys of the video files (this ref is the poster).
export type Ref = { key: string; file: string; draft: boolean; share?: boolean; poster?: boolean; video?: { mp4: string; webm?: string }; url?: string };

export const isUrl = (f: string) => /^https?:\/\//i.test(f);
export const isVideo = (f: string) => /\.mp4$/i.test(f);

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
      if (isVideo(i.file) && i.poster) {
        const video = { mp4: `${dir}/${nfc(i.file)}`, ...(i.webm ? { webm: `${dir}/${nfc(i.webm)}` } : {}) };
        return at(`${dir}/${nfc(i.poster)}`, draft, { poster: true, video, ...extra });
      }
      at(`${dir}/${nfc(i.file)}`, draft, extra);
      if (i.mobile) at(`${dir}/${nfc(i.mobile)}`, draft);
    };
    if (p.cover) one(p.cover, { share: true });
    for (const i of [...p.finished, ...p.process]) one(i);
  }
  return [...refs.values()];
}
