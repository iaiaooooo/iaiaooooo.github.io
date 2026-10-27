// Seeded randomness: the same seed and key always give the same sequence, so ?s=<n> reproduces a visit.
export type Rng = {
  f: () => number;
  range: (a: number, b: number) => number;
  int: (n: number) => number;
  pick: <T>(arr: readonly T[]) => T;
};

function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rng(seed: number, key: string): Rng {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const r = mulberry32(seed ^ h);
  return { f: r, range: (a, b) => a + r() * (b - a), int: (n) => (r() * n) | 0, pick: (arr) => arr[(r() * arr.length) | 0] };
}

// A tilt that is clearly crooked (>= min): near-straight looks like a mistake.
export function tilt(r: Rng, max: number, min = 2) {
  const v = r.range(min, max);
  return r.f() < 0.5 ? -v : v;
}

let seed: number | undefined;
export const loadSeed = () => (seed ??= Number(new URLSearchParams(location.search).get('s')) || (Math.random() * 1e4) | 0);
