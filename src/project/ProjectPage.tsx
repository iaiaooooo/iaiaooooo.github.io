// A project page, reduced to what phase 0 needs: facts, title, cover, text, the finished work and the next card.
import { projects, type Project } from '../content.ts';
import { WorkCard } from '../components/WorkCard.tsx';
import { PLATE_SIZES, imgUrl, srcset } from '../lib/media.ts';
import { ProjectCover } from './ProjectCover.tsx';

export function ProjectPage({ project: p, handoff }: { project: Project; handoff?: string }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const facts = [p.kind, p.year, p.context].filter(Boolean).join(' · ');
  const [lede, ...body] = p.lede ? [p.lede, ...p.text] : p.text;
  return (
    <main id="project" className="px-(--gutter) pt-6 pb-10">
      <a className="mk font-ui" href="/#work" data-back>
        ← Back to the table
      </a>
      <header className="mt-[clamp(32px,6vh,72px)] mb-[clamp(24px,3vw,40px)]">
        <p className="eyebrow">{facts}</p>
        <h1 tabIndex={-1} className="font-display text-[clamp(3rem,9vw,8rem)] leading-[.95]">
          {p.title}
        </h1>
        {p.role && <p className="mt-4.5 max-w-[60ch] font-ui text-[clamp(1.05rem,1.4vw,1.25rem)]">My part: {p.role}</p>}
      </header>
      <div className="grid max-w-[1180px] items-start gap-[clamp(24px,4vw,56px)] md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <ProjectCover project={p} handoff={handoff} />
        <div className="copy-sheet rotate-[.6deg] p-[clamp(22px,3vw,36px)] font-ui text-[clamp(1.2rem,1.8vw,1.55rem)] leading-[1.3] md:mt-[clamp(0px,3vw,40px)] md:rotate-[1.2deg]">
          <p>{lede}</p>
        </div>
      </div>
      {body.length > 0 && (
        <div className="copy-sheet mt-[clamp(40px,6vw,72px)] max-w-[760px] -rotate-[1.2deg] p-[clamp(22px,3vw,40px)] text-[clamp(1.05rem,1.35vw,1.3rem)]">
          {body.map((t) => (
            <p key={t} className="mb-[1em] max-w-[62ch] last:mb-0">
              {t}
            </p>
          ))}
        </div>
      )}
      {p.finished.length > 0 && (
        <ul className="mt-[clamp(64px,9vw,120px)] grid max-w-[1180px] justify-items-start gap-[clamp(48px,7vw,96px)]">
          {p.finished.map((im, i) => (
            <li
              key={im.file}
              className={`plate md:even:justify-self-end ${im.w / im.h >= 1.6 ? 'wide' : ''}`}
              style={{ '--r': (im.w / im.h).toFixed(3), maxWidth: Math.round(im.w * 1.5) }}
            >
              <div className="mat">
                <img
                  src={imgUrl(im)}
                  srcSet={srcset(im)}
                  sizes={PLATE_SIZES}
                  width={im.w}
                  height={im.h}
                  alt={im.caption ?? `${p.title}, image ${i + 1} of ${p.finished.length}`}
                  loading="lazy"
                  draggable={false}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
      <nav
        className="mt-[clamp(72px,10vw,128px)] grid grid-cols-[min(300px,78vw)] items-end justify-start gap-x-[clamp(24px,4vw,48px)] gap-y-4.5 md:grid-cols-[min(340px,72vw)_auto]"
        aria-label="Next project"
      >
        <p className="col-span-full font-ui text-[clamp(1.2rem,1.8vw,1.5rem)] leading-[1.2]">Next on the table</p>
        <WorkCard project={next} as="div" />
        <a className="mk mb-4.5 font-ui text-[17px]" href="/#work">
          All work
        </a>
      </nav>
    </main>
  );
}
