// The title sheet ("Hello! I'm Ilaria.") and the hint under it, with the paper marker that starts the draw mode. They drop
// onto the table with the deal, so they wait for it; the hand underlines the scroll invitation once the table is dealt.
import type { MouseEvent } from 'react';
import { aria } from '../aria.ts';
import { MarkerLink } from '../components/MarkerLink.tsx';
import { labels, site } from '../content.ts';
import { reduced } from '../lib/media.ts';

// A smooth ride down to the work (the nav links jump, this one invites).
function toWork(e: MouseEvent) {
  e.preventDefault();
  document.getElementById('work')?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
}

// The marker lies on the cloth: barrel in --on, cap in the pen in hand (--pen-cap, set by DrawMode).
function Marker({ up, onDraw }: { up: boolean; onDraw: () => void }) {
  return (
    <button type="button" className={up ? 'pen up' : 'pen'} aria-label={aria.draw} onClick={onDraw}>
      <svg viewBox="0 0 140 28" aria-hidden="true">
        <polygon points="0,9 4,5 40,4 40,24 4,23 0,19" fill="var(--on)" />
        <polygon points="40,4 128,4 132,8 132,20 128,24 40,24" fill="var(--on)" />
        <polygon points="96,2 136,3 140,7 140,21 136,25 96,26" fill="var(--pen-cap, var(--pen-1))" />
        <polygon points="104,0 128,0 128,3 104,3" fill="var(--pen-cap, var(--pen-1))" />
        <text x="66" y="18" textAnchor="middle" fontFamily="Grotezk Mittel, system-ui" fontSize="11" letterSpacing=".5" fill="var(--bg)">
          {labels.draw}
        </text>
      </svg>
    </button>
  );
}

type Props = { dealt: boolean; drawn: boolean; drawing: boolean; onDraw: () => void };

export function TitleSheet({ dealt, drawn, drawing, onDraw }: Props) {
  const { hero } = site;
  const waiting = dealt ? undefined : { opacity: 0 };
  return (
    <>
      <div
        className="title-sheet relative z-2 mt-2 w-full p-[clamp(24px,min(3.4vw,5svh),48px)] md:mt-[4vh] md:w-[min(600px,47vw)]"
        data-enter=""
        style={waiting}
      >
        <p className="eyebrow">{hero.eyebrow}</p>
        <h1 id="hello" tabIndex={-1} className="font-display text-[clamp(3.4rem,min(8.4vw,12svh),8rem)] leading-[.88] tracking-[-.01em]">
          {hero.title.map((line, i) => (
            <span key={i}>
              {i > 0 && ' '}
              {i > 0 && <br />}
              {line}
            </span>
          ))}
        </h1>
        <p className="mt-5.5 max-w-[30ch] text-[clamp(1.1rem,1.5vw,1.4rem)]">{hero.lede}</p>
        <div className="mt-7 flex flex-wrap items-center gap-5.5 font-ui text-[18px] leading-none">
          <a className="btn inline-block px-5.5 py-[15px]" href="/#work">
            {hero.button}
          </a>
          <MarkerLink href="/#hi">{hero.or}</MarkerLink>
        </div>
      </div>
      <div className="hint-wrap relative mt-5.5 w-fit" data-enter="" style={waiting}>
        <p className="hint relative z-1 max-w-[44ch] font-ui text-[16px] leading-[1.4]">
          {hero.hint}{' '}
          <MarkerLink className={drawn ? 'scroll-cue drawn' : 'scroll-cue'} href="/#work" onClick={toWork}>
            {hero.hintLink} <span aria-hidden="true">↓</span>
          </MarkerLink>
        </p>
        <Marker up={drawing} onDraw={onDraw} />
      </div>
    </>
  );
}
