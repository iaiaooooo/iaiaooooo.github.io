// The title sheet ("Hello! I'm Ilaria.") and the hint under it. Both drop onto the table with the deal, so they wait
// for it; the hand underlines the scroll invitation once the table is dealt.
import type { MouseEvent } from 'react';
import { MarkerLink } from '../components/MarkerLink.tsx';
import { site } from '../content.ts';
import { reduced } from '../lib/media.ts';

// A smooth ride down to the work (the nav links jump, this one invites).
function toWork(e: MouseEvent) {
  e.preventDefault();
  document.getElementById('work')?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
}

export function TitleSheet({ dealt, drawn }: { dealt: boolean; drawn: boolean }) {
  const { hero } = site;
  const waiting = dealt ? undefined : { opacity: 0 };
  return (
    <>
      <div
        className="title-sheet relative z-2 mt-2 w-full p-[clamp(24px,3.4vw,48px)] md:mt-[4vh] md:w-[min(600px,47vw)]"
        data-enter=""
        style={waiting}
      >
        <p className="eyebrow">{hero.eyebrow}</p>
        <h1 id="hello" tabIndex={-1} className="font-display text-[clamp(3.4rem,8.4vw,8rem)] leading-[.88] tracking-[-.01em]">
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
      <p className="hint relative z-1 mt-5.5 max-w-[44ch] font-ui text-[16px] leading-[1.4]" data-enter="" style={waiting}>
        {hero.hint}{' '}
        <MarkerLink className={drawn ? 'scroll-cue drawn' : 'scroll-cue'} href="/#work" onClick={toWork}>
          {hero.hintLink} <span aria-hidden="true">↓</span>
        </MarkerLink>
      </p>
    </>
  );
}
