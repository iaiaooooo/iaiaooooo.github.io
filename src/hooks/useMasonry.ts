// The work list as a grid read down each column, in order, on the lowest height that holds every card: what CSS columns do.
// Not CSS columns: WebKit splits them again while the cards animate, so a card jumps from one column to the next.
import { useLayoutEffect, type RefObject } from 'react';

const ROW = 4; // px, a grid row: a card spans as many as it is tall

// The [column, first row] of each card when no column is taller than `max`.
function split(rows: number[], max: number) {
  let col = 1;
  let y = 0;
  return rows.map((n) => {
    if (y && y + n > max) {
      col++;
      y = 0;
    }
    y += n;
    return [col, y - n + 1];
  });
}

export function useMasonry(list: RefObject<HTMLElement | null>) {
  const fit = () => {
    const el = list.current!;
    const cards = ([...el.children] as HTMLElement[]).filter((li) => !li.hidden);
    if (!el.offsetHeight || !cards.length) return; // hidden behind a project page
    cards.forEach((li) => (li.style.gridArea = '')); // an old third column would count as one
    el.style.gridAutoRows = `${ROW}px`;
    const cols = getComputedStyle(el).gridTemplateColumns.split(' ').length;
    const rows = cards.map((li) => Math.ceil(li.offsetHeight / ROW));
    let max = Math.max(...rows);
    while (split(rows, max).at(-1)![0] > cols) max++;
    split(rows, max).forEach(([col, row], i) => (cards[i].style.gridArea = `${row} / ${col} / span ${rows[i]}`));
  };
  useLayoutEffect(fit); // after every render, so a shuffle or a filter animates to the final places
  useLayoutEffect(() => {
    const ro = new ResizeObserver(fit);
    [...list.current!.children].forEach((li) => ro.observe(li));
    return () => ro.disconnect();
  }, []);
}
