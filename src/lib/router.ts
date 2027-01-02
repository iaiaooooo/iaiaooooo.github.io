// Our tiny router with real URLs (the mockup's go/render): one click listener for internal links, popstate, scroll kept by hand.
import { flushSync } from 'react-dom';
import { bySlug } from '../content.ts';
import { headFor } from './head.ts';
import { COVER_SIZES, srcset } from './media.ts';
import { sessionPalette, subscribe } from './session.ts';
import { transition } from './transition.ts';

export type Route = { page: 'home' } | { page: 'project'; slug: string } | { page: 'missing' };
type Commit = (route: Route, handoff?: string) => void;

// `yarn export` opens from file://, where pushState may not change the path: there the route lives in the query (index.html?/work/x/).
const EXPORT = import.meta.env.MODE === 'export';
export const here = () => (EXPORT ? location.search.slice(1) || '/' : location.pathname);

export function parse(path: string): Route {
  if (path === '/' || path === '/index.html') return { page: 'home' };
  const m = path.match(/^\/work\/([^/]+)\/?$/);
  return m && bySlug[m[1]] ? { page: 'project', slug: m[1] } : { page: 'missing' };
}

let commit: Commit;
let shown: Route = { page: 'missing' };
let homeScroll = 0;
let cameFromHome = false;
let restored = false; // the last render put home back where it was left (back/forward)

const same = (a: Route, b: Route) => a.page === b.page && (a.page !== 'project' || a.slug === (b as typeof a).slug);
const cover = () => document.querySelector<HTMLElement>('.project-cover .img');
const card = (slug: string) => document.querySelector<HTMLElement>(`#cards [data-slug="${slug}"]:not([hidden]) .img`);
// The exact file the sheet is showing: the cover starts from it, so the morph never lands on an empty mat.
const shownSrc = (sheet: HTMLElement | null) => sheet?.querySelector('img')?.currentSrc || undefined;

// The router is the only writer of data-palette; the session (swatch, system scheme) tells it when to repaint.
function setPalette(r: Route) {
  document.documentElement.dataset.palette = r.page === 'project' ? bySlug[r.slug].palette : sessionPalette();
}

// A cover that is on no card yet (a print, another project): warm it and decode it, but never wait more than 150 ms.
function coverReady(slug: string) {
  const im = bySlug[slug].cover;
  const img = new Image();
  img.sizes = COVER_SIZES;
  if (im.url) img.src = im.url;
  else img.srcset = srcset(im) ?? '';
  const late = new Promise((done) => setTimeout(done, 150));
  return Promise.race([img.decode().catch(() => {}), late]);
}

// The visible element a link's hash points to on the page we are on (the footer exists on every page, home is hidden on a project).
const hashTarget = (hash: string) => {
  const el = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
  return el && !el.closest('[hidden]') ? el : null;
};

// Runs inside the transition: the URL is already the new one.
function render(handoff: string | undefined, restore: boolean) {
  const next = parse(here());
  if (shown.page === 'home' && next.page !== 'home') homeScroll = scrollY;
  cameFromHome = shown.page === 'home';
  restored = restore;
  setPalette(next);
  flushSync(() => commit(next, handoff));
  if (next.page !== 'home') scrollTo(0, 0);
  else if (restore) scrollTo(0, homeScroll);
  else if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  else scrollTo(0, 0);
  document.title = headFor(next).title;
  shown = next;
}

let waiting = false;
let keys = false; // the last input was a key: only then the focus ring shows (WebKit would show it after a tap too)
const onInput = (e: Event) => void (keys = e.type === 'keydown');

// Focus lands where the user can see it: the card we came back from, the heading of the section an anchor points to, else the page's h1.
function focusPage(prev: Route) {
  let el: HTMLElement | null = null;
  if (shown.page === 'home') {
    const target = hashTarget(location.hash);
    if (restored && prev.page === 'project') el = document.querySelector<HTMLElement>(`#cards [data-slug="${prev.slug}"]:not([hidden]) a`);
    else if (target) el = target.matches('h1, h2') ? target : (target.querySelector<HTMLElement>('h1, h2') ?? target);
  }
  el ??= document.querySelector<HTMLElement>('main:not([hidden]) h1');
  if (el && !el.hasAttribute('tabindex') && el.tabIndex < 0) el.tabIndex = -1; // a heading takes focus without joining the tab order
  el?.focus({ preventScroll: true, focusVisible: keys });
}

// `wait` is the cover decoding (print or project to another project): the transition starts when it is ready.
function navigate(update: () => void, from: HTMLElement | null, wait?: Promise<unknown>, skip = false) {
  const run = () => {
    const prev = shown;
    const target = () => (shown.page !== 'home' ? cover() : prev.page === 'project' ? card(prev.slug) : null);
    transition(update, from, target, skip).then(() => focusPage(prev));
  };
  if (!wait) return run();
  waiting = true;
  wait.then(() => {
    waiting = false;
    run();
  });
}

// Only a card shows the cover's own file, so only a card hands its src over; a print or another cover is a crossfade.
function go(href: string, from: HTMLElement | null, print = false) {
  const next = parse(new URL(href, location.href).pathname);
  const handoff = print ? undefined : shownSrc(from);
  const wait = next.page === 'project' && !handoff && (print || shown.page === 'project') ? coverReady(next.slug) : undefined;
  navigate(
    () => {
      history.pushState(null, '', EXPORT ? '?' + href : href);
      render(handoff, false);
    },
    from ?? cover(),
    wait,
  );
}

function onClick(e: MouseEvent) {
  const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="/"]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
  const url = new URL(a.href);
  const next = parse(url.pathname);
  if (next.page === 'missing') return; // not one of our pages: a normal navigation
  if (waiting) return e.preventDefault();
  const onHome = shown.page === 'home';
  if ('back' in a.dataset && !onHome && cameFromHome) {
    e.preventDefault();
    history.back();
    return;
  }
  if (next.page === 'home') {
    const el = hashTarget(url.hash); // on home, or "Say hi" on a project page: the footer is already here
    if (onHome || el) {
      e.preventDefault(); // no native anchor: it would reload the page when the URL carries ?s=
      if (!el) scrollTo(0, 0);
      else {
        el.scrollIntoView();
        if (onHome) history.pushState(null, '', location.pathname + location.search + url.hash);
      }
      return;
    }
  }
  e.preventDefault();
  go(url.pathname + url.hash, next.page === 'project' ? a.querySelector<HTMLElement>('.img') : null, 'print' in a.dataset);
}

function onPop(e: PopStateEvent) {
  const next = parse(here());
  if (same(next, shown)) return; // a hash change on the same page
  const from = shown.page !== 'home' ? cover() : next.page === 'project' ? card(next.slug) : null;
  const handoff = shown.page === 'home' ? shownSrc(from) : undefined; // only a card shows the cover's own file
  const skip = e.hasUAVisualTransition; // undefined on older browsers: our transition runs as usual
  const wait = !skip && next.page === 'project' && !handoff && shown.page === 'project' ? coverReady(next.slug) : undefined;
  navigate(() => render(handoff, true), from, wait, skip);
}

export function startRouter(set: Commit) {
  commit = set;
  shown = parse(here());
  history.scrollRestoration = 'manual';
  setPalette(shown);
  document.title = headFor(shown).title;
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  const off = subscribe(() => setPalette(shown));
  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onInput, true);
  document.addEventListener('pointerdown', onInput, true);
  addEventListener('popstate', onPop);
  return () => {
    off();
    document.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onInput, true);
    document.removeEventListener('pointerdown', onInput, true);
    removeEventListener('popstate', onPop);
  };
}
