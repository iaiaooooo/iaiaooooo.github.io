// The boil (the shaking cut-outs) stops when nobody can see it: .offscreen pauses the CSS animation.
import { useEffect, type RefObject } from 'react';

export function useBoilPause(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('offscreen', !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
}
