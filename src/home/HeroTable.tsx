// The table: the title sheet and the hint, around them prints and paper pieces dealt from the seed, and the draw mode.
// Exactly one screen: the work never peeks in and nothing hides below the fold; a tall table gets more pieces. Dealt again on a real resize.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { rectsIn } from '../components/Margins.tsx';
import { ShapePiece } from '../components/ShapePiece.tsx';
import { tableArt } from '../content.ts';
import { useBoilPause } from '../hooks/useBoilPause.ts';
import { deal, type PiecePlan } from '../lib/deal.ts';
import { fine, narrow, reduced } from '../lib/media.ts';
import { seed } from '../lib/session.ts';
import { dropIn } from '../lib/stopmotion.ts';
import { DrawMode } from './DrawMode.tsx';
import { PrintPiece } from './PrintPiece.tsx';
import { SwatchFace } from './SwatchFace.tsx';
import { TitleSheet } from './TitleSheet.tsx';

type Deck = { n: number; plans: PiecePlan[]; enter: boolean };
// The title is the first thing on the page: on a slow phone it never waits more than 600 ms for the fonts (a late font
// keeps this deal: Satt is preloaded, so it is rare).
const fontsOrLate = () => Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 600))]);

export function HeroTable() {
  const table = useRef<HTMLElement>(null);
  const [deck, setDeck] = useState<Deck>({ n: 0, plans: [], enter: false });
  const [drawn, setDrawn] = useState(false);
  const [drawing, setDrawing] = useState(false);
  useBoilPause(table);

  // Measured once the fonts are in: the title sheet's height decides where the pieces may land.
  const lay = (enter: boolean) => {
    const el = table.current;
    if (!el?.offsetHeight) return; // hidden behind a project page: keep the table as it is
    // On touch the height is fixed until the width changes: some phone browsers resize 100svh when their toolbar slides.
    el.style.minHeight = '';
    if (!fine()) el.style.minHeight = `${el.clientHeight}px`;
    const blocked = rectsIn(el, el.querySelectorAll('.title-sheet, .hint, .pen'), 16);
    const plans = deal({ W: el.clientWidth, H: el.clientHeight, narrow: narrow(), blocked, seed: seed(), art: tableArt });
    setDeck((d) => ({ n: d.n + 1, plans, enter }));
  };

  useEffect(() => {
    let live = true;
    fontsOrLate().then(() => live && lay(true));
    let w = innerWidth;
    let h = table.current!.clientHeight;
    let t = 0;
    const resize = () => {
      clearTimeout(t);
      t = window.setTimeout(() => {
        const el = table.current!;
        if (!el.offsetHeight) return; // hidden: its height reads 0, and the next resize would deal again
        if (Math.abs(innerWidth - w) < 40 && Math.abs(el.clientHeight - h) < 40) return;
        w = innerWidth;
        h = el.clientHeight;
        setDrawing(false); // the table is dealt again: the drawing stays, the mode ends
        lay(false);
      }, 250);
    };
    addEventListener('resize', resize);
    return () => {
      live = false;
      clearTimeout(t);
      removeEventListener('resize', resize);
    };
  }, []);

  // Dealt onto the table: the sheets and the pieces drop in, then the hand underlines the scroll invitation once.
  useLayoutEffect(() => {
    if (!deck.enter) return;
    const el = table.current!;
    const sheets = [...el.querySelectorAll<HTMLElement>('[data-enter]')];
    const inners = [...el.querySelectorAll<HTMLElement>(':scope > .piece .inner')];
    dropIn([...sheets, ...inners], [...sheets.map(() => 0), ...deck.plans.map((p) => p.tilt)], 0);
    const t = setTimeout(() => setDrawn(true), reduced() ? 0 : 1400);
    return () => clearTimeout(t);
  }, [deck]);

  return (
    <section
      id="top"
      ref={table}
      aria-labelledby="hello"
      className="relative min-h-[calc(100svh-76px)] px-(--gutter) pt-[3vh] pb-12"
    >
      <TitleSheet dealt={deck.n > 0} drawn={drawn} drawing={drawing} onDraw={() => setDrawing(true)} />
      <DrawMode table={table} on={drawing} onExit={() => setDrawing(false)} />
      {deck.plans.map((p) => {
        const key = `${deck.n}-${p.id}`;
        if (p.kind === 'swatch') return <SwatchFace key={key} plan={p} />;
        if (p.kind === 'print') return <PrintPiece key={key} plan={p} slug={p.slug} image={p.image} />;
        return <ShapePiece key={key} plan={p} />;
      })}
    </section>
  );
}
