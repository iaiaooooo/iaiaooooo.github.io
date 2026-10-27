// A piece of paper on the table or in a margin: 1:1 while held, rubber band past the edge, a spring when set down.
// No inertia: paper doesn't slide. A print is a link (the router opens its project); the other pieces are buttons.
import { useRef, type ReactNode } from 'react';
import { useDrag } from '../hooks/useDrag.ts';
import type { PiecePlan } from '../lib/deal.ts';
import { rubber } from '../lib/drag.ts';
import { reduced } from '../lib/media.ts';
import { clamp } from '../lib/rng.ts';
import { SETTLE } from '../lib/spring.ts';

type Props = {
  plan: Pick<PiecePlan, 'x' | 'y' | 'w' | 'h' | 'tilt' | 'kind'>;
  label: string;
  href?: string;
  onTap?: (pulse: HTMLElement) => void;
  turn?: number; // degrees: the quarter turns of a tile
  boil?: number; // ms, a negative delay so pieces don't shake in step
  children: ReactNode;
};

export function Piece({ plan: p, label, href, onTap, turn = 0, boil = 0, children }: Props) {
  const el = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const m = useRef({ dx: 0, dy: 0, bx: 0, by: 0, lean: 0, held: false }).current;
  const rest = (lean = 0, held = false) => `rotate(${p.tilt + lean}deg) scale(${held && !reduced() ? 1.05 : 1})`;
  const paint = () => {
    inner.current!.style.transform = rest(m.lean, m.held);
    el.current!.style.transform = `translate(${m.dx}px, ${m.dy}px)`;
  };
  const bounds = () => {
    const box = el.current!.parentElement!;
    const h = el.current!.offsetHeight;
    return { minX: -p.x, maxX: box.clientWidth - p.x - p.w, minY: -p.y, maxY: box.clientHeight - p.y - h };
  };

  useDrag(el, {
    down() {
      el.current!.getAnimations().forEach((a) => a.cancel());
      m.held = true;
      m.bx = m.dx;
      m.by = m.dy;
      el.current!.classList.add('held');
      inner.current!.style.transition = '';
      paint();
    },
    move(g, mx, my) {
      const b = bounds();
      m.dx = rubber(m.bx + mx, b.minX, b.maxX);
      m.dy = rubber(m.by + my, b.minY, b.maxY);
      m.lean = reduced() ? 0 : clamp(g.vx * 10, -6, 6);
      paint();
    },
    up() {
      m.held = false;
      m.lean = 0;
      el.current!.classList.remove('held');
      inner.current!.style.transition = reduced() ? 'none' : `transform ${SETTLE.ms}ms ${SETTLE.easing}`;
      const from = el.current!.style.transform;
      const b = bounds();
      m.dx = clamp(m.dx, b.minX, b.maxX);
      m.dy = clamp(m.dy, b.minY, b.maxY);
      paint();
      const to = el.current!.style.transform;
      if (from !== to && !reduced()) el.current!.animate([{ transform: from }, { transform: to }], { duration: SETTLE.ms, easing: SETTLE.easing });
    },
  });

  const props = {
    ref: el as never,
    className: 'piece',
    'data-kind': p.kind,
    'aria-label': label,
    style: { left: p.x, top: p.y, width: p.w, height: p.kind === 'print' ? 'auto' : p.h, '--boil': `${boil}ms` },
    onClick: () => onTap?.(el.current!.querySelector<HTMLElement>('.pulse')!),
  };
  const body = (
    <div className="inner" ref={inner} style={{ transform: rest() }}>
      <div className="pulse">
        <div className="turn" style={{ transform: `rotate(${turn}deg)` }}>
          {children}
        </div>
      </div>
    </div>
  );
  return href ? (
    <a {...props} href={href} data-print="" draggable={false}>
      {body}
    </a>
  ) : (
    <button {...props} type="button">
      {body}
    </button>
  );
}
