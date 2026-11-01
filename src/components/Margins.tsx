// Paper pieces in the margins of a section (its parent, which must be position: relative), where they touch no text and
// no artwork. Measured once the fonts are in; dealt again on a real resize, or with a drop when `redeal` changes.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useBoilPause } from '../hooks/useBoilPause.ts';
import type { Rect, ShapePlan } from '../lib/deal.ts';
import { narrow } from '../lib/media.ts';
import { scatter } from '../lib/scatter.ts';
import { seed } from '../lib/session.ts';
import { dropIn } from '../lib/stopmotion.ts';
import { DEAL } from '../lib/spring.ts';
import { ShapePiece } from './ShapePiece.tsx';

const BLOCKERS =
  'h1, h2, p, .tools, .card:not([hidden]), .about-sheet, .postcard, .project-cover, .credits-label, .pj-lede, .project-text, .postit, .plate, .grp .sheet, .wt-sheets li, .wt-more, .next, .mk, .offcut';

// Rects of `els` relative to `box`, grown by `pad`: the places a piece must not land on.
export function rectsIn(box: HTMLElement, els: Iterable<Element>, pad: number): Rect[] {
  const b = box.getBoundingClientRect();
  return [...els]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width)
    .map((r) => ({ l: r.left - b.left - pad, t: r.top - b.top - pad, r: r.right - b.left + pad, b: r.bottom - b.top + pad }));
}

type Layout = { n: number; plans: ShapePlan[]; drop: boolean };

export function Margins({ count, redeal = 0 }: { count: number; redeal?: number }) {
  const layer = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout>({ n: 0, plans: [], drop: false });
  useBoilPause(layer);

  const lay = (drop: boolean) => {
    const box = layer.current?.parentElement;
    if (!box?.offsetHeight) return; // a hidden page keeps its pieces
    const plans = scatter({
      W: box.clientWidth,
      H: box.clientHeight,
      blockers: rectsIn(box, box.querySelectorAll(BLOCKERS), 22),
      count: narrow() ? 1 : count,
      seed: seed() + (drop ? (Math.random() * 1e4) | 0 : 0),
      key: box.id || 'x',
      narrow: narrow(),
    });
    setLayout((l) => ({ n: l.n + 1, plans, drop }));
  };

  useEffect(() => {
    let live = true;
    document.fonts.ready.then(() => live && lay(false));
    let w = innerWidth;
    let t = 0;
    const resize = () => {
      clearTimeout(t);
      t = window.setTimeout(() => {
        if (Math.abs(innerWidth - w) < 40) return;
        w = innerWidth;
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

  // After a shuffle or a filter: wait for the cards to land, then deal new pieces with a drop.
  useEffect(() => {
    if (!redeal) return;
    const t = setTimeout(() => lay(true), DEAL.ms + 300);
    return () => clearTimeout(t);
  }, [redeal]);

  useLayoutEffect(() => {
    if (!layout.drop) return;
    const inners = [...layer.current!.querySelectorAll<HTMLElement>('.piece .inner')];
    dropIn(inners, layout.plans.map((p) => p.tilt), 0);
  }, [layout]);

  return (
    <div ref={layer} className="margins">
      {layout.plans.map((p) => (
        <ShapePiece key={`${layout.n}-${p.id}`} plan={p} />
      ))}
    </div>
  );
}
