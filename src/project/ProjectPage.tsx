// A project page: facts, title, cover and lede, the text, the finished work, her work table, and the next card.
import '../styles/project.css';
import { MarkerLink } from '../components/MarkerLink.tsx';
import { Margins } from '../components/Margins.tsx';
import { Prose } from '../components/Prose.tsx';
import { labels, projects, type Project } from '../content.ts';
import { LedeSheet } from './LedeSheet.tsx';
import { NextOnTable } from './NextOnTable.tsx';
import { Plates } from './Plates.tsx';
import { ProjectCover } from './ProjectCover.tsx';
import { ProjectHead } from './ProjectHead.tsx';
import { WorkTable } from './WorkTable.tsx';

export function ProjectPage({ project: p, handoff }: { project: Project; handoff?: string }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const table = p.process.length >= 4; // fewer sheets make a lonely grid: they join the plates
  return (
    <main id="project" className="relative px-(--gutter) pt-6 pb-10">
      <article className={p.boards ? 'boards' : undefined}>
        <MarkerLink href="/#work" data-back>
          <span aria-hidden="true">←</span> {labels.back}
        </MarkerLink>
        <ProjectHead project={p} />
        <div className="grid max-w-[1180px] items-start gap-[clamp(24px,4vw,56px)] md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <ProjectCover project={p} handoff={handoff} />
          <LedeSheet project={p} />
        </div>
        {p.text.length > 0 && (
          <div className="copy-sheet project-text mt-[clamp(40px,6vw,72px)] max-w-[760px] -rotate-[1.2deg] p-[clamp(22px,3vw,40px)] text-[clamp(1.05rem,1.35vw,1.3rem)]">
            <Prose text={p.text} />
          </div>
        )}
        <Plates images={table ? p.finished : [...p.finished, ...p.process]} />
        {table && <WorkTable project={p} />}
        <NextOnTable next={next} />
      </article>
      <Margins count={3} />
    </main>
  );
}
