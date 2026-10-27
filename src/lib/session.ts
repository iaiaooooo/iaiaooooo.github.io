// The visit: the seed (?s=), the scheme (follows the system, live) and the session palette dealt from the pool.
// The boot script in index.html already set data-scheme and data-session before the first paint: we start from those.
// This module writes data-scheme and data-session; the router alone writes data-palette (it subscribes here).
import { flushSync } from 'react-dom';
import { palettes } from '../content.ts';
import { transition } from './transition.ts';

export type Scheme = 'light' | 'dark';
export type Session = { seed: number; scheme: Scheme; palette: string; pool: string[] };

// A dark system deals only the evening grounds.
const poolFor = (s: Scheme) => palettes.filter((p) => p.pool && (s === 'light' || p.dark)).map((p) => p.name);
const listeners = new Set<() => void>();
let state: Session | undefined;

// The palette this tab already has for the scheme, else a new one from the pool (kept for the rest of the visit).
function dealt(scheme: Scheme, hint?: string) {
  const pool = poolFor(scheme);
  if (!pool.length) return hint ?? '';
  const key = 'palette-' + scheme;
  let name = hint;
  try {
    name ??= sessionStorage.getItem(key) ?? undefined;
    if (!name || !pool.includes(name)) name = pool[(Math.random() * pool.length) | 0];
    if (name) sessionStorage.setItem(key, name);
  } catch {
    if (!name || !pool.includes(name)) name = pool[0];
  }
  return name ?? '';
}

function init(): Session {
  const h = document.documentElement;
  const scheme: Scheme = h.dataset.scheme === 'dark' ? 'dark' : 'light';
  const seed = Number(new URLSearchParams(location.search).get('s')) || (Math.random() * 1e4) | 0;
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => schemeChanged(e.matches ? 'dark' : 'light'));
  return { seed, scheme, palette: dealt(scheme, h.dataset.session), pool: poolFor(scheme) };
}

export const getSession = () => (state ??= init());
export const seed = () => getSession().seed;
export const sessionPalette = () => getSession().palette;
export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

// Runs inside the tablecloth update: the DOM must be final when it returns, hence flushSync.
function set(next: Partial<Session>) {
  state = { ...getSession(), ...next };
  const h = document.documentElement;
  h.dataset.scheme = state.scheme;
  h.dataset.session = state.palette;
  flushSync(() => listeners.forEach((fn) => fn()));
}

// A visitor's own pick replaces the dealt colour for the rest of the visit; project pages keep theirs.
export function choosePalette(name: string) {
  try {
    sessionStorage.setItem('palette-' + getSession().scheme, name);
  } catch {}
  transition(() => set({ palette: name }), null, () => null);
}

// The system scheme can change while the page is open (e.g. macOS at sunset): follow it, with the same wipe.
function schemeChanged(scheme: Scheme) {
  const palette = dealt(scheme);
  transition(() => set({ scheme, palette, pool: poolFor(scheme) }), null, () => null);
}
