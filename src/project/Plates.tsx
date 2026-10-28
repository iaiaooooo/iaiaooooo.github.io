// The finished work: one big plate per row, sides alternating, straight. Very wide images take the full width.
import { Loop } from '../components/Loop.tsx';
import { Pic } from '../components/Pic.tsx';
import type { ImageRef } from '../content.ts';
import { PLATE_SIZES } from '../lib/media.ts';

const WIDE_SIZES = '(max-width: 899px) 92vw, 1180px';

// One plate: also used beside a post-it on the note tour.
export function Plate({ image: im, as: Tag = 'div', className }: { image: ImageRef; as?: 'div' | 'li'; className?: string }) {
  const wide = im.w / im.h >= 1.6;
  const Art = im.video ? Loop : Pic;
  return (
    <Tag className={`plate ${wide ? 'wide' : ''} ${className ?? ''}`} style={{ '--r': (im.w / im.h).toFixed(3), maxWidth: Math.round(im.w * 1.5) }}>
      <figure>
        <div className="mat">
          <Art image={im} sizes={wide ? WIDE_SIZES : PLATE_SIZES} draggable={false} />
        </div>
        {im.caption && <figcaption className="sheet-label">{im.caption}</figcaption>}
      </figure>
    </Tag>
  );
}

export function Plates({ images }: { images: ImageRef[] }) {
  if (!images.length) return null;
  return (
    <ul className="plates mt-[clamp(64px,9vw,120px)] grid max-w-[1180px] justify-items-start gap-[clamp(48px,7vw,96px)]">
      {images.map((im) => (
        <Plate key={im.key} as="li" image={im} className="md:even:justify-self-end" />
      ))}
    </ul>
  );
}
