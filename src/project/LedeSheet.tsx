// The opening sentence on a sheet of its own, with the optional link (Behance) and the draft badge.
import { Draft } from '../components/Draft.tsx';
import { MarkerLink } from '../components/MarkerLink.tsx';
import { Prose } from '../components/Prose.tsx';
import { labels, type Project } from '../content.ts';

export function LedeSheet({ project: p }: { project: Project }) {
  return (
    <div className="copy-sheet pj-lede rotate-[.6deg] p-[clamp(22px,3vw,36px)] font-ui text-[clamp(1.2rem,1.8vw,1.55rem)] leading-[1.3] md:mt-[clamp(0px,3vw,40px)] md:rotate-[1.2deg]">
      {p.draft && <Draft>{labels.draftProject}</Draft>}
      <Prose text={[p.lede]} />
      {p.link && (
        <p className="mt-4.5 text-base">
          <MarkerLink href={p.link.href} target="_blank" rel="noopener">
            {p.link.label} <span aria-hidden="true">↗</span>
          </MarkerLink>
        </p>
      )}
    </div>
  );
}
