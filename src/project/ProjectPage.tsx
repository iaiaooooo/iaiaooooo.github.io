// A project page: facts, title, cover with its credits and the text beside it, then her blocks (plates, groups, sections), the next card.
import '../styles/project.css';
import '../styles/postit.css';
import { MarkerLink } from '../components/MarkerLink.tsx';
import { Margins } from '../components/Margins.tsx';
import { labels, projects, type Project } from '../content.ts';
import { Credits } from './Credits.tsx';
import { Flow } from './Flow.tsx';
import { NextOnTable } from './NextOnTable.tsx';
import { Opening } from './Opening.tsx';
import { ProjectCover } from './ProjectCover.tsx';
import { ProjectHead } from './ProjectHead.tsx';

export function ProjectPage({ project: p, handoff }: { project: Project; handoff?: string }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  // The paper sheet beside the cover holds the text, its checklists go on a post-it under it.
  const sheet = p.opening?.sheet ? p.opening.blocks : [];
  return (
    <main id="project" className="relative px-(--gutter) pt-6 pb-10">
      <article className={p.boards ? 'boards' : undefined}>
        <MarkerLink href="/#work" data-back>
          <span aria-hidden="true">←</span> {labels.back}
        </MarkerLink>
        <ProjectHead project={p} />
        <div className="grid max-w-[1180px] items-start gap-[clamp(24px,4vw,56px)] md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="min-w-0">
            <ProjectCover project={p} handoff={handoff} />
            <Credits credits={p.credits} />
          </div>
          <Opening project={p} first={p.opening?.sheet ? undefined : p.opening} text={sheet.filter((b) => b.t !== 'check')} checks={sheet.filter((b) => b.t === 'check')} />
        </div>
        <Flow project={p} />
        <NextOnTable next={next} />
      </article>
      <Margins count={3} />
    </main>
  );
}
