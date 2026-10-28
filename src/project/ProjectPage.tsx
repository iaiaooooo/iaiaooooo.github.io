// A project page: facts, title, cover with its credits and the text beside it, the post-its along the plates, her work table, the next card.
import '../styles/project.css';
import '../styles/postit.css';
import { MarkerLink } from '../components/MarkerLink.tsx';
import { Margins } from '../components/Margins.tsx';
import { labels, projects, type Project } from '../content.ts';
import { Credits } from './Credits.tsx';
import { NextOnTable } from './NextOnTable.tsx';
import { Blocks, NoteTour } from './Notes.tsx';
import { Opening } from './Opening.tsx';
import { Plates } from './Plates.tsx';
import { ProjectCover } from './ProjectCover.tsx';
import { ProjectHead } from './ProjectHead.tsx';
import { WorkTable } from './WorkTable.tsx';

export function ProjectPage({ project: p, handoff }: { project: Project; handoff?: string }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const table = p.process.length >= 4; // fewer sheets make a lonely grid: they join the plates
  // Titled notes are post-its: the first beside the cover, the others beside the finished images, in order.
  // Without titles, the first paragraph goes beside the cover, its checklists on a post-it, the rest on the sheet below.
  const titled = p.notes.some((n) => n.title);
  const blocks = titled ? [] : (p.notes[0]?.blocks ?? []);
  const lede = blocks.find((b) => b.t === 'p');
  const rest = blocks.filter((b) => b !== lede && b.t !== 'check');
  const tour = titled ? p.notes.slice(1) : [];
  const loose = p.finished.slice(tour.length);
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
          <Opening project={p} first={titled ? p.notes[0] : undefined} lede={lede} checks={blocks.filter((b) => b.t === 'check')} />
        </div>
        {rest.length > 0 && (
          <div className="copy-sheet project-text mt-[clamp(40px,6vw,72px)] max-w-[760px] -rotate-[1.2deg] p-[clamp(22px,3vw,40px)] text-[clamp(1.05rem,1.35vw,1.3rem)]">
            <Blocks id={`${p.slug}-text`} blocks={rest} />
          </div>
        )}
        <NoteTour slug={p.slug} notes={tour} images={p.finished.slice(0, tour.length)} />
        <Plates images={table ? loose : [...loose, ...p.process]} />
        {table && <WorkTable project={p} />}
        <NextOnTable next={next} />
      </article>
      <Margins count={3} />
    </main>
  );
}
