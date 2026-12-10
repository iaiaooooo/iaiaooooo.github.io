// The first lines of a project page: the facts and the cut-out title. Who did what is on the label under the cover.
import { CutTitle } from '../components/CutTitle.tsx';
import type { Project } from '../content.ts';

export function ProjectHead({ project: p }: { project: Project }) {
  const facts = [p.kind, p.year, p.context].filter(Boolean).join(' · ');
  return (
    <header className="mt-[clamp(32px,6vh,72px)] mb-[clamp(24px,3vw,40px)]">
      <p className="eyebrow">{facts}</p>
      <CutTitle as="h1" tabIndex={-1} className="font-display text-[clamp(3rem,9vw,8rem)] leading-[.95]">
        {p.title}
      </CutTitle>
    </header>
  );
}
