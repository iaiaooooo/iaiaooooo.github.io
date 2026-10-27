// Our tiny router with real URLs (the mockup's go/render): one click listener for internal links, popstate, scroll kept by hand.
import { flushSync } from 'react-dom';
import { bySlug } from '../content.ts';
import { headFor } from './head.ts';
import { transition } from './transition.ts';

export type Route = { page: 'home' } | { page: 'project'; slug: string } | { page: 'missing' };
type Commit = (route: Route, handoff?: string) => void;

export function parse(path: string): Route {
  if (path === '/' || path === '/index.html') return { page: 'home' };
  const m = path.match(/^\/work\/([^/]+)\/?$/);
  return m && bySlug[m[1]] ? { page: 'project', slug: m[1] } : { page: 'missing' };
}

let commit: Commit;
let shown: Route = { page: 'missing' };
let homeScroll = 0;
let cameFromHome = false;

const same = (a: Route, b: Route) => a.page === b.page && (a.page !== 'project' || a.slug === (b as typeof a).slug);
const cover = () => document.querySelector<HTMLElement>('.project-cover .img');
const card = (slug: string) => document.querySelector<HTMLElement>(`#cards [data-slug="${slug}"]:not([hidden]) .img`);
// The exact file the sheet is showing: the cover starts from it, so the morph never lands on an empty mat.
const shownSrc = (sheet: HTMLElement | null) => sheet?.querySelector('img')?.currentSrc || undefined;

function setPalette(r: Route) {
  const h = document.documentElement;
  h.dataset.palette = r.page === 'project' ? bySlug[r.slug].palette : (h.dataset.session ?? '');
}

// Runs inside the transition: the URL is already the new one.
function render(handoff: string | undefined, restore: boolean) {
  const next = parse(location.pathname);
  if (shown.page === 'home' && next.page !== 'home') homeScroll = scrollY;
  cameFromHome = shown.page === 'home';
  setPalette(next);
  flushSync(() => commit(next, handoff));
  if (next.page !== 'home') scrollTo(0, 0);
  else if (restore) scrollTo(0, homeScroll);
  else if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  else scrollTo(0, 0);
  document.title = headFor(next).title;
  shown = next;
}

function navigate(update: () => void, from: HTMLElement | null) {
  const prev = shown;
  const target = () => (shown.page !== 'home' ? cover() : prev.page === 'project' ? card(prev.slug) : null);
  transition(update, from, target).then(() => {
    document.querySelector<HTMLElement>('main:not([hidden]) h1')?.focus({ preventScroll: true });
  });
}

function go(href: string, from: HTMLElement | null) {
  const handoff = shownSrc(from);
  navigate(() => {
    history.pushState(null, '', href);
    render(handoff, false);
  }, from ?? cover());
}

function onClick(e: MouseEvent) {
  const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="/"]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
  const url = new URL(a.href);
  const next = parse(url.pathname);
  if (next.page === 'missing') return; // not one of our pages: a normal navigation
  const onHome = shown.page === 'home';
  if ('back' in a.dataset && !onHome && cameFromHome) {
    e.preventDefault();
    history.back();
    return;
  }
  if (next.page === 'home' && onHome) {
    if (!url.hash) {
      e.preventDefault();
      scrollTo(0, 0);
    }
    return; // an in-page anchor on the home page: the browser scrolls
  }
  e.preventDefault();
  go(url.pathname + url.hash, next.page === 'project' ? a.querySelector<HTMLElement>('.img') : null);
}

function onPop() {
  const next = parse(location.pathname);
  if (same(next, shown)) return; // a hash change on the same page
  const from = shown.page !== 'home' ? cover() : next.page === 'project' ? card(next.slug) : null;
  const handoff = shownSrc(from);
  navigate(() => render(handoff, true), from);
}

export function startRouter(set: Commit) {
  commit = set;
  shown = parse(location.pathname);
  history.scrollRestoration = 'manual';
  setPalette(shown);
  document.title = headFor(shown).title;
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  document.addEventListener('click', onClick);
  addEventListener('popstate', onPop);
  return () => {
    document.removeEventListener('click', onClick);
    removeEventListener('popstate', onPop);
  };
}
