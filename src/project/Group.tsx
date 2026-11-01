// A group: 2-6 sheets dropped on the table, overlapping and tilted ("sparsi", pile() and pick() of mockup-gruppi).
// A tap picks one up to look closer: it straightens, comes on top and grows without leaving the group's sides.
import '../styles/group.css';
import { useLayoutEffect, useRef } from 'react';
import { Pic } from '../components/Pic.tsx';
import type { ImageRef } from '../content.ts';
import { narrow } from '../lib/media.ts';
import { rng, tilt } from '../lib/rng.ts';
import { seed } from '../lib/session.ts';

const SIZES = '(max-width: 899px) 64vw, 440px';
// The centre of each sheet as a share of the pile, two loose rows; FIT is the side of a sheet, as a share of the width.
const SLOTS: Record<number, number[][]> = {
  2: [[0.33, 0.45], [0.67, 0.55]],
  3: [[0.26, 0.42], [0.62, 0.34], [0.5, 0.72]],
  4: [[0.26, 0.36], [0.64, 0.3], [0.37, 0.7], [0.74, 0.66]],
  5: [[0.2, 0.38], [0.5, 0.3], [0.8, 0.42], [0.34, 0.72], [0.66, 0.72]],
  6: [[0.18, 0.34], [0.5, 0.28], [0.82, 0.36], [0.24, 0.72], [0.55, 0.7], [0.84, 0.7]],
};
const FIT: Record<number, number> = { 2: 0.48, 3: 0.44, 4: 0.4, 5: 0.35, 6: 0.31 };
type Box = { x: number; y: number; w: number; h: number; m: number };

// Same area for every sheet, whatever its shape; m is the paper around the picture.
function pile(ratios: number[], W: number): Box[] {
  const n = narrow(), m = n ? 5 : 8, Wp = Math.min(W, 780), S = Wp * FIT[ratios.length] * (n ? 1.18 : 1), Hc = Wp * (n ? 0.95 : 0.62);
  const boxes = ratios.map((r, i) => {
    const [sx, sy] = SLOTS[ratios.length][i];
    const w = S * Math.sqrt(r) + 2 * m, h = S / Math.sqrt(r) + 2 * m;
    return { x: Math.max(0, Math.min(Wp - w, sx * Wp - w / 2)), y: sy * Hc - h / 2, w, h, m };
  });
  const top = Math.min(...boxes.map((b) => b.y)) - 6;
  return boxes.map((b) => ({ ...b, y: b.y - top }));
}

type Props = { id: string; images: ImageRef[]; label?: string; as?: 'div' | 'li'; className?: string };

export function Group({ id, images, label, as: Tag = 'div', className }: Props) {
  const box = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = box.current!;
    const sheets = [...el.children] as HTMLElement[];
    const r = rng(seed(), 'group-' + id);
    const tilts = images.map(() => tilt(r, 6, 1.5));
    let boxes: Box[] = [];
    let top = sheets.length + 1;
    const layout = () => {
      if (!el.clientWidth) return;
      boxes = pile(images.map((im) => im.w / im.h), el.clientWidth);
      sheets.forEach((s, i) => {
        const b = boxes[i];
        Object.assign(s.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` });
        s.style.setProperty('--t', `${tilts[i].toFixed(2)}deg`);
        s.style.setProperty('--m', `${b.m}px`);
      });
      el.style.height = `${Math.max(...boxes.map((b) => b.y + b.h)) + 8}px`;
    };
    // Put down, it stays on top: the pile remembers.
    const drop = () => {
      const s = el.querySelector<HTMLElement>('.picked');
      if (!s) return;
      s.classList.remove('picked');
      s.setAttribute('aria-pressed', 'false');
      s.style.zIndex = String(++top);
    };
    // Bigger, but never out of the group's sides: the origin is chosen so the grown sheet stays between them.
    const pick = (s: HTMLElement, i: number) => {
      const was = s.classList.contains('picked');
      drop();
      if (was) return;
      const b = boxes[i], W = el.clientWidth, n = narrow();
      const k = Math.max(1.05, Math.min(n ? 2.4 : 1.8, (W * (n ? 0.96 : 0.72)) / b.w, (innerHeight * 0.8) / b.h));
      const cx = Math.max((k * b.w) / 2, Math.min(W - (k * b.w) / 2, b.x + b.w / 2));
      s.style.transformOrigin = `${(b.x - (cx - (k * b.w) / 2)) / (k - 1)}px 50%`;
      s.style.setProperty('--s', k.toFixed(3));
      s.classList.add('picked');
      s.setAttribute('aria-pressed', 'true');
    };
    const offs = sheets.map((s, i) => {
      s.style.zIndex = String(i + 1);
      const tap = () => pick(s, i);
      s.addEventListener('click', tap);
      return () => s.removeEventListener('click', tap);
    });
    const away = (e: PointerEvent) => !el.contains(e.target as Node) && drop();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && drop();
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(el);
    return () => {
      ro.disconnect();
      offs.forEach((off) => off());
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [id, images]);

  return (
    <Tag className={`group-sheets ${className ?? ''}`}>
      <figure>
        <div ref={box} className="grp">
          {images.map((im) => (
            <button key={im.key} type="button" className="sheet" aria-pressed="false">
              <Pic image={im} sizes={SIZES} draggable={false} />
            </button>
          ))}
        </div>
        {label && <figcaption className="sheet-label">{label}</figcaption>}
      </figure>
    </Tag>
  );
}
