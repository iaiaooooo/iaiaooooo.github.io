// Media queries and image URLs: the one place that decides where a file lives and which sizes exist.
import type { ImageRef } from '../content.ts';

export const NARROW = 900; // = --breakpoint-md in app.css
export const narrow = () => innerWidth < NARROW;
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
export const saveData = () => (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;
// Loops play only where nobody asked for less: no reduced motion, no data saving. Phones too: the umbrella is an animation.
export const canLoop = () => !reduced() && !saveData();

export const CARD_SIZES = '(max-width: 899px) 92vw, (min-width: 1440px) 432px, 30vw'; // 432 = 30% of the 1440 page
export const COVER_SIZES = '(max-width: 899px) 92vw, 56vw';
export const PLATE_SIZES = '(max-width: 899px) 92vw, 880px';

// A file of the site ("/img/x.webp") under the build's base: "./" for `yarn export`. No import.meta.env under Node (prerender).
export const asset = (path: string) => (import.meta.env?.BASE_URL ?? '/') + path.slice(1);
// Files are /img/<id>-<width>.webp, written by scripts/images.ts. A hotlinked draft image keeps its own URL.
export const imgUrl = (im: ImageRef, w = im.w) => im.url ?? asset(`/img/${im.id}-${w}.webp`);
export const srcset = (im: ImageRef) => (im.url ? undefined : im.ws.map((w) => `${imgUrl(im, w)} ${w}w`).join(', '));
// A JPEG for social crawlers, emitted for the covers and the site share image only.
export const shareUrl = (im: ImageRef) => `/img/${im.id}-share.jpg`;

const warmed = new Set<string>();
// Warm the cache with the file the cover will pick, so the swap after the morph is instant.
export function prefetch(im: ImageRef, sizes: string) {
  if (im.url || warmed.has(im.id)) return;
  warmed.add(im.id);
  const i = new Image();
  i.sizes = sizes;
  i.srcset = srcset(im)!;
}
