// The next project as its own card (the page transition grows from it), and the way back to all the work.
import { MarkerLink } from '../components/MarkerLink.tsx';
import { WorkCard } from '../components/WorkCard.tsx';
import { labels, type Project } from '../content.ts';
import { aria } from '../aria.ts';

export function NextOnTable({ next }: { next: Project }) {
  return (
    <nav
      className="next mt-[clamp(72px,10vw,128px)] grid grid-cols-[min(300px,78vw)] items-end justify-start gap-x-[clamp(24px,4vw,48px)] gap-y-4.5 md:grid-cols-[min(340px,72vw)_auto]"
      aria-label={aria.nextProject}
    >
      <h2 className="col-span-full font-ui text-[clamp(1.2rem,1.8vw,1.5rem)] leading-[1.2]">{labels.nextOnTable}</h2>
      <WorkCard project={next} as="div" />
      <MarkerLink className="mb-4.5 font-ui text-[17px] leading-none" href="/#work">
        {labels.allWork}
      </MarkerLink>
    </nav>
  );
}
