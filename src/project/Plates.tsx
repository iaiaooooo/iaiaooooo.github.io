// A big image: one plate per row, sides alternating, straight, its label under it. Very wide images take the full width.
import { Loop } from '../components/Loop.tsx';
import { Pic } from '../components/Pic.tsx';
import type { ImageRef } from '../content.ts';
import { PLATE_SIZES } from '../lib/media.ts';

const WIDE_SIZES = '(max-width: 899px) 92vw, 1180px';

// One plate: in a column of plates, or beside a post-it on the note tour.
export function Plate({ image: im, label, as: Tag = 'div', className }: { image: ImageRef; label?: string; as?: 'div' | 'li'; className?: string }) {
  const wide = im.w / im.h >= 1.6;
  const Art = im.video ? Loop : Pic;
  return (
    <Tag className={`plate ${wide ? 'wide' : ''} ${className ?? ''}`} style={{ '--r': (im.w / im.h).toFixed(3), maxWidth: Math.round(im.w * 1.5) }}>
      <figure>
        <div className="mat">
          <Art image={im} sizes={wide ? WIDE_SIZES : PLATE_SIZES} draggable={false} />
        </div>
        {label && <figcaption className="sheet-label">{label}</figcaption>}
      </figure>
    </Tag>
  );
}
