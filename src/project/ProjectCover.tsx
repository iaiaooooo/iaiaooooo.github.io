// The cover: first the exact file the card had on screen (a cache hit, so the morph never lands on an empty mat),
// then the sharp one, once it has decoded and the transition is over.
import { useEffect, useRef, useState } from 'react';
import type { Project } from '../content.ts';
import { COVER_SIZES, imgUrl, srcset } from '../lib/media.ts';
import { settled } from '../lib/transition.ts';

export function ProjectCover({ project: p, handoff }: { project: Project; handoff?: string }) {
  const full = useRef<HTMLImageElement>(null);
  const [sharp, setSharp] = useState(!handoff);

  useEffect(() => {
    if (sharp) return;
    let live = true;
    Promise.all([full.current?.decode().catch(() => {}), settled()]).then(() => live && setSharp(true));
    return () => {
      live = false;
    };
  }, [sharp]);

  return (
    <figure className="project-cover w-full" style={{ '--r': (p.cover.w / p.cover.h).toFixed(3) }}>
      <div className="img" style={{ '--ar': `${p.cover.w}/${p.cover.h}` }}>
        <img
          ref={full}
          src={imgUrl(p.cover)}
          srcSet={srcset(p.cover)}
          sizes={COVER_SIZES}
          width={p.cover.w}
          height={p.cover.h}
          alt={`${p.title}: ${p.kind.toLowerCase()}`}
          fetchPriority="high"
        />
        {!sharp && <img className="handoff" src={handoff} alt="" aria-hidden />}
      </div>
    </figure>
  );
}
