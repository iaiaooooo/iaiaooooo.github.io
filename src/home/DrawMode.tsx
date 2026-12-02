// The draw mode on the table: the ink canvas (above the still text sheets, under the pieces), the input layer and the strip
// of pens. While it is on, the page is locked and inert; Done, Esc, back or a tap outside the table leave it. The paper
// marker that starts it sits under the hint, in TitleSheet.
import { useEffect, useRef, useState, type RefObject } from 'react';
import { aria } from '../aria.ts';
import { MarkerStroke } from '../components/MarkerLink.tsx';
import { labels } from '../content.ts';
import { createInk, type Ink } from '../lib/ink.ts';
import { narrow, reduced } from '../lib/media.ts';
import { clamp } from '../lib/rng.ts';
import { DEAL, EASE_OUT } from '../lib/spring.ts';

const SIZES = [4, 8, 16];
const LOOP = 'M30 7 C 22 2, 6 6, 4 18 C 2 31, 14 37, 24 35 C 34 33, 37 22, 33 12 C 31 8, 27 5, 22 5';
const SCROLL_KEYS = [' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'];

// The pens of the palette on screen, written by scripts/lib/palette.ts as --pens and --pen-1..4 on <html>.
function readPens() {
  const cs = getComputedStyle(document.documentElement);
  const n = Number(cs.getPropertyValue('--pens')) || 0;
  return Array.from({ length: n }, (_, i) => cs.getPropertyValue(`--pen-${i + 1}`).trim());
}

