// The page transition (the mockup's transition()): the new colour slides in like a tablecloth, the clicked sheet grows into its new place.
import { reduced } from './media.ts';

let current: Promise<void> = Promise.resolve();
let running = 0;
// Resolves when the running transition has finished: the cover waits for it before swapping to the sharp image.
export const settled = () => current;

// `update` must change the DOM synchronously (flushSync + scroll). `target` finds the new sheet after it.
// `skip`: the browser already animated this change (iOS swipe back), so a second animation would show the old page again.
export function transition(update: () => void, from: HTMLElement | null, target: () => HTMLElement | null, skip = false) {
  if (skip) {
    const id = running;
    document.documentElement.classList.add('vt'); // no colour fade either
    update();
    requestAnimationFrame(() => requestAnimationFrame(() => id === running && document.documentElement.classList.remove('vt')));
    return (current = Promise.resolve());
  }
  if (!('startViewTransition' in document) || reduced()) {
    update();
    return (current = Promise.resolve());
  }
  const b = from?.getBoundingClientRect();
  if (b && (b.bottom < 0 || b.top > innerHeight)) from = null; // an off-screen sheet has nothing to grow from: plain wipe
  if (from) from.style.viewTransitionName = 'sheet';
  document.documentElement.classList.add('vt');
  const id = ++running;
  const vt = document.startViewTransition(() => {
    if (from) from.style.viewTransitionName = '';
    update();
    const to = from && target();
    if (to) to.style.viewTransitionName = 'sheet';
  });
  vt.ready.catch(() => {}); // skipped (e.g. hidden tab): the update still ran
  return (current = vt.finished
    .catch(() => {})
    .finally(() => {
      if (id !== running) return; // a newer transition took over (e.g. back twice): its names must stay
      document.documentElement.classList.remove('vt');
      document.querySelectorAll<HTMLElement>('.img').forEach((el) => (el.style.viewTransitionName = ''));
    }));
}
