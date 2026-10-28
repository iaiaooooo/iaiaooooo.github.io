// One thing she did: an offcut of paper taped to the table, with a pull tab underneath that slides a strip out.
import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { Draft } from '../components/Draft.tsx';
import { MarkerLink } from '../components/MarkerLink.tsx';
import { Prose } from '../components/Prose.tsx';
import { aria } from '../aria.ts';
import { labels, type Experience } from '../content.ts';
import { drag, rubber } from '../lib/drag.ts';
import { narrow } from '../lib/media.ts';
import { rng, tilt } from '../lib/rng.ts';
import { seed } from '../lib/session.ts';
import { TILES } from '../lib/shapes.ts';
import { PEEK } from '../lib/stopmotion.ts';

const MARKS = { work: 'step', study: 'concentric' } as const;

// Random per visit: the tilt, where the scissors went, the tape, how the tile is turned.
function dress(i: number, kind: Experience['kind']) {
  const r = rng(seed(), 'offcut-' + i);
  const s = narrow() ? 0.5 : 1;
  const j = () => r.range(0, 6).toFixed(1) + 'px';
  return {
    tilt: (r.f() < 0.2 ? 0 : tilt(r, (kind === 'work' ? 0.8 : 1.6) * s, 0.3 * s)).toFixed(2) + 'deg',
    shift: Math.round(r.range(0, narrow() ? 10 : 36)) + 'px',
    cut: `polygon(${j()} ${j()}, calc(100% - ${j()}) 0, 100% calc(100% - ${j()}), 0 100%)`,
    tapes: [0, 1].map(() => ({ '--ta': (-40 + r.range(-8, 8)).toFixed(1) + 'deg', '--tl': Math.round(r.range(72, 96)) + 'px' })),
    turn: TILES[MARKS[kind]].sym ? 0 : r.int(4) * 90,
  };
}

type Props = { entry: Experience; i: number; open: boolean; onPull: (open: boolean) => void };

export function Offcut({ entry: e, i, open, onPull }: Props) {
  const li = useRef<HTMLLIElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const tab = useRef<HTMLButtonElement>(null);
  const live = useRef({ open, onPull });
  const body = useId();
  const d = dress(i, e.kind);

  useLayoutEffect(() => {
    live.current = { open, onPull };
  });

  // The offcuts below step down by the strip's height (minus the tongue that already shows): --room, kept right if the text reflows.
  useLayoutEffect(() => {
    if (!open || !strip.current) return;
    const el = li.current!;
    const s = strip.current;
    const room = () => el.style.setProperty('--room', s.offsetHeight - PEEK + 'px');
    room();
    const ro = new ResizeObserver(room);
    ro.observe(s);
    return () => {
      ro.disconnect();
      el.style.setProperty('--room', '0px');
    };
  }, [open]);

  // Tap or Enter toggles (the click); pulling the tab past 40% of the strip leaves it out, otherwise it slides back.
  useEffect(() => {
    if (!tab.current) return;
    const el = li.current!;
    const s = strip.current!;
    let base = 0;
    let max = 0;
    let y = 0;
    return drag(tab.current, {
      start() {
        max = s.offsetHeight;
        base = y = live.current.open ? max : PEEK;
        s.style.transition = 'none';
        el.dataset.pulling = '';
      },
      move: (_, _mx, my) => (s.style.transform = `translateY(${(y = rubber(base + my, PEEK, max))}px)`),
      end() {
        s.style.transition = '';
        s.style.transform = '';
        delete el.dataset.pulling;
        live.current.onPull(y > max * 0.4);
      },
    });
  }, []);

  const mark = e.now ? 'offcut-mark now' : 'offcut-mark';
  return (
    <li ref={li} className={open ? 'offcut open' : 'offcut'} data-kind={e.kind} style={{ '--tilt': d.tilt, '--shift': d.shift }}>
      <div className="paper" style={{ '--cut': d.cut }}>
        <p className="meta">
          <span className="kicker">{e.kind === 'work' ? labels.kindWork : labels.kindStudy}</span>
          <span className="when">{e.when}</span>
        </p>
        <span className={mark} aria-hidden="true">
          <svg viewBox="0 0 100 100" style={{ transform: `rotate(${d.turn}deg)` }} dangerouslySetInnerHTML={{ __html: TILES[MARKS[e.kind]].svg('var(--a1)', 'transparent') }} />
        </span>
        <h3>{e.title}</h3>
        <p className="where">{e.href ? <MarkerLink href={e.href}>{e.where}</MarkerLink> : e.where}</p>
      </div>
      {e.more && (
        <div ref={strip} className="pull">
          <button ref={tab} type="button" className="pull-tab" aria-expanded={open} aria-controls={body} aria-label={aria.moreAbout(e.title)} onClick={() => onPull(!open)}>
            <i aria-hidden="true">↓</i>
          </button>
          {/* Closed, the strip waits behind the paper: inert keeps it out of the reading and tab order, but its edge still peeks out on a tug. */}
          <div id={body} className="pull-body" inert={!open}>
            <Prose text={[e.more]} />
            {e.see && (
              <>
                {' '}
                <MarkerLink href={e.see.href}>
                  {e.see.label} <span aria-hidden="true">→</span>
                </MarkerLink>
              </>
            )}
            {e.draft && <Draft />}
          </div>
        </div>
      )}
      {d.tapes.map((t, k) => (
        <span key={k} className={`tape t${k + 1}`} style={t} aria-hidden="true" />
      ))}
    </li>
  );
}
