// Phase 0 only: open any page with ?debug to see how long the last page updates took (there is no console on a phone).
import { useEffect, useState } from 'react';

const on = () => {
  try {
    if (new URLSearchParams(location.search).has('debug')) sessionStorage.setItem('debug', '1');
    return sessionStorage.getItem('debug') === '1';
  } catch {
    return false;
  }
};

export function DebugBadge() {
  const [enabled] = useState(on);
  const [times, setTimes] = useState<number[]>([]);

  useEffect(() => {
    if (!enabled) return;
    const add = (e: Event) => setTimes((t) => [...t.slice(-4), (e as CustomEvent<number>).detail]);
    addEventListener('vt:update', add);
    return () => removeEventListener('vt:update', add);
  }, [enabled]);

  if (!enabled) return null;
  const vt = 'startViewTransition' in document ? 'VT on' : 'VT off';
  const motion = matchMedia('(prefers-reduced-motion: reduce)').matches ? ' · reduced' : '';
  return (
    <output className="fixed right-3 bottom-3 z-50 bg-ink px-2.5 py-1.5 font-mono text-[12px] text-paper">
      {vt}
      {motion} · update ms: {times.map((t) => t.toFixed(1)).join(' / ') || '—'}
    </output>
  );
}
