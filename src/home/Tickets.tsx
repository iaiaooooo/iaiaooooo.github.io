// Her tickets: cello & piano, bridge, the sea. Each throws a small paper effect from the ticket (no sound, on purpose);
// a ticket waits for its own effect to end before it plays again.
import { useRef, type MouseEvent } from 'react';
import { Shape } from '../components/Shape.tsx';
import type { Ticket } from '../content.ts';
import { TICKET_FX } from '../lib/fx.ts';
import { CUTS, TILES, type CutName, type TileName } from '../lib/shapes.ts';

// A tile is drawn as lines on the ticket colour, a cut-out filled.
const glyph = (name: string) =>
  name in TILES ? TILES[name as TileName].svg('var(--on)', 'transparent') : CUTS[name as CutName]('var(--on)', 'var(--bg)');

export function Tickets({ tickets }: { tickets: Ticket[] }) {
  const busy = useRef(new Set<string>()).current;
  const play = (t: Ticket, e: MouseEvent<HTMLButtonElement>) => {
    if (busy.has(t.fx)) return;
    busy.add(t.fx);
    const r = e.currentTarget.getBoundingClientRect();
    const anims = TICKET_FX[t.fx](r.left + r.width / 2, r.top, r.bottom);
    Promise.allSettled(anims.map((a) => a.finished)).then(() => busy.delete(t.fx));
  };
  return (
    <ul className="tickets mt-6.5 flex flex-wrap gap-3">
      {tickets.map((t) => (
        <li key={t.fx}>
          <button type="button" onClick={(e) => play(t, e)}>
            <Shape inner={glyph(t.tile)} />
            {t.label}
          </button>
        </li>
      ))}
    </ul>
  );
}
