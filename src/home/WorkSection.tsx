// The work: sheets dealt the first time you see them, filters by technique, and "Shuffle the deck" (a FLIP).
// After a shuffle or a filter the margins get new pieces, once the cards have landed.
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { aria } from '../aria.ts';
import { CutTitle } from '../components/CutTitle.tsx';
import { Margins } from '../components/Margins.tsx';
import { MarkerStroke } from '../components/MarkerLink.tsx';
import { WorkCard } from '../components/WorkCard.tsx';
import { labels, projects, site, type Project, type Tech } from '../content.ts';
import { useDealOnSight } from '../hooks/useDealOnSight.ts';
import { useMasonry } from '../hooks/useMasonry.ts';
import { flip } from '../lib/flip.ts';
import { reduced } from '../lib/media.ts';
import { rng, shuffle } from '../lib/rng.ts';
import { seed } from '../lib/session.ts';
import { EASE_OUT } from '../lib/spring.ts';

type Filter = 'all' | Tech;
const FILTERS: [Filter, string][] = [
  ['all', labels.filterAll],
  ['handmade', labels.filterHandmade],
  ['digital', labels.filterDigital],
];
const fits = (tech: readonly string[], f: Filter) => f === 'all' || tech.includes(f);

export function WorkSection() {
  const list = useRef<HTMLUListElement>(null);
  const run = useRef(0);
  const [order, setOrder] = useState<Project[]>(projects);
  const [dress, setDress] = useState(seed);
  const [pressed, setPressed] = useState<Filter>('all');
  const [shown, setShown] = useState<Filter>('all');
  const [redeal, setRedeal] = useState(0);
  useMasonry(list); // before the deal, which reads where the cards are
  useDealOnSight(list);

  // Measure, update synchronously, animate from the old places (reduced motion: just update).
  const move = (update: () => void) => {
    const apply = () => flushSync(update);
    if (reduced()) apply();
    else flip(list.current!, apply);
    setRedeal((n) => n + 1);
  };

  const reshuffle = () => {
    const s = (Math.random() * 1e6) | 0;
    const next = shuffle(rng(s, 'deck'), order);
    move(() => {
      setOrder(next);
      setDress(s);
    });
  };

  // The cards that leave fade out first; then the rest close ranks and the newcomers fade in.
  const choose = (f: Filter) => {
    const id = ++run.current;
    setPressed(f);
    const cards = [...list.current!.children] as HTMLElement[];
    const match = (c: HTMLElement) => fits(c.dataset.tech!.split(' '), f);
    const leaving = cards.filter((c) => !c.hidden && !match(c));
    const entering = cards.filter((c) => c.hidden && match(c));
    const out = leaving.map(
      (c) => c.animate([{ opacity: 1 }, { opacity: 0, transform: reduced() ? 'none' : 'scale(.96)' }], { duration: 150, easing: 'ease-out', fill: 'forwards' }).finished
    );
    Promise.allSettled(out).then(() => {
      if (id !== run.current) return; // a newer click took over
      move(() => setShown(f));
      entering.forEach((c, i) =>
        c.animate([{ opacity: 0, transform: reduced() ? 'none' : 'scale(.96)' }, { opacity: 1, transform: 'none' }], {
          duration: 250,
          delay: i * 40,
          easing: EASE_OUT,
          fill: 'backwards',
        })
      );
    });
  };

  return (
    <section id="work" className="relative scroll-mt-6 px-(--gutter) pt-20 md:pt-[clamp(72px,12vh,140px)] pb-10" aria-labelledby="work-title">
      <div className="mb-[clamp(32px,5vw,64px)] flex flex-wrap items-end justify-between gap-6">
        <CutTitle id="work-title" className="font-display text-[clamp(3rem,8vw,7rem)] leading-[.95]">
          {site.work.title}
        </CutTitle>
        <div className="tools flex flex-wrap items-center gap-x-7 gap-y-3 font-ui text-[17px] leading-none">
          <div className="flex gap-1.5" role="group" aria-label={aria.filters}>
            {FILTERS.map(([f, label]) => (
              <button key={f} type="button" className="chip-btn" aria-pressed={pressed === f} onClick={() => choose(f)}>
                {label}
              </button>
            ))}
          </div>
          <button type="button" className="shuffle mk" onClick={reshuffle}>
            {labels.shuffle}
            <MarkerStroke />
          </button>
        </div>
      </div>
      <ul id="cards" ref={list} className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,max(300px,(100%-2*var(--gap))/3)),1fr))] items-start gap-x-(--gap) [--gap:clamp(24px,4vw,56px)]">
        {order.map((p) => (
          <WorkCard key={p.slug} project={p} dress={dress} hidden={!fits(p.tech, shown)} />
        ))}
      </ul>
      <Margins count={3} redeal={redeal} />
    </section>
  );
}
