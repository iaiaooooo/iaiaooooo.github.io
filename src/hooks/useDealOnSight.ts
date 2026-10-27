// The children of a list are dealt the first time they are seen, in reading order (CSS columns put the DOM out of it).
// Items already in view at mount are left alone; the others are hidden before the first paint.
import { useLayoutEffect, type RefObject } from 'react';
import { dealCard } from '../lib/stopmotion.ts';

type Enter = (el: HTMLElement, i: number, rect: DOMRectReadOnly) => void;

export function useDealOnSight(list: RefObject<HTMLElement | null>, enter: Enter = dealCard, margin = 60) {
  useLayoutEffect(() => {
    const root = list.current;
    if (!root) return;
    const row = (e: IntersectionObserverEntry) => Math.round(e.boundingClientRect.top / 60);
    const io = new IntersectionObserver(
      (entries) =>
        entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => row(a) - row(b) || a.boundingClientRect.left - b.boundingClientRect.left)
          .forEach((e, i) => {
            const el = e.target as HTMLElement;
            io.unobserve(el);
            el.style.opacity = '';
            enter(el, i, e.boundingClientRect);
          }),
      { rootMargin: `0px 0px -${margin}px 0px` },
    );
    const items = [...root.children] as HTMLElement[];
    items.forEach((el) => {
      if (el.getBoundingClientRect().top <= innerHeight) return;
      el.style.opacity = '0';
      io.observe(el);
    });
    return () => {
      io.disconnect();
      items.forEach((el) => (el.style.opacity = ''));
    };
  }, [list, enter, margin]);
}
