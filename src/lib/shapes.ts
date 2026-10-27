// The shape family, verbatim from the mockup: scissor cut-outs, her softer forms, the Caffè Platti tiles, the marker strokes.
// Each shape is the inner markup of a 100×100 SVG in at most two colours (a1/a2 and the paper).
type Paint = (a: string, b: string) => string;

export const CUTS = {
  tri: (a) => `<polygon points="3,95 50,5 97,95" fill="${a}"/>`,
  half: (a, b) => `<path d="M2 80 A48 48 0 0 1 98 80 Z" fill="${a}"/><rect x="40" y="62" width="20" height="18" fill="${b}"/>`,
  wedge: (a) => `<path d="M6 94 L6 6 A88 88 0 0 1 94 94 Z" fill="${a}"/>`,
  moon: (a) => `<path d="M64 4 A46 46 0 1 0 64 96 A38 38 0 0 1 64 4 Z" fill="${a}"/>`,
  pizza: (a, b) =>
    `<polygon points="50,97 7,12 93,12" fill="${a}"/><polygon points="7,12 93,12 88,24 12,24" fill="${b}"/><rect x="38" y="36" width="11" height="11" fill="${b}" transform="rotate(14 43 41)"/><rect x="55" y="54" width="9" height="9" fill="${b}" transform="rotate(-10 59 58)"/>`,
  clam: (a, b) =>
    `<path d="M50 94 L4 42 A62 62 0 0 1 96 42 Z" fill="${a}"/>` +
    [18, 34, 50, 66, 82]
      .map((x) => `<line x1="50" y1="92" x2="${x}" y2="${x === 50 ? 9 : x < 50 ? 22 + (50 - x) * 0.55 : 22 + (x - 50) * 0.55}" stroke="${b}" stroke-width="3"/>`)
      .join(''),
  square: (a) => `<polygon points="12,12 88,12 88,88 30,88 12,70" fill="${a}"/>`,
} satisfies Record<string, Paint>;

// Her "softer forms": Luca's original shapes stay on as the soft family (one flat colour, never tiles).
export const SOFT = {
  kiss: (a) =>
    `<path transform="scale(.5236)" d="M118.506 151.894C87.4547 164.505 52.0599 149.557 39.449 118.506C16.6148 62.2835 16.6148 62.2835 72.8373 39.4494C103.888 26.8384 139.283 41.7869 151.894 72.8377C174.728 129.06 174.728 129.06 118.506 151.894Z" fill="${a}"/>`,
  potato: (a) =>
    `<path transform="scale(.5236)" d="M64.1767 28.4082C83.1205 21.7014 104.227 26.2353 118.745 40.1303L140.32 60.7791C171.994 91.0939 161.78 144.002 121.098 160.348C89.2621 173.14 53.1815 156.843 41.7311 124.501L31.7644 96.3492C21.9534 68.6374 36.4649 38.2192 64.1767 28.4082Z" fill="${a}"/>`,
  pillow: (a) => `<rect transform="scale(.5236) rotate(-18.1549 13 77.4917)" x="13" y="77.4917" width="146" height="86" rx="43" fill="${a}"/>`,
} satisfies Record<string, Paint>;

export const FAMILIES = { cut: CUTS, soft: SOFT } as const;
export type Family = keyof typeof FAMILIES;
export type CutName = keyof typeof CUTS;

// sym: a symmetric tile looks the same turned, so a tap swaps its colours instead.
export const TILES = {
  checker: {
    sym: true,
    svg: (a, p) =>
      `<rect width="100" height="100" fill="${p}"/>` +
      [0, 1, 2, 3]
        .flatMap((i) => [0, 1, 2, 3].filter((j) => (i + j) % 2 === 0).map((j) => `<rect x="${i * 25}" y="${j * 25}" width="25" height="25" fill="${a}"/>`))
        .join(''),
  },
  rays: {
    sym: true,
    svg: (a, p) =>
      `<rect width="100" height="100" fill="${p}"/><polygon points="50,50 0,0 50,0" fill="${a}"/><polygon points="50,50 100,0 100,50" fill="${a}"/><polygon points="50,50 100,100 50,100" fill="${a}"/><polygon points="50,50 0,100 0,50" fill="${a}"/>`,
  },
  concentric: {
    sym: true,
    svg: (a, p) =>
      `<rect width="100" height="100" fill="${a}"/><rect x="14" y="14" width="72" height="72" fill="${p}"/><rect x="28" y="28" width="44" height="44" fill="${a}"/><rect x="42" y="42" width="16" height="16" fill="${p}"/>`,
  },
  step: {
    sym: false,
    svg: (a, p) => `<rect width="100" height="100" fill="${p}"/><polygon points="0,100 0,75 25,75 25,50 50,50 50,25 75,25 75,0 100,0 100,100" fill="${a}"/>`,
  },
  halftri: {
    sym: false,
    svg: (a, p) => `<rect width="100" height="100" fill="${p}"/><polygon points="0,0 100,0 0,100" fill="${a}"/><rect x="62" y="62" width="22" height="22" fill="${a}"/>`,
  },
  lframe: {
    sym: false,
    svg: (a, p) =>
      `<rect width="100" height="100" fill="${p}"/><polygon points="0,0 100,0 100,28 28,28 28,100 0,100" fill="${a}"/><rect x="50" y="50" width="28" height="28" fill="${a}"/>`,
  },
} satisfies Record<string, { sym: boolean; svg: Paint }>;
export type TileName = keyof typeof TILES;

export const svg = (inner: string) => `<svg viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;
export const COLORS = ['var(--a1)', 'var(--a2)'] as const;

// Marker strokes: 3 hand variants, one per visit (viewBox 0 0 100 10).
export const STROKES = [
  'M2 6 C 22 3, 42 8, 62 5 S 90 4, 98 6',
  'M1 5 C 26 7.5, 46 3, 70 6 S 93 4.5, 99 4',
  'M3 7 C 18 4, 52 6.5, 76 4 S 95 7, 98 5',
];

