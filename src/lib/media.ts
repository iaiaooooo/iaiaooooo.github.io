// Media queries and image URLs: the one place that decides where a file lives and which sizes exist.
import type { ImageRef } from '../content.ts';

export const NARROW = 900; // = --breakpoint-md in app.css
export const narrow = () => innerWidth < NARROW;
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const CARD_SIZES = '(max-width: 899px) 92vw, 30vw';
export const COVER_SIZES = '(max-width: 899px) 92vw, 56vw';
export const PLATE_SIZES = '(max-width: 899px) 92vw, 880px';

// Phase 0: two widths made by hand (480 and the original); from phase 1 images.ts writes the real set.
export const imgUrl = (im: ImageRef) => `/img/${im.file}`;
export const srcset = (im: ImageRef) =>
  (im.w > 480 ? `/img/${im.file.replace(/\.jpg$/, '-480.jpg')} 480w, ` : '') + `${imgUrl(im)} ${im.w}w`;

const warmed = new Set<string>();
// Warm the cache with the file the cover will pick, so the swap after the morph is instant.
export function prefetch(im: ImageRef, sizes: string) {
  if (warmed.has(im.file)) return;
  warmed.add(im.file);
  const i = new Image();
  i.sizes = sizes;
  i.srcset = srcset(im);
}
