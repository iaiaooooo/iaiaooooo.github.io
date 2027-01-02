// The work list as a grid read left to right, row after row, at any width: each card goes right under the one above it.
// Not CSS columns: they read downwards, and WebKit splits them again while the cards animate, so a card jumps to another one.
import { useLayoutEffect, type RefObject } from 'react';

const ROW = 4; // px, a grid row: a card spans as many as it is tall

export function useMasonry(list: RefObject<HTMLElement | null>) {
  const fit = () => {
    const el = list.current!;
    if (!el.offsetHeight) return; // hidden behind a project page
    const cards = ([...el.children] as HTMLElement[]).filter((li) => !li.hidden);
    cards.forEach((li) => (li.style.gridArea = '')); // an old third column would count as one
    el.style.gridAutoRows = `${ROW}px`;
    const cols = getComputedStyle(el).gridTemplateColumns.split(' ').length;
    const rows = cards.map((li) => Math.ceil(li.offsetHeight / ROW));
    const foot: number[] = Array(cols).fill(0);
    const full = cards.length - (cards.length % cols);
    cards.forEach((li, i) => {
      const col = i < full ? i % cols : foot.indexOf(Math.min(...foot)); // the last, incomplete row fills the shortest columns
      li.style.gridArea = `${foot[col] + 1} / ${col + 1} / span ${rows[i]}`;
      foot[col] += rows[i];
    });
  };
  useLayoutEffect(fit); // after every render, so a shuffle or a filter animates to the final places
  useLayoutEffect(() => {
    const ro = new ResizeObserver(fit);
    [...list.current!.children].forEach((li) => ro.observe(li));
    return () => ro.disconnect();
  }, []);
}
