// A grid: every image on its own sheet with its caption under it, nothing covered. The post-it takes two places of the first row.
import '../styles/grid.css';
import { useEffect, useRef } from 'react';
import { Pic } from '../components/Pic.tsx';
import { Inlines } from '../components/Prose.tsx';
import type { ProjectBlock } from '../content.ts';
import { liftable } from '../lib/drag.ts';
import { rng, tilt } from '../lib/rng.ts';
import { seed } from '../lib/session.ts';
import { NotePostIt } from './Notes.tsx';

const SIZES = '(max-width: 899px) 46vw, 280px';

export function Grid({ id, items, note }: { id: string } & Omit<Extract<ProjectBlock, { t: 'grid' }>, 't'>) {
  const list = useRef<HTMLUListElement>(null);
  const r = rng(seed(), 'grid-' + id);

  useEffect(() => {
    const offs = [...list.current!.querySelectorAll<HTMLElement>('.grid-sheet')].map((li) => liftable(li, li));
    return () => offs.forEach((off) => off());
  }, []);

  return (
    <ul ref={list} className="grid-sheets mt-[clamp(64px,9vw,120px)] grid max-w-[1180px] grid-cols-2 items-start md:grid-cols-4">
      {note && (
        <li className="grid-note">
          <NotePostIt id={`${id}-note`} note={note} />
        </li>
      )}
      {items.map(({ image, caption: c }) => (
        <li key={image.key} className="grid-sheet" style={{ '--tilt': `${tilt(r, 2.2, 0.8).toFixed(2)}deg` }}>
          <figure>
            <Pic image={image} sizes={SIZES} draggable={false} />
            {c && (
              <figcaption>
                {c.title && (
                  <b>
                    {c.title}
                    <span className="sr-only">: </span>
                  </b>
                )}
                <span>
                  <Inlines c={c.text} />
                </span>
              </figcaption>
            )}
          </figure>
        </li>
      ))}
    </ul>
  );
}
