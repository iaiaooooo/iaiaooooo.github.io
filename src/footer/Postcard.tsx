// The postcard on the table: a cut-out or a tile on the picture side (press it to change it), the ways to reach her on the back.
import { useEffect, useRef, useState } from 'react';
import { Draft } from '../components/Draft.tsx';
import { MarkerLink } from '../components/MarkerLink.tsx';
import { aria } from '../aria.ts';
import { site } from '../content.ts';
import { useDealOnSight } from '../hooks/useDealOnSight.ts';
import { shapePiece } from '../lib/deal.ts';
import { narrow, reduced } from '../lib/media.ts';
import { fresh, rng, tilt } from '../lib/rng.ts';
import { seed } from '../lib/session.ts';
import { FAMILIES, TILES, type Family, type TileName } from '../lib/shapes.ts';
import { EASE_PAPER } from '../lib/spring.ts';
import { CopyEmail } from './CopyEmail.tsx';

type Paint = (a: string, b: string) => string;
type Face = { kind: 'cut'; family: Family; name: string; angle: number } | { kind: 'tile'; name: TileName; q: number; swapped: boolean };

// A new one every visit: the picture side, the stamp (another tile) and the tilt.
function deal() {
  const r = rng(seed(), 'postcard');
  const p = shapePiece(r, r.int(3), 0, narrow(), 0);
  const face: Face = p.kind === 'tile' ? { kind: 'tile', name: p.name, q: p.q, swapped: false } : { kind: 'cut', family: p.family, name: p.name, angle: p.tilt };
  const stamp = r.pick((Object.keys(TILES) as TileName[]).filter((n) => n !== p.name));
  return { face, stamp, tilt: tilt(r, narrow() ? 1.2 : 2, 0.6).toFixed(2) + 'deg' };
}

function paint(f: Face) {
  const [a, b] = f.kind === 'tile' && f.swapped ? ['var(--paper)', 'var(--bg)'] : ['var(--bg)', 'var(--paper)'];
  if (f.kind === 'tile') return { inner: TILES[f.name].svg(a, b), deg: f.q * 90 };
  return { inner: (FAMILIES[f.family] as Record<string, Paint>)[f.name]('var(--paper)', 'var(--bg)'), deg: f.angle };
}

export function Postcard() {
  const [{ face: first, stamp, tilt: lean }] = useState(deal);
  const [face, setFace] = useState(first);
  const art = useRef<HTMLSpanElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  useDealOnSight(wrap); // dealt onto the table the first time it is seen, like the cards
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const swap = () =>
    setFace((f) => {
      if (f.kind === 'tile') return { ...f, swapped: !f.swapped };
      const names = Object.keys(FAMILIES[f.family]).filter((n) => n !== f.name);
      return { ...f, name: fresh('postcard-tap').pick(names) };
    });

  // An asymmetric tile turns a quarter; a cut-out gets a new shape, a symmetric tile swaps its colours, after a small squash.
  function change() {
    if (face.kind === 'tile' && !TILES[face.name].sym) return setFace({ ...face, q: face.q + 1 });
    if (reduced()) return swap();
    art.current?.animate([{ transform: 'scale(1)' }, { transform: 'scale(.85)' }, { transform: 'scale(1)' }], { duration: 320, easing: EASE_PAPER });
    timer.current = window.setTimeout(swap, 160);
  }

  const { inner, deg } = paint(face);
  const { email, note, draft } = site.contact;
  return (
    <div ref={wrap}>
      <div className="postcard" style={{ '--pc-tilt': lean }}>
        <div className="pc-pic">
          <button type="button" className="pc-field" aria-label={aria.postcardArt} onClick={change}>
            <span ref={art} className="pc-art block">
              <svg viewBox="0 0 100 100" aria-hidden="true" style={{ transform: `rotate(${deg}deg)` }} dangerouslySetInnerHTML={{ __html: inner }} />
            </span>
          </button>
        </div>
        <div className="pc-back">
          <span className="pc-stamp" aria-hidden="true">
            <svg viewBox="0 0 100 100" dangerouslySetInnerHTML={{ __html: TILES[stamp].svg('var(--a1)', 'var(--paper)') }} />
          </span>
          <p className="pc-note">
            {note}
            {draft && <Draft />}
          </p>
          <ul className="pc-lines">
            <li>
              <MarkerLink className="pc-email" href={`mailto:${email}`}>
                {email}
              </MarkerLink>
              <CopyEmail email={email} />
            </li>
            {site.socials.map((s) => (
              <li key={s.id}>
                <MarkerLink href={s.url} target="_blank" rel="noopener">
                  {s.label} <span aria-hidden="true">↗</span>
                </MarkerLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
