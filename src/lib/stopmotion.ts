// Entrances and effect paths. Small cut-outs move in stop-motion (held frames, ~11 fps); sheets and artworks move smoothly.
import { reduced } from './media.ts';
import { EASE_OUT } from './spring.ts';

export const HOLD = 'steps(1, end)';
export const frameCount = (ms: number) => Math.max(3, Math.round(ms / 90));
export const PEEK = 22; // px of pull tab showing under a closed offcut
const SMOOTH = 'cubic-bezier(0.23, 1, 0.32, 1)';

type Frame = { transform: string; opacity?: number };

// Sample a path into held keyframes; the element is removed when it is over.
// Reduced motion: the effect stays where it is halfway and only fades in and out.
export function trajectory(el: HTMLElement, duration: number, at: (t: number) => Frame, delay = 0) {
  const frames: Keyframe[] = [];
  if (reduced()) {
    const { transform } = at(0.5);
    frames.push({ opacity: 0, transform }, { offset: 0.2, opacity: 1, transform }, { offset: 0.8, opacity: 1, transform }, { opacity: 0, transform });
  } else {
    const n = frameCount(duration);
    for (let i = 0; i <= n; i++) {
      const s = at(i / n);
      frames.push({ offset: i / n, transform: s.transform, opacity: s.opacity ?? 1, easing: HOLD });
    }
  }
  const a = el.animate(frames, { duration, delay, fill: 'both' });
  a.finished.then(
    () => el.remove(),
    () => el.remove(),
  );
  return a;
}

// Dealt onto the table: dropped from above, a wobble, then rest. `tilts` are the resting angles, in degrees.
export function dropIn(els: HTMLElement[], tilts: number[], base = 0, step = 110) {
  els.forEach((el, i) => {
    const t = tilts[i] || 0;
    const rest = el.style.transform || 'none';
    const delay = base + i * step;
    if (reduced()) return el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay, fill: 'backwards' });
    el.animate(
      [
        { offset: 0, opacity: 0, transform: `translateY(-30px) rotate(${t + 14}deg) scale(1.08)`, easing: HOLD },
        { offset: 0.25, opacity: 1, transform: `translateY(-30px) rotate(${t + 14}deg) scale(1.08)`, easing: HOLD },
        { offset: 0.5, opacity: 1, transform: `translateY(-10px) rotate(${t - 5}deg) scale(1.03)`, easing: HOLD },
        { offset: 0.75, opacity: 1, transform: `translateY(2px) rotate(${t + 2}deg) scale(.99)`, easing: HOLD },
        { offset: 1, opacity: 1, transform: rest },
      ],
      { duration: 360, delay, fill: 'backwards' },
    );
  });
}

// A card dealt the first time it is seen, from its own side of the screen.
export function dealCard(el: HTMLElement, i: number, rect: DOMRect) {
  const delay = i * 60;
  if (reduced()) return el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay, fill: 'backwards' });
  const s = rect.left + rect.width / 2 < innerWidth / 2 ? -1 : 1;
  return el.animate([{ opacity: 0, transform: `translate(${s * 24}px, 28px) rotate(${s * 3}deg)` }, { opacity: 1, transform: 'none' }], {
    duration: 450,
    delay,
    easing: SMOOTH,
    fill: 'backwards',
  });
}

// An offcut laid on the table: slid in, taped down (.tape), then its pull tab (.pull) peeks out.
export function layDown(li: HTMLElement, i: number) {
  const d = Math.min(i, 8) * 70;
  const strip = li.querySelector<HTMLElement>('.pull');
  if (reduced()) return li.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: Math.min(i, 8) * 40, fill: 'backwards' });
  li.animate([{ opacity: 0, transform: 'translate(-18px, 14px) rotate(-1.5deg)' }, { opacity: 1, transform: 'none' }], {
    duration: 450,
    delay: d,
    easing: SMOOTH,
    fill: 'backwards',
  });
  li.querySelectorAll<HTMLElement>('.tape').forEach((t, k) =>
    t.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 120, delay: d + 300 + k * 100, easing: EASE_OUT, fill: 'backwards' }),
  );
  strip?.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${PEEK}px)` }], {
    duration: 260,
    delay: d + 560,
    easing: EASE_OUT,
    fill: 'backwards',
  });
}
