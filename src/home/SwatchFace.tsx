// The colour swatch on the table: a paper chip card, like the "Limoni" tag in her Menù. Tap it to change the tablecloth.
import { aria } from '../aria.ts';
import { Piece } from '../components/Piece.tsx';
import { labels, palettes } from '../content.ts';
import { useSession } from '../hooks/useSession.ts';
import type { PiecePlan } from '../lib/deal.ts';
import { choosePalette } from '../lib/session.ts';

const ground = (name: string) => palettes.find((p) => p.name === name)?.bg;

export function SwatchFace({ plan }: { plan: PiecePlan }) {
  const { palette, pool } = useSession();
  const next = () => choosePalette(pool[(pool.indexOf(palette) + 1) % pool.length]);
  return (
    <Piece plan={plan} label={aria.swatch} onTap={next}>
      <div className="swatch">
        <span className="sw-now" />
        <span className="sw-chips">
          {pool.map((n) => (
            <i key={n} className={n === palette ? 'on' : undefined} style={{ background: ground(n) }} />
          ))}
        </span>
        <b>{labels.swatch}</b>
      </div>
    </Piece>
  );
}
