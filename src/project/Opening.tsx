// Beside the cover: the opening text on a sheet with its checklist on a post-it, or the first titled post-it.
// The optional link (Behance) and the draft badge go with the text.
import { Draft } from '../components/Draft.tsx';
import { MarkerLink } from '../components/MarkerLink.tsx';
import { PostIt } from '../components/PostIt.tsx';
import { labels, type Block, type Note, type Project } from '../content.ts';
import { Blocks, NotePostIt } from './Notes.tsx';

type Props = { project: Project; first?: Note; text: Block[]; checks: Block[] };

export function Opening({ project: p, first, text, checks }: Props) {
  const link = p.link && (
    <p className="mt-4.5 text-base">
      <MarkerLink href={p.link.href} target="_blank" rel="noopener">
        {p.link.label} <span aria-hidden="true">↗</span>
      </MarkerLink>
    </p>
  );
  return (
    <div className="pj-notes relative md:mt-[clamp(0px,3vw,40px)]">
      {first ? (
        <NotePostIt id={`${p.slug}-0`} note={first}>
          {p.draft && <Draft>{labels.draftProject}</Draft>}
          {link}
        </NotePostIt>
      ) : (
        <div className="copy-sheet pj-lede rotate-[.6deg] p-[clamp(22px,3vw,36px)] font-ui text-[clamp(1.1rem,1.45vw,1.3rem)] leading-[1.35] md:rotate-[1.2deg]">
          {p.draft && <Draft>{labels.draftProject}</Draft>}
          {text.length > 0 && <Blocks id={`${p.slug}-lede`} blocks={text} />}
          {link}
        </div>
      )}
      {checks.length > 0 && (
        <PostIt id={`${p.slug}-checks`} className="ticks">
          <Blocks id={`${p.slug}-checks`} blocks={checks} />
        </PostIt>
      )}
    </div>
  );
}
