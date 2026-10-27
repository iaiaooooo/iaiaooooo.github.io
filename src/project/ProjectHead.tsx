// The first lines of a project page: the facts, the cut-out title, and who did what.
import { CutTitle } from '../components/CutTitle.tsx';
import { labels, type Project } from '../content.ts';

export function ProjectHead({ project: p }: { project: Project }) {
  const facts = [p.kind, p.year, p.context].filter(Boolean).join(' · ');
  const part = [p.role && `${labels.myPart} ${p.role}`, p.with && `${labels.with} ${p.with}`].filter(Boolean).join(' · ');
  return (
    <header className="mt-[clamp(32px,6vh,72px)] mb-[clamp(24px,3vw,40px)]">
      <p className="eyebrow">{facts}</p>
      <CutTitle as="h1" tabIndex={-1} className="font-display text-[clamp(3rem,9vw,8rem)] leading-[.95]">
        {p.title}
      </CutTitle>
      {part && <p className="mt-4.5 max-w-[60ch] font-ui text-[clamp(1.05rem,1.4vw,1.25rem)] leading-[1.35]">{part}</p>}
    </header>
  );
}
