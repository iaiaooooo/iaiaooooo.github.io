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

// Unseeded: a new draw on every call (a jitter on hover, a fresh shuffle).
export const fresh = (key: string) => rng((Math.random() * 2 ** 31) | 0, key);

// A tilt that is clearly crooked (>= min): near-straight looks like a mistake.
export function tilt(r: Rng, max: number, min = 2) {
  const v = r.range(min, max);
  return r.f() < 0.5 ? -v : v;
}

// Fisher-Yates, so a seed gives the same order in every browser (a random sort comparator does not).
export function shuffle<T>(r: Rng, arr: readonly T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = r.int(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
