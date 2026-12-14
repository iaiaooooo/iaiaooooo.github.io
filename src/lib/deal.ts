// The table on the home page, dealt from a seed: predefined slots, shuffled, never on the title or the hint. Pure, tested.
import type { ImageRef, TableArt } from '../content.ts';
import { clamp, rng, shuffle, tilt, type Rng } from './rng.ts';
import { COLORS, FAMILIES, TILES, type Family, type TileName } from './shapes.ts';

export type Rect = { l: number; t: number; r: number; b: number };
type Box = { id: string; x: number; y: number; w: number; h: number; tilt: number };
export type ShapeFace =
  | { kind: 'cut'; family: Family; name: string; c1: string; c2: string }
  | { kind: 'tile'; name: TileName; q: number; c1: string; c2: string };
export type ShapePlan = Box & ShapeFace & { boil: number }; // boil: a negative delay, so pieces do not shake in step
export type PiecePlan = ShapePlan | (Box & { kind: 'swatch' }) | (Box & { kind: 'print'; slug: string; image: ImageRef });

// Slots in % of the table (narrow: y in % of the band under the hint, as the title runs across); a 3rd value = try first.
type Slot = readonly [number, number, number?];
const SLOTS = {
  wide: {
    art: [[69, 27], [88, 50], [64, 70], [85, 18], [20, 78, 1], [52, 82]],
    shapes: [[56, 10], [95, 9], [54, 47], [95, 88], [76, 91], [46, 66], [36, 90], [40, 92]],
    swatch: [[58, 24], [60, 54], [44, 88], [94, 70]],
  },
  narrow: {
    art: [[28, 22], [72, 38], [48, 70]],
    shapes: [[86, 8], [12, 60], [86, 80], [60, 12], [14, 90]],
    swatch: [[86, 12], [62, 16], [14, 68]],
  },
} satisfies Record<string, Record<string, Slot[]>>;

export const hits = (x: number, y: number, w: number, h: number) => (b: Rect) => x < b.r && x + w > b.l && y < b.b && y + h > b.t;

// One piece of the shape family: the i-th is a cut-out, a tile or a soft form, in turn. a2 is often the paper itself, so the
// n-th piece already down alternates a1 and a2 from a1 (never an all-white table), and a tile always draws in a1 (never blank).
export function shapePiece(r: Rng, i: number, size: number, narrow: boolean, n: number) {
  const role = (['cut', 'tile', 'soft'] as const)[i % 3];
  const [c1, c2] = role === 'tile' || n % 2 === 0 ? COLORS : [COLORS[1], COLORS[0]];
  const base = { w: size, h: size, c1, c2, boil: -r.int(760) };
  if (role === 'tile') return { ...base, kind: 'tile' as const, name: r.pick(Object.keys(TILES) as TileName[]), q: r.int(4), tilt: 0 };
  const family: Family = role === 'cut' ? 'cut' : 'soft';
  const name = r.pick(Object.keys(FAMILIES[family]));
  return { ...base, kind: 'cut' as const, family, name, tilt: r.f() < 0.15 ? 0 : tilt(r, narrow ? 6 : 10) };
}

type DealInput = { W: number; H: number; narrow: boolean; blocked: Rect[]; seed: number; art: TableArt[] };

export function deal({ W, H, narrow, blocked, seed, art }: DealInput): PiecePlan[] {
  const layout = narrow ? SLOTS.narrow : SLOTS.wide;
  const r = rng(seed, 'table');
  const tall = H > 900; // the table is always a full screen: a tall one gets more pieces
  const artCount = narrow ? 2 : tall ? 4 : 3;
  const shapeCount = narrow ? 3 : tall ? 6 : 5;
  // what she marked "always" goes on the table first at every visit, the rest is dealt at random
  const prints = [...art.filter((a) => a.always), ...shuffle(r, art.filter((a) => !a.always))].slice(0, artCount);
  const artSlots: Slot[] = shuffle(r, layout.art).sort((a, b) => (b[2] ?? 0) - (a[2] ?? 0));
  const shapeSlots: Slot[] = shuffle(r, layout.shapes);
  const blocks = [...blocked];
  const top = narrow ? Math.max(0, ...blocked.map((b) => b.b)) : 0;
  const out: PiecePlan[] = [];

  // Take the first slot that keeps the piece off the title and the hint, at any screen height.
  const place = <P extends Omit<PiecePlan, 'x' | 'y'>>(p: P, slots: Slot[]) => {
    for (let k = 0; k < slots.length; k++) {
      const jr = rng(seed, 'jitter' + slots[k].join());
      const x = clamp((slots[k][0] / 100) * W - p.w / 2 + jr.range(-16, 16), 0, W - p.w);
      const y = clamp(top + (slots[k][1] / 100) * (H - top) - p.h / 2 + jr.range(-16, 16), top, H - p.h);
      if (blocks.some(hits(x, y, p.w, p.h))) continue;
      slots.splice(k, 1);
      const placed = { ...p, x, y } as PiecePlan;
      out.push(placed);
      return placed;
    }
  };

  // The colour swatch goes down first and keeps its spot clear, so it never hides under a print.
  const sw = place({ id: 'swatch', kind: 'swatch', w: narrow ? 70 : 92, h: narrow ? 96 : 126, tilt: tilt(r, 6) }, [...layout.swatch]);
  if (sw) blocks.push({ l: sw.x - 12, t: sw.y - 12, r: sw.x + sw.w + 12, b: sw.y + sw.h + 12 });
  prints.forEach(({ slug, image }, i) => {
    const size = (narrow ? 150 : 230) * r.range(0.9, 1.1);
    place({ id: 'print-' + i, kind: 'print', slug, image, w: size, h: size * (image.h / image.w) + 16, tilt: tilt(r, narrow ? 6 : 7) }, artSlots);
  });
  let n = 0;
  for (let i = 0; i < shapeCount; i++) if (place({ id: 'shape-' + i, ...shapePiece(r, i, (narrow ? 72 : 104) * r.range(0.9, 1.1), narrow, n) }, shapeSlots)) n++;
  return out;
}
