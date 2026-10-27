// A title cut out letter by letter, every letter a piece of paper glued by hand. Still until you hover or tap it.
// Screen readers get the plain text; "\n" is a line break.
import { useLayoutEffect, useRef } from 'react';
import { fresh, rng, tilt, type Rng } from '../lib/rng.ts';
import { seed } from '../lib/session.ts';

type Props = { as?: 'h1' | 'h2'; id?: string; tabIndex?: number; className?: string; children: string };

function jitter(h: HTMLElement, r: Rng) {
  h.querySelectorAll<HTMLElement>('.lt').forEach((s) => {
    s.style.setProperty('--r', tilt(r, 7, 1).toFixed(1) + 'deg');
    s.style.setProperty('--y', r.range(-0.045, 0.045).toFixed(3) + 'em');
  });
}

export function CutTitle({ as: Tag = 'h2', id, tabIndex, className, children: text }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  const flat = text.replace(/\s+/g, ' ').trim();
  const chips = rng(0, 'title-' + flat); // chips change letter widths: seeded by the text only, the same on every visit

  useLayoutEffect(() => jitter(ref.current!, rng(seed(), 'title-' + flat)), [flat]);

  const lines = text.split('\n').map((line, l) => (
    <span key={l}>
      {l > 0 && <br />}
      {line.split(/(\s+)/).map((w, i) =>
        !w ? null : /^\s+$/.test(w) ? (
          ' '
        ) : (
          <span key={i} className="cutword">
            {[...w].map((ch, k) => (
              <span key={k} className={chips.f() < 0.14 && /\w/.test(ch) ? 'lt chip' : 'lt'}>
                {ch}
              </span>
            ))}
          </span>
        )
      )}
    </span>
  ));

  return (
    <Tag
      ref={ref}
      id={id}
      tabIndex={tabIndex}
      className={className ? `cut ${className}` : 'cut'}
      onPointerEnter={(e) => e.pointerType === 'mouse' && jitter(ref.current!, fresh('jitter'))}
      onClick={() => jitter(ref.current!, fresh('jitter'))}
    >
      <span className="sr-only">{flat}</span>
      <span aria-hidden="true">{lines}</span>
    </Tag>
  );
}
