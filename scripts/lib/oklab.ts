// Colour maths for the palette checks: sRGB hex, OKLab (like CSS color-mix in oklab) and WCAG contrast.
export type Lab = { L: number; a: number; b: number };

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLinear = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function rgb(hex: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

const hex = (c: number[]) => '#' + c.map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();

export function toLab(color: string): Lab {
  const [r, g, b] = rgb(color)!.map((v) => toLinear(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

// Out-of-gamut results are clipped, as browsers do for color-mix.
export function fromLab({ L, a, b }: Lab): string {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return hex(lin.map((v) => fromLinear(clamp(v))));
}

// color-mix(in oklab, a pct%, b)
export function mix(a: string, pct: number, b: string): string {
  const x = toLab(a);
  const y = toLab(b);
  const t = pct / 100;
  return fromLab({ L: x.L * t + y.L * (1 - t), a: x.a * t + y.a * (1 - t), b: x.b * t + y.b * (1 - t) });
}

export function chroma(color: string) {
  const { a, b } = toLab(color);
  return Math.hypot(a, b);
}

// WCAG relative luminance Y.
export function luminance(color: string): number {
  const [r, g, b] = rgb(color)!.map((v) => toLinear(v / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// The nearest colour to `fg` (same hue and chroma, lighter or darker) that reaches `min` on `bg`, if there is one.
export function nudge(fg: string, bg: string, min: number): string | undefined {
  const lab = toLab(fg);
  const dir = luminance(fg) >= luminance(bg) ? 1 : -1;
  for (let i = 1; i <= 100; i++) {
    const L = lab.L + dir * i * 0.01;
    if (L < 0 || L > 1) return;
    const next = fromLab({ ...lab, L });
    if (contrast(next, bg) >= min) return next;
  }
}
