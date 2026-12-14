// Margins: try random spots in a section, keep the ones that touch no text, no artwork and no other piece. Pure, tested.
import { hits, shapePiece, type Rect, type ShapePlan } from './deal.ts';
import { rng } from './rng.ts';

type ScatterInput = { W: number; H: number; blockers: Rect[]; count: number; seed: number; key: string; narrow: boolean };

export function scatter({ W, H, blockers, count, seed, key, narrow }: ScatterInput): ShapePlan[] {
  const r = rng(seed, 'margins-' + key);
  const blocks = [...blockers];
  const made: ShapePlan[] = [];
  for (let tries = 0; tries < 80 && made.length < count; tries++) {
    const size = (narrow ? 52 : 72) * r.range(0.85, 1.15);
    const x = r.range(8, W - size - 8);
    const y = r.range(8, H - size - 8);
    if (blocks.some(hits(x, y, size, size))) continue;
    blocks.push({ l: x - 20, t: y - 20, r: x + size + 20, b: y + size + 20 });
    made.push({ id: `${key}-${made.length}`, x, y, ...shapePiece(r, made.length + tries, size, narrow, made.length) });
  }
  return made;
}
