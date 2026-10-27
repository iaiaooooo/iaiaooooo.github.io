// A cut-out or a tile from the shape family as a piece. A tap cuts a new shape, turns an asymmetric tile a quarter,
// or swaps the colours of a symmetric one: the same 320 ms snap.
import { useState } from 'react';
import { aria } from '../aria.ts';
import type { ShapePlan } from '../lib/deal.ts';
import { reduced } from '../lib/media.ts';
import { FAMILIES, TILES } from '../lib/shapes.ts';
import { EASE_PAPER } from '../lib/spring.ts';
import { Piece } from './Piece.tsx';
import { Shape } from './Shape.tsx';

type Paint = (a: string, b: string) => string;

export function ShapePiece({ plan: p }: { plan: ShapePlan }) {
  const [name, setName] = useState(p.name);
  const [swapped, setSwapped] = useState(false);
  const [q, setQ] = useState(p.kind === 'tile' ? p.q : 0);

  const tap = (pulse: HTMLElement) => {
    if (p.kind === 'tile' && !TILES[p.name].sym) return setQ((n) => n + 1);
    const swap = () => {
      if (p.kind === 'tile') return setSwapped((s) => !s);
      const names = Object.keys(FAMILIES[p.family]).filter((n) => n !== name);
      setName(names[(Math.random() * names.length) | 0]);
    };
    if (reduced()) {
      pulse.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 150, easing: 'ease' });
      return swap();
    }
    pulse.animate([{ transform: 'scale(1)' }, { transform: 'scale(.85)' }, { transform: 'scale(1)' }], { duration: 320, easing: EASE_PAPER });
    setTimeout(swap, 160);
  };

  const inner =
    p.kind === 'tile'
      ? TILES[p.name].svg(swapped ? 'var(--paper)' : p.c1, swapped ? p.c1 : 'var(--paper)')
      : (FAMILIES[p.family] as Record<string, Paint>)[name](p.c1, p.c2);
  return (
    <Piece plan={p} label={p.kind === 'tile' ? aria.tile : aria.cutout} onTap={tap} turn={q * 90} boil={p.boil}>
      <Shape inner={inner} />
    </Piece>
  );
}
