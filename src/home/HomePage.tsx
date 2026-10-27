// The home page: the table, the work, about, the path. It stays mounted (hidden) on a project page.
import { projects } from '../content.ts';
import { WorkCard } from '../components/WorkCard.tsx';
import { HeroTable } from './HeroTable.tsx';

export function HomePage({ hidden }: { hidden: boolean }) {
  return (
    <main id="home" hidden={hidden}>
      <HeroTable />
      <section id="work" className="scroll-mt-6 px-(--gutter) pt-[clamp(72px,12vh,140px)] pb-10" aria-labelledby="work-title">
        <h2 id="work-title" className="mb-[clamp(32px,5vw,64px)] font-display text-[clamp(3rem,8vw,7rem)] leading-[.95]">
          Work
        </h2>
        <ul id="cards" className="columns-[3_300px] gap-x-[clamp(24px,4vw,56px)]">
          {projects.map((p) => (
            <WorkCard key={p.slug} project={p} />
          ))}
        </ul>
      </section>
    </main>
  );
}
