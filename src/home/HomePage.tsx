// The home page, reduced to what phase 0 needs: the title sheet and the work grid. It stays mounted (hidden) on a project page.
import { projects } from '../content.ts';
import { WorkCard } from '../components/WorkCard.tsx';

export function HomePage({ hidden }: { hidden: boolean }) {
  return (
    <main id="home" hidden={hidden}>
      <section id="top" className="relative min-h-[max(660px,calc(100svh-76px))] px-(--gutter) pt-[3vh]" aria-labelledby="hello">
        <div className="title-sheet relative z-2 mt-2 w-full p-[clamp(24px,3.4vw,48px)] md:mt-[4vh] md:w-[min(600px,47vw)]">
          <p className="eyebrow">Illustrator & graphic designer</p>
          <h1 id="hello" tabIndex={-1} className="font-display text-[clamp(3.4rem,8.4vw,8rem)] leading-[.88] tracking-[-.01em]">
            Hello!
            <br />
            I'm Ilaria.
          </h1>
          <p className="mt-5.5 max-w-[30ch] text-[clamp(1.1rem,1.5vw,1.4rem)]">
            I start with scissors, markers and paper, and finish on screen.
          </p>
          <a className="btn mt-7 inline-block px-5.5 py-4 font-ui no-underline" href="/#work">
            See the work
          </a>
        </div>
      </section>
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
