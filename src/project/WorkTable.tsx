// Her work table: sketches and variants small and loose, tilted, ready to pick up. Past the first rows, "+N more".
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Pic } from '../components/Pic.tsx';
import { fill, labels, type ImageRef } from '../content.ts';
import { liftable } from '../lib/drag.ts';
import { NARROW, narrow } from '../lib/media.ts';
import { rng, tilt } from '../lib/rng.ts';
import { seed } from '../lib/session.ts';
import { dealCard } from '../lib/stopmotion.ts';

const SHEET_SIZES = '(max-width: 899px) 46vw, 280px';

const watch = (cb: () => void) => {
  const mq = matchMedia(`(max-width: ${NARROW - 1}px)`);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};

// `id`: unique in the page, it keeps the tilts of the visit and names the elements.
export function WorkTable({ id, title, images: sheets }: { id: string; title: string; images: ImageRef[] }) {
  const cap = useSyncExternalStore(watch, narrow) ? 4 : 8;
  const spare = sheets.length - cap >= 3 ? sheets.length - cap : 0; // a lonely row of one or two stays out of the fold
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const wasOpen = useRef(open);
  const r = rng(seed(), 'table-' + id);

  useEffect(() => {
    const offs = [...list.current!.children].map((li) => liftable(li as HTMLElement, li as HTMLElement));
    return () => offs.forEach((off) => off());
  }, []);

  // The sheets that just came out of the fold are dealt like cards.
  useLayoutEffect(() => {
    if (wasOpen.current === open) return;
    wasOpen.current = open;
    if (open) [...list.current!.children].slice(cap).forEach((li, i) => dealCard(li as HTMLElement, i, li.getBoundingClientRect()));
  }, [open, cap]);

  return (
    <section className="worktable mt-[clamp(72px,10vw,128px)] max-w-[1180px]" aria-labelledby={`wt-${id}`}>
      <h2 id={`wt-${id}`} className="mb-[clamp(22px,3vw,36px)] font-ui text-[clamp(1.25rem,1.8vw,1.55rem)] leading-[1.2]">
        {title} · {fill(labels.sheets, { n: sheets.length })}
      </h2>
      <ul ref={list} id={`wt-${id}-sheets`} className="wt-sheets grid grid-cols-2 items-start gap-[clamp(18px,2.6vw,32px)] md:grid-cols-4">
        {sheets.map((im, i) => (
          <li key={im.key} hidden={!!spare && !open && i >= cap} style={{ '--tilt': `${tilt(r, 3, 2).toFixed(2)}deg` }}>
            <div className="mat">
              <Pic image={im} sizes={SHEET_SIZES} draggable={false} />
            </div>
            {im.caption && <span className="sheet-label">{im.caption}</span>}
          </li>
        ))}
      </ul>
      {spare > 0 && (
        <button type="button" className="wt-more" aria-expanded={open} aria-controls={`wt-${id}-sheets`} onClick={() => setOpen(!open)}>
          {open ? labels.fewer : fill(labels.more, { n: spare })} <i aria-hidden="true">↓</i>
        </button>
      )}
    </section>
  );
}
