// Beside the cover: the opening text on a sheet, its checklists on a post-it under it.
// The optional link (Behance) and the draft badge go with the text.
import { Draft } from '../components/Draft.tsx';
import { MarkerLink } from '../components/MarkerLink.tsx';
import { PostIt } from '../components/PostIt.tsx';
import { labels, type Project } from '../content.ts';
import { Blocks } from './Notes.tsx';

export function Opening({ project: p }: { project: Project }) {
  const blocks = p.opening?.blocks ?? [];
  const text = blocks.filter((b) => b.t !== 'check');
  const checks = blocks.filter((b) => b.t === 'check');
  const link = p.link && (
    <p className="mt-4.5 text-base">
      <MarkerLink href={p.link.href} target="_blank" rel="noopener">
        {p.link.label} <span aria-hidden="true">↗</span>
      </MarkerLink>
    </p>
  );
  return (
    <div className="pj-notes relative md:mt-[clamp(0px,3vw,40px)]">
      <div className="copy-sheet pj-lede rotate-[.6deg] p-[clamp(22px,3vw,36px)] font-ui text-[clamp(1.1rem,1.45vw,1.3rem)] leading-[1.35] md:rotate-[1.2deg]">
        {p.draft && <Draft>{labels.draftProject}</Draft>}
        {text.length > 0 && <Blocks id={`${p.slug}-lede`} blocks={text} />}
        {link}
      </div>
      {checks.length > 0 && (
        <PostIt id={`${p.slug}-checks`} className="ticks">
          <Blocks id={`${p.slug}-checks`} blocks={checks} />
        </PostIt>
      )}
    </div>
  );
}