// The pen tip as the desktop cursor: a dot of the pen's colour and size, ringed in --on so it shows on any cloth.
function tip(fill: string, d: number) {
  const ring = getComputedStyle(document.documentElement).getPropertyValue('--on').trim();
  const r = Math.max(d, 6) / 2;
  const s = Math.ceil(2 * r + 4);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="${fill}" stroke="${ring}" stroke-width="1.5"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${s / 2} ${s / 2}, crosshair`;
}

// Everything but `keep` turns inert: the siblings along the path from <body> to each kept element.
function inertAround(keep: Element[]) {
  const marked: HTMLElement[] = [];
  const walk = (node: Element) => {
    for (const ch of node.children) {
      if (keep.includes(ch) || ch instanceof HTMLScriptElement) continue;
      if (keep.some((k) => ch.contains(k))) walk(ch);
      else if (ch instanceof HTMLElement && !ch.inert) {
        ch.inert = true;
        marked.push(ch);
      }
    }
  };
  walk(document.body);
  return () => marked.forEach((el) => (el.inert = false));
}

// Where the page rests while drawing: untouched if 90% of the table shows, else centred, else its bottom on the screen's.
function restingY(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const vh = innerHeight;
  if (Math.min(r.bottom, vh) - Math.max(r.top, 0) >= 0.9 * Math.min(r.height, vh)) return scrollY;
  const y = r.height <= vh ? scrollY + r.top - (vh - r.height) / 2 : scrollY + r.bottom - vh;
  return clamp(Math.round(y), 0, document.documentElement.scrollHeight - vh);
}

// The strip grows from the marker, onto the cloth under it (above it if there is no room). Phones: CSS pins it to the bottom.
function placeStrip(strip: HTMLElement, marker: DOMRect, dy: number) {
  if (narrow()) return;
  const w = strip.offsetWidth;
  const h = strip.offsetHeight;
  const left = clamp(marker.left, 12, innerWidth - w - 12);
  let top = marker.bottom - dy + 8;
  if (top + h > innerHeight - 12) top = Math.max(12, marker.top - dy - h - 8);
  Object.assign(strip.style, { left: `${left}px`, top: `${top}px` });
  strip.style.setProperty('--ox', `${clamp(marker.left + marker.width / 2 - left, 0, w)}px`);
}

type Props = { table: RefObject<HTMLElement | null>; on: boolean; onExit: () => void };

export function DrawMode({ table, on, onExit }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const ink = useRef<Ink>(null);
  const [pens, setPens] = useState<string[]>([]);
  const [pen, setPen] = useState(0);
  const [size, setSize] = useState(1);
  const [caption, setCaption] = useState(labels.markers);
  const [said, setSaid] = useState('');
  const p = pen < pens.length ? pen : 0;
  const tool = useRef({ pen: 0, size: SIZES[1], ready: false });
  tool.current.pen = p;
  tool.current.size = SIZES[size];

  // The engine, and the pens following the palette and the scheme (the router and the session write them on <html>).
  useEffect(() => {
    const engine = (ink.current = createInk(table.current!, canvas.current!, layer.current!, () => tool.current));
    const read = () => {
      const list = readPens();
      setPens(list);
      engine.setColours(list);
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette', 'data-scheme'] });
    return () => {
      mo.disconnect();
      engine.destroy();
    };
  }, [table]);

  // The marker's cap shows the pen in hand; the cursor is its tip.
  useEffect(() => {
    table.current?.style.setProperty('--pen-cap', `var(--pen-${p + 1})`);
    if (pens[p]) layer.current?.style.setProperty('--tip', tip(pens[p], SIZES[size]));
  }, [table, p, size, pens]);

  useEffect(() => {
    if (!on) return;
    const t = table.current!;
    const root = document.documentElement;
    const marker = t.querySelector<HTMLElement>('.pen')!.getBoundingClientRect();
    const y = restingY(t);
    const dy = y - scrollY;
    root.classList.add('draw');
    if (dy) scrollTo({ top: y, behavior: reduced() ? 'auto' : 'smooth' });
    const release = inertAround([canvas.current!, layer.current!, strip.current!, status.current!]);
    history.pushState({ draw: 1 }, ''); // the back gesture leaves the mode, not the site (the router ignores a same-page pop)
    placeStrip(strip.current!, marker, dy);
    strip.current!.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
    setSaid(aria.drawOn);
    const ready = setTimeout(() => (tool.current.ready = true), dy && !reduced() ? 320 : 0); // the page settles first

    let popped = false;
    let nudged = 0;
    let capTimer = 0;
    // Trying to scroll while drawing: the strip says why and Done nods. Never a toast.
    const nudge = () => {
      if (performance.now() - nudged < 1500) return;
      nudged = performance.now();
      setCaption(labels.drawing);
      clearTimeout(capTimer);
      capTimer = window.setTimeout(() => setCaption(labels.markers), 2600);
      if (!reduced()) strip.current!.querySelector('.done')?.animate([{ transform: 'none' }, { transform: 'translateY(-3px)' }, { transform: 'none' }], { duration: 220, easing: EASE_OUT });
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        ink.current?.undo(); // instant: keyboard actions never animate
      } else if (SCROLL_KEYS.includes(e.key) && !(e.target as Element).closest?.('button')) {
        e.preventDefault();
        nudge();
      }
    };
    const touch = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault(); // iOS: overflow hidden alone does not stop the rubber band
      if (!layer.current!.contains(e.target as Node)) nudge();
    };
    // A tap outside the table and the strip (the dimmed header, say) leaves the mode without following the link under it.
    const swallow = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    const outside = (e: PointerEvent) => {
      const el = e.target as Node;
      if (layer.current!.contains(el) || strip.current!.contains(el)) return;
      e.preventDefault();
      addEventListener('click', swallow, true);
      setTimeout(() => removeEventListener('click', swallow, true), 400);
      onExit();
    };
    const pop = () => {
      popped = true;
      onExit();
    };
    addEventListener('keydown', key);
    addEventListener('wheel', nudge, { passive: true });
    document.addEventListener('touchmove', touch, { passive: false });
    document.addEventListener('pointerdown', outside, true);
    addEventListener('popstate', pop);

    return () => {
      removeEventListener('keydown', key);
      removeEventListener('wheel', nudge);
      document.removeEventListener('touchmove', touch);
      document.removeEventListener('pointerdown', outside, true);
      removeEventListener('popstate', pop);
      clearTimeout(ready);
      clearTimeout(capTimer);
      tool.current.ready = false;
      ink.current?.end();
      root.classList.remove('draw');
      release();
      setCaption(labels.markers);
      setSaid(aria.drawOff);
      if (!popped && history.state?.draw) history.back();
      // Inert is gone, so the marker can take the focus back; it is put down with a spring.
      const pen = t.querySelector<HTMLElement>('.pen');
      pen?.focus({ preventScroll: true });
      if (pen && !reduced()) pen.animate([{ transform: 'translateY(-6px) scale(1.03)' }, { transform: 'none' }], { duration: DEAL.ms, easing: DEAL.easing });
    };
  }, [on]);

  const loop = (
    <svg className="loop" viewBox="0 0 38 38" aria-hidden="true">
      <path pathLength={1} d={LOOP} />
    </svg>
  );
  return (
    <>
      <canvas ref={canvas} className="ink" aria-hidden="true" />
      <div ref={layer} className="draw-layer" aria-hidden="true" />
      <div ref={strip} className={on ? 'pens on' : 'pens'} role="toolbar" aria-label={aria.drawTools}>
        <div className="pens-paper">
          <b className="pens-cap">{caption}</b>
          <div className="pens-row">
            <div className="pens-set" role="group" aria-label={aria.colours}>
              {pens.map((c, i) => (
                <button key={i} type="button" className="chip" aria-pressed={i === p} aria-label={aria.colour(i + 1)} onClick={() => setPen(i)}>
                  <span className="dab" style={{ background: c }} />
                  {loop}
                </button>
              ))}
            </div>
            <div className="pens-set" role="group" aria-label={aria.sizes}>
              {SIZES.map((d, i) => (
                <button key={d} type="button" className="chip" aria-pressed={i === size} aria-label={aria.size[i]} onClick={() => setSize(i)}>
                  <span className="dot" style={{ width: d, height: d }} />
                  {loop}
                </button>
              ))}
            </div>
            <div className="pens-acts">
              <button type="button" className="txt mk" onClick={() => ink.current?.undo()}>
                {labels.undo}
                <MarkerStroke />
              </button>
              <button type="button" className="txt mk" onClick={() => ink.current?.clear()}>
                {labels.clear}
                <MarkerStroke />
              </button>
              <button type="button" className="done" aria-keyshortcuts="Escape" onClick={onExit}>
                {labels.done}
              </button>
            </div>
          </div>
        </div>
      </div>
      <p ref={status} className="sr-only" role="status">
        {said}
      </p>
    </>
  );
}
