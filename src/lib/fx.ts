// The effects layer: paper confetti, a bridge hand, clams, a melody. Written into the FxLayer element, never re-rendered.
import { reduced } from './media.ts';
import { rng } from './rng.ts';
import { seed } from './session.ts';
import { CUTS, STROKES, TILES, svg, type CutName } from './shapes.ts';
import { trajectory } from './stopmotion.ts';

let layer: HTMLElement | null = null;
export function setFxLayer(el: HTMLElement | null) {
  layer = el;
}

export function spawn(html: string, w: number, h = w, cls = '') {
  const el = document.createElement('div');
  el.className = 'fx ' + cls;
  Object.assign(el.style, { width: w + 'px', height: h + 'px' });
  el.innerHTML = html;
  layer?.appendChild(el);
  return el;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const outQuad = (t: number) => 1 - (1 - t) * (1 - t);

export function confetti(x: number, y: number) {
  if (reduced()) return;
  const names: CutName[] = ['tri', 'square', 'half', 'wedge', 'moon'];
  const colors = ['var(--a1)', 'var(--a2)', 'var(--paper)', 'var(--on)'];
  for (let i = 0; i < 24; i++) {
    const size = 10 + Math.random() * 14;
    const c = colors[i % 4];
    const el = spawn(svg(CUTS[names[i % names.length]](c, c)), size);
    const ang = ((-90 + (Math.random() * 2 - 1) * 70) * Math.PI) / 180;
    const sp = 300 + Math.random() * 360;
    const vx = Math.cos(ang) * sp;
    const vy = Math.sin(ang) * sp;
    const spin = (Math.random() * 2 - 1) * 600;
    const r0 = Math.random() * 360;
    const dur = 1200 + Math.random() * 500;
    trajectory(el, dur, (t) => {
      const s = (t * dur) / 1000;
      return {
        transform: `translate(${x + vx * s - size / 2}px, ${y + vy * s + 0.5 * 1100 * s * s - size / 2}px) rotate(${r0 + spin * s}deg)`,
        opacity: t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1,
      };
    });
  }
}

export type TicketFx = 'music' | 'bridge' | 'sea';
// Each effect starts from the ticket (centre x, top, bottom) and returns its animations, so the ticket knows when it is free.
export const TICKET_FX: Record<TicketFx, (cx: number, cy: number, bottom: number) => Animation[]> = {
  // Bridge: a hand of five tile-cards fans out of the ticket, then is gathered back.
  bridge(cx, cy, bottom) {
    const tiles = Object.values(TILES);
    return [0, 1, 2, 3, 4].map((k) => {
      const el = spawn(svg(tiles[k % tiles.length].svg('var(--a1)', 'var(--paper)')), 42, 58, 'mini-card');
      const sx = cx - 21;
      const sy = cy - 29;
      const fx = cx - 21 + (k - 2) * 32;
      const fy = bottom + 30 + Math.abs(k - 2) * 8;
      const fa = (k - 2) * 10;
      return trajectory(
        el,
        2100,
        (t) => {
          if (t < 0.2) {
            const e = outQuad(t / 0.2);
            return { transform: `translate(${lerp(sx, fx, e)}px, ${lerp(sy, fy, e)}px) rotate(${fa * e}deg) scale(${lerp(0.6, 1, e)})`, opacity: Math.min(1, t * 12) };
          }
          if (t < 0.78) return { transform: `translate(${fx}px, ${fy}px) rotate(${fa}deg)` };
          const e = (t - 0.78) / 0.22;
          return { transform: `translate(${lerp(fx, sx, e)}px, ${lerp(fy, sy, e)}px) rotate(${fa * (1 - e)}deg) scale(${lerp(1, 0.6, e)})`, opacity: 1 - e };
        },
        k * 60,
      );
    });
  },
  // The sea: clams from her Menù pattern float up and away.
  sea(cx, cy) {
    return [...Array(7)].map((_, i) => {
      const size = 18 + Math.random() * 14;
      const el = spawn(svg(CUTS.clam('var(--a1)', 'var(--paper)')), size);
      const x0 = cx + (Math.random() * 2 - 1) * 36;
      const rise = 140 + Math.random() * 90;
      const amp = 10 + Math.random() * 12;
      const ph = Math.random() * 6;
      return trajectory(
        el,
        1700 + Math.random() * 500,
        (t) => ({
          transform: `translate(${x0 + Math.sin(t * 9 + ph) * amp - size / 2}px, ${cy - outQuad(t) * rise - size / 2}px) rotate(${Math.sin(t * 9 + ph) * 18}deg) scale(${0.6 + 0.4 * Math.min(1, t * 4)})`,
          opacity: t > 0.6 ? 1 - (t - 0.6) / 0.4 : 1,
        }),
        i * 110,
      );
    });
  },
  // Cello & piano: a marker staff appears and paper notes hop along it. No sound, on purpose.
  music(cx, _cy, bottom) {
    const w = 200;
    const left = cx - w / 2;
    const top = bottom + 22;
    const d = STROKES[rng(seed(), 'stroke').int(3)];
    const lines = [5, 15, 25, 35, 45]
      .map((y) => `<path d="${d}" transform="translate(0 ${y - 5})" fill="none" stroke="var(--on)" stroke-width="1.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`)
      .join('');
    const staff = spawn(`<svg viewBox="0 0 100 50" preserveAspectRatio="none">${lines}</svg>`, w, 50);
    const anims = [trajectory(staff, 2400, (t) => ({ transform: `translate(${left}px, ${top}px)`, opacity: t < 0.08 ? t / 0.08 : t > 0.86 ? (1 - t) / 0.14 : 1 }))];
    const notes: CutName[] = ['half', 'square', 'tri', 'wedge', 'half', 'moon', 'square'];
    notes.forEach((n, i) => {
      const el = spawn(svg(CUTS[n]('var(--a1)', 'var(--a1)')), 14);
      const x = left + 14 + i * 26;
      const y = top + [3, 1, 2, 0, 2, 3, 1][i] * 10 + 2;
      anims.push(
        trajectory(
          el,
          2400 - i * 180,
          (t) => {
            const hop = t < 0.1 ? Math.sin((t / 0.1) * Math.PI) * -10 : 0;
            return { transform: `translate(${x}px, ${y + hop}px)`, opacity: t < 0.02 ? 0 : t > 0.86 ? (1 - t) / 0.14 : 1 };
          },
          i * 180,
        ),
      );
    });
    return anims;
  },
};
