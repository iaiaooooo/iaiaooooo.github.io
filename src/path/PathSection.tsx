// "How I got here": an offcut of paper for each thing she did, newest first. One pull strip is out at a time.
import '../styles/path.css';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { CutTitle } from '../components/CutTitle.tsx';
import { Margins } from '../components/Margins.tsx';
import { MarkerLink } from '../components/MarkerLink.tsx';
import { aria } from '../aria.ts';
import { labels, site, timeline } from '../content.ts';
import { useDealOnSight } from '../hooks/useDealOnSight.ts';
import { flip } from '../lib/flip.ts';
import { reduced } from '../lib/media.ts';
import { EASE_OUT } from '../lib/spring.ts';
import { layDown } from '../lib/stopmotion.ts';
import { Offcut } from './Offcut.tsx';

export function PathSection() {
  const [out, setOut] = useState<number | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const now = timeline.find((e) => e.now);
  useDealOnSight(list, layDown, 80);

  // The offcuts below step down to make room (FLIP, so only transforms animate).
  const pull = (i: number, open: boolean) => {
    const next = open ? i : out === i ? null : out;
    if (next === out) return;
    const update = () => flushSync(() => setOut(next));
    if (reduced()) update();
    else flip(list.current!, update, { duration: 360, easing: EASE_OUT, stagger: 0 });
  };

  return (
    <section id="path" className="path relative" aria-labelledby="path-title">
      <div className="path-head">
        <CutTitle as="h2" id="path-title" className="font-display text-[clamp(2.8rem,5.6vw,5.2rem)] leading-[.95]">
          {site.path.title}
        </CutTitle>
        <p className="path-hint">{site.path.intro}</p>
        {now && (
          <p className="path-now">
            <b>{labels.now}</b> {now.title}, {now.where}
          </p>
        )}
      </div>
      <ol ref={list} className="tape-list" aria-label={aria.pathList}>
        {timeline.map((e, i) => (
          <Offcut key={i} entry={e} i={i} open={out === i} onPull={(open) => pull(i, open)} />
        ))}
      </ol>
      <p className="path-story">
        <MarkerLink href={site.path.story.href} target="_blank" rel="noopener">
          {site.path.story.label} <span aria-hidden="true">↗</span>
        </MarkerLink>
      </p>
      <Margins count={2} />
    </section>
  );
}
