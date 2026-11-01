// A project page: facts, title, cover with its credits and the text beside it, then her blocks (plates, groups, sections), the next card.
import '../styles/project.css';
import '../styles/postit.css';
import { MarkerLink } from '../components/MarkerLink.tsx';
import { Margins } from '../components/Margins.tsx';
import { labels, projects, type Project } from '../content.ts';
import { Credits } from './Credits.tsx';
import { Flow } from './Flow.tsx';
import { NextOnTable } from './NextOnTable.tsx';
import { Blocks } from './Notes.tsx';
import { Opening } from './Opening.tsx';
import { ProjectCover } from './ProjectCover.tsx';
import { ProjectHead } from './ProjectHead.tsx';

export function ProjectPage({ project: p, handoff }: { project: Project; handoff?: string }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  // The paper sheet beside the cover shows the first paragraph, its checklists go on a post-it, the rest on a sheet below.
  const sheet = p.opening?.sheet ? p.opening.blocks : [];
  const lede = sheet.find((b) => b.t === 'p');
  const rest = sheet.filter((b) => b !== lede && b.t !== 'check');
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
          <Opening project={p} first={p.opening?.sheet ? undefined : p.opening} lede={lede} checks={sheet.filter((b) => b.t === 'check')} />
        </div>
        {rest.length > 0 && (
          <div className="copy-sheet project-text mt-[clamp(40px,6vw,72px)] max-w-[760px] -rotate-[1.2deg] p-[clamp(22px,3vw,40px)] text-[clamp(1.05rem,1.35vw,1.3rem)]">
            <Blocks id={`${p.slug}-text`} blocks={rest} />
          </div>
        )}
        <Flow project={p} />
        <NextOnTable next={next} />
      </article>
      <Margins count={3} />
    </main>
  );
}
