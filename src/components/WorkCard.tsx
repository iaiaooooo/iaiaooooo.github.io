// A project card: a cut paper sheet, tilted by the seed. Its image is the sheet that grows into the project cover.
import type { Project } from '../content.ts';
import { CARD_SIZES, COVER_SIZES, imgUrl, narrow, prefetch, srcset } from '../lib/media.ts';
import { rng, tilt } from '../lib/rng.ts';
import { seed } from '../lib/session.ts';

const CUT_SHAPES = [
  'polygon(18px 0,100% 0,100% 100%,0 100%,0 18px)',
  'polygon(0 0,calc(100% - 18px) 0,100% 18px,100% 100%,0 100%)',
  'polygon(0 0,100% 0,100% calc(100% - 18px),calc(100% - 18px) 100%,0 100%)',
  'polygon(0 0,100% 0,100% calc(50% - 12px),calc(100% - 12px) 50%,100% calc(50% + 12px),100% 100%,0 100%)',
  'polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px)',
];

export function WorkCard({ project: p, as: Tag = 'li' }: { project: Project; as?: 'li' | 'div' }) {
  const r = rng(seed(), 'card-' + p.slug);
  const angle = r.f() < 0.2 ? 0 : tilt(r, narrow() ? 1.5 : 3, 0.8);
  const warm = () => prefetch(p.cover, COVER_SIZES);
  return (
    <Tag className={`card relative break-inside-avoid pt-1.5 ${Tag === 'li' ? 'mb-[clamp(36px,5vw,64px)]' : ''}`} data-slug={p.slug}>
      <a href={`/work/${p.slug}/`} draggable={false} onPointerEnter={warm} onFocus={warm} onTouchStart={warm}>
        <div className="card-tilt" style={{ '--tilt': `${angle.toFixed(2)}deg` }}>
          <div className="sheet-card" style={{ '--cut': r.pick(CUT_SHAPES) }}>
            <div className="img" style={{ '--ar': `${p.cover.w}/${p.cover.h}` }}>
              <img
                src={imgUrl(p.cover)}
                srcSet={srcset(p.cover)}
                sizes={CARD_SIZES}
                width={p.cover.w}
                height={p.cover.h}
                alt={`${p.title}: ${p.kind.toLowerCase()}`}
                loading="lazy"
                draggable={false}
              />
            </div>
            <div className="flex items-baseline justify-between gap-3 px-1.5 pt-3.5">
              <h3 className="font-ui text-[1.3rem] leading-[1.15]">{p.title}</h3>
              <p className="text-right text-[.95rem] text-ink/75">{p.kind}</p>
            </div>
          </div>
        </div>
      </a>
    </Tag>
  );
}
