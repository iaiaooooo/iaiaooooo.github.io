// lib/drag.ts for a React element. The handlers go through a ref, so they are never stale and the listeners are set once.
import { useEffect, useRef, type RefObject } from 'react';
import { drag, type DragHandlers } from '../lib/drag.ts';

export function useDrag(ref: RefObject<HTMLElement | null>, handlers: DragHandlers) {
  const latest = useRef(handlers);
  latest.current = handlers;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const h = () => latest.current;
    return drag(el, {
      longPress: h().longPress,
      down: (g) => h().down?.(g),
      start: (g) => h().start?.(g),
      move: (g, mx, my) => h().move(g, mx, my),
      end: (g) => h().end?.(g),
      up: (g) => h().up?.(g),
    });
  }, [ref]);
}
