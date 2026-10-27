// About: one sheet with her portrait, two paragraphs, the tickets and the link to the path.
import { CutTitle } from '../components/CutTitle.tsx';
import { Margins } from '../components/Margins.tsx';
import { Pic } from '../components/Pic.tsx';
import { Prose } from '../components/Prose.tsx';
import { site } from '../content.ts';
import { Tickets } from './Tickets.tsx';

export function AboutSection() {
  const { about } = site;
  return (
    <section id="about" className="relative scroll-mt-6 px-(--gutter) py-[clamp(60px,10vh,120px)]" aria-labelledby="about-title">
      <div className="about-sheet grid max-w-[1100px] items-center gap-[clamp(24px,4vw,64px)] p-[clamp(20px,3.4vw,48px)] md:grid-cols-[minmax(220px,380px)_1fr]">
        <figure className="portrait max-w-[320px] md:max-w-none">
          <Pic image={about.portrait} sizes="(max-width: 899px) 320px, 380px" />
        </figure>
        <div className="about-text">
          <CutTitle id="about-title" className="font-display text-[clamp(2.6rem,6vw,5rem)] leading-[.95]">
            {about.title}
          </CutTitle>
          <Prose text={about.text} />
          <Tickets tickets={about.tickets} />
          <p className="about-note">{about.note}</p>
        </div>
      </div>
      <Margins count={2} />
    </section>
  );
}
