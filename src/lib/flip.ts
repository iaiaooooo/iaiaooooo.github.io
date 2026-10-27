// FLIP: measure the children of a list, mutate it synchronously (e.g. flushSync), then animate each child from where it was.
import { DEAL } from './spring.ts';

type Opts = { duration?: number; easing?: string; stagger?: number };

// Starts from the current visual position, so a second shuffle mid-flight does not jump. Hidden children are skipped.
export function flip(list: HTMLElement, mutate: () => void, { duration = DEAL.ms, easing = DEAL.easing, stagger = 30 }: Opts = {}) {
  const kids = () => [...list.children] as HTMLElement[];
  const first = new Map(kids().map((el) => [el, el.hidden ? null : el.getBoundingClientRect()]));
  first.forEach((_, el) => el.getAnimations().forEach((a) => a.cancel()));
  mutate();
  kids().forEach((el, i) => {
    const f = first.get(el);
    if (!f || el.hidden) return;
    const l = el.getBoundingClientRect();
    const dx = f.left - l.left;
    const dy = f.top - l.top;
    if (Math.abs(dx) + Math.abs(dy) < 1) return;
    el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
      duration,
      easing,
      delay: Math.min(i, 8) * stagger,
      fill: 'backwards',
    });
  });
}
