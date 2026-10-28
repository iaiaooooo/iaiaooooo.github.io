// A post-it (square yellow paper, flat on its glue, the bottom corner lifting) and the checklist drawn on it by hand.
import { useEffect, useRef, type ReactNode } from 'react';
import type { Para } from '../content.ts';
import { rng, tilt } from '../lib/rng.ts';
import { seed } from '../lib/session.ts';
import { Inlines } from './Prose.tsx';

// Open rings (the pen overshoots where it started) and ticks that leave the ring: 3 of each, mixed by the visit's seed.
const RINGS = [
  'M21.5 6.2C17.4 4.1 10.6 4.6 7.2 9.1 3.9 13.5 4.6 20.4 9.4 23.9 14.1 27.3 21.4 26.4 24.6 21.6 27.4 17.4 26.7 11.6 22.9 8.1',
  'M19.8 5.4C14.2 4.4 8.3 6.8 6.1 12.2 4.1 17.3 6.8 23.6 12.4 25.5 17.9 27.4 24.3 24.7 25.9 19 27.2 14.2 25.1 9.1 20.6 6.6 18.9 5.7 16.8 5.6 15.1 6',
  'M23.4 8.6C20.6 5.2 15 4 10.8 6 6.3 8.2 4.4 13.9 6.1 18.6 7.9 23.6 13.6 26.4 18.8 25.2 23.6 24.1 26.9 19.4 26.3 14.5 26 12.4 25.1 10.3 23.6 8.9',
];
const TICKS = [
  'M10.5 15.8C12.2 17 13.6 18.7 14.6 20.8 17.4 14.2 22.3 7.8 29.5 3.2',
  'M10 16.6C11.9 17.4 13.3 19.2 14.2 21.6 16.6 15.4 21.2 9.1 28.6 4.4',
  'M11.2 14.9C12.6 16.4 13.5 18.3 14.3 20.3 17.8 13.6 22 8.4 30 4.6',
];

export function PostIt({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  const angle = tilt(rng(seed(), 'postit-' + id), 3, 1.2);
  return (
    <div className={className ? `postit ${className}` : 'postit'} style={{ '--pi-tilt': `${angle.toFixed(2)}deg` }}>
      {children}
    </div>
  );
}

// The rings are there from the start; the ticks are drawn one after another the first time the list is in view.
export function Checks({ id, items }: { id: string; items: { done: boolean; c: Para }[] }) {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = list.current!;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (el.classList.add('ticked'), io.disconnect()), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const r = rng(seed(), 'checks-' + id);
  return (
    <ul ref={list} className="checks">
      {items.map((it, i) => (
        <li key={i} style={{ '--i': i }}>
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path className="ring" d={r.pick(RINGS)} />
            {it.done && <path className="tick" pathLength={1} d={r.pick(TICKS)} />}
          </svg>
          <span>
            <Inlines c={it.c} />
          </span>
        </li>
      ))}
    </ul>
  );
}
