// Flipbook: with a mouse over a card, the cover leafs through the project at 4 fps, like her frame-by-frame animations.
// The frames are fetched and decoded when the card is first seen, so the flipbook never waits on decoding. Never on touch.
import { useEffect, type RefObject } from 'react';
import type { Project } from '../content.ts';
import { CARD_SIZES, fine, imgUrl, reduced, srcset } from '../lib/media.ts';

let stopActive: (() => void) | null = null; // one flipbook at a time

// The URL the browser picks for each frame at card size, once decoded.
function preload(p: Project) {
  return Promise.all(
    [p.cover, ...p.finished, ...p.process].map((ref) => {
      const im = new Image();
      im.sizes = CARD_SIZES;
      const set = srcset(ref);
      if (set) im.srcset = set;
      else im.src = imgUrl(ref);
      return im.decode().then(
        () => im.currentSrc || imgUrl(ref),
        () => imgUrl(ref),
      );
    }),
  );
}

export function useFlipbook(root: RefObject<HTMLElement | null>, img: RefObject<HTMLImageElement | null>, p: Project) {
  useEffect(() => {
    const el = root.current;
    if (!el || !fine() || p.finished.length + p.process.length === 0) return;
    let frames: Promise<string[]> | undefined;
    const load = () => (frames ??= preload(p));
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      load();
      io.disconnect();
    });
    io.observe(el);

    let wait = 0;
    let tick = 0;
    let saved: { src: string; srcset: string } | null = null;
    const stop = () => {
      clearTimeout(wait);
      clearInterval(tick);
      const im = img.current;
      if (saved && im) Object.assign(im, saved);
      saved = null;
      if (stopActive === stop) stopActive = null;
    };
    const start = () => {
      const im = img.current;
      if (!im || reduced() || stopActive === stop) return;
      stopActive?.();
      stopActive = stop;
      load().then((srcs) => {
        if (stopActive !== stop) return; // the pointer left before the frames were ready
        saved = { srcset: im.srcset, src: im.src };
        let i = 0;
        tick = window.setInterval(() => (im.srcset = srcs[(i = (i + 1) % srcs.length)]), 250);
      });
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') wait = window.setTimeout(start, 140);
    };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', stop);
    el.addEventListener('click', stop); // before the router reads the cover: the morph starts from the cover, not a frame
    return () => {
      stop();
      io.disconnect();
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', stop);
      el.removeEventListener('click', stop);
    };
  }, [root, img, p]);
}
