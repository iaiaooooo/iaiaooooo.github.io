// One drag helper: a mouse drags after 6 px, touch can require a long-press so scrolling still works.
import { reduced } from './media.ts';
import { clamp } from './rng.ts';
import { BOING } from './spring.ts';

export type Grip = {
  id: number;
  x: number;
  y: number;
  lx: number;
  lt: number;
  vx: number; // px/ms, for the lean
  armed: boolean;
  active: boolean;
  touch: boolean;
};
export type DragHandlers = {
  longPress?: boolean; // touch only: hold 320 ms before the drag can start
  down?: (g: Grip) => void;
  start?: (g: Grip) => void;
  move: (g: Grip, mx: number, my: number) => void;
  end?: (g: Grip) => void;
  up?: (g: Grip) => void;
};

// Returns the cleanup. After a real drag the next click is swallowed, so a drag never opens a link.
export function drag(el: HTMLElement, h: DragHandlers): () => void {
  let g: Grip | null = null;
  let timer = 0;
  let dragged = false;
  const ac = new AbortController();
  const on = <K extends keyof HTMLElementEventMap>(type: K, fn: (e: HTMLElementEventMap[K]) => void, opts?: AddEventListenerOptions) =>
    el.addEventListener(type, fn, { ...opts, signal: ac.signal });
  const capture = (id: number) => {
    try {
      el.setPointerCapture(id);
    } catch {}
  };
  const arm = () => {
    if (!g) return;
    g.armed = true;
    capture(g.id); // fast flicks must not escape the element before the threshold
    h.down?.(g);
  };

  on('pointerdown', (e) => {
    if (g || e.button > 0) return; // ignore a second finger mid-drag
    dragged = false; // a drag that fired no click must not swallow the next tap
    const touch = e.pointerType === 'touch';
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, lt: performance.now(), vx: 0, armed: false, active: false, touch };
    if (h.longPress && touch) timer = window.setTimeout(arm, 320);
    else arm();
  });
  on('pointermove', (e) => {
    if (!g || e.pointerId !== g.id) return;
    const mx = e.clientX - g.x;
    const my = e.clientY - g.y;
    if (!g.armed) {
      if (Math.hypot(mx, my) > 8) {
        clearTimeout(timer); // it was a scroll, not a long-press
        g = null;
      }
      return;
    }
    if (!g.active) {
      if (Math.hypot(mx, my) < 6) return;
      g.active = true;
      h.start?.(g);
      capture(g.id); // again: start() may have moved the element in the DOM
    }
    const now = performance.now();
    g.vx = (e.clientX - g.lx) / Math.max(8, now - g.lt);
    g.lx = e.clientX;
    g.lt = now;
    h.move(g, mx, my);
  });
  const end = (e: PointerEvent) => {
    if (!g || e.pointerId !== g.id) return;
    clearTimeout(timer);
    const s = g;
    g = null;
    if (s.active) {
      dragged = true;
      h.end?.(s);
    }
    if (s.armed) h.up?.(s);
  };
  on('pointerup', end);
  on('pointercancel', end);
  on(
    'click',
    (e) => {
      if (!dragged) return;
      dragged = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    { capture: true },
  );
  on('touchmove', (e) => g?.armed && e.cancelable && e.preventDefault(), { passive: false });
  on('contextmenu', (e) => h.longPress && e.preventDefault());
  on('dragstart', (e) => e.preventDefault());

  return () => {
    clearTimeout(timer);
    ac.abort();
  };
}

// The further past the edge, the less it follows: friction instead of a wall.
export const rubber = (v: number, a: number, b: number) =>
  v < a ? a - Math.sqrt(a - v) * 4 : v > b ? b + Math.sqrt(v - b) * 4 : v;

// Pick a sheet up, move it around, let go: it springs back to its place with a little "boing".
// `holder` gets .lifting (above its neighbours), `handle` gets .lifted and --lean while held. Returns the cleanup.
export function liftable(handle: HTMLElement, holder: HTMLElement) {
  const lift = () => {
    holder.classList.add('lifting');
    handle.classList.add('lifted');
    handle.getAnimations().forEach((a) => a.cancel());
  };
  return drag(handle, {
    longPress: true,
    down: (g) => g.touch && lift(),
    start: lift,
    move(g, mx, my) {
      handle.style.transform = `translate(${mx}px, ${my}px)`;
      if (!reduced()) handle.style.setProperty('--lean', clamp(g.vx * 10, -6, 6).toFixed(2) + 'deg');
    },
    up() {
      if (!handle.classList.contains('lifted')) return;
      const from = handle.style.transform || 'none';
      handle.style.transform = '';
      handle.style.removeProperty('--lean');
      handle.classList.remove('lifted');
      const done = () => holder.classList.remove('lifting');
      if (reduced() || from === 'none') return done();
      handle.animate([{ transform: from }, { transform: 'none' }], { duration: BOING.ms, easing: BOING.easing }).finished.then(done, done);
    },
  });
}
