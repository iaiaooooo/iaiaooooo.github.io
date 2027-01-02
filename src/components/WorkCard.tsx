// A project card: a cut paper sheet, tilted by the seed. Pick it up and it springs back; with a mouse over it, it leafs
// through the project. Router contract: the root has data-slug, the image sits in .img, the link is a plain <a href>.
import { useEffect, useRef } from 'react';
import type { Project } from '../content.ts';
import { useFlipbook } from '../hooks/useFlipbook.ts';
import { liftable } from '../lib/drag.ts';
import { CARD_SIZES, COVER_SIZES, narrow, prefetch } from '../lib/media.ts';
import { rng, tilt } from '../lib/rng.ts';
import { seed } from '../lib/session.ts';
import { Pic } from './Pic.tsx';

const CUT_SHAPES = [
  'polygon(18px 0,100% 0,100% 100%,0 100%,0 18px)',
  'polygon(0 0,calc(100% - 18px) 0,100% 18px,100% 100%,0 100%)',
  'polygon(0 0,100% 0,100% calc(100% - 18px),calc(100% - 18px) 100%,0 100%)',
  'polygon(0 0,100% 0,100% calc(50% - 12px),calc(100% - 12px) 50%,100% calc(50% + 12px),100% 100%,0 100%)',
  'polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px)',
];

type Props = { project: Project; as?: 'li' | 'div'; dress?: number; hidden?: boolean };

// `dress` is the seed of the tilt and the cut: the visit's, or a new one after a shuffle.
export function WorkCard({ project: p, as: Tag = 'li', dress = seed(), hidden }: Props) {
  const root = useRef<HTMLElement>(null);
  const link = useRef<HTMLAnchorElement>(null);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => liftable(link.current!, root.current!), []);
  useFlipbook(root, img, p);

  const r = rng(dress, 'card-' + p.slug);
  const angle = r.f() < 0.2 ? 0 : tilt(r, narrow() ? 1.5 : 3, 0.8);
  const warm = () => prefetch(p.cover, COVER_SIZES); // the cover is in the cache before the morph needs it
  // The gap below is padding: WebKit splits a margin over two columns, and the sheet's tilted edge with it.
  return (
    <Tag
      ref={root as never}
      className={`card relative break-inside-avoid pt-1.5 ${Tag === 'li' ? 'pb-[clamp(36px,5vw,64px)]' : ''}`}
      data-slug={p.slug}
      data-tech={p.tech.join(' ')}
      hidden={hidden}
    >
      <a ref={link} href={`/work/${p.slug}/`} draggable={false} onPointerEnter={warm} onFocus={warm} onTouchStart={warm}>
        <div className="card-tilt" style={{ '--tilt': `${angle.toFixed(2)}deg` }}>
          <div className="sheet-card" style={{ '--cut': r.pick(CUT_SHAPES) }}>
            <div className="img" style={{ '--ar': `${p.cover.w}/${p.cover.h}` }}>
              <Pic ref={img} image={p.cover} sizes={CARD_SIZES} draggable={false} />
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
