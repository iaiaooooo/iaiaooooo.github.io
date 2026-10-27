// A print of her work on the table: drag it around, or tap it and it grows into its project's cover (the router's morph).
// The umbrella plays as a loop where loops may play, its poster elsewhere.
import { aria } from '../aria.ts';
import { Loop } from '../components/Loop.tsx';
import { Pic } from '../components/Pic.tsx';
import { Piece } from '../components/Piece.tsx';
import { bySlug, type ImageRef } from '../content.ts';
import type { PiecePlan } from '../lib/deal.ts';

const PRINT_SIZES = '(max-width: 899px) 150px, 260px';

export function PrintPiece({ plan, slug, image }: { plan: PiecePlan; slug: string; image: ImageRef }) {
  const art = { image, sizes: PRINT_SIZES, alt: '', draggable: false };
  return (
    <Piece plan={plan} label={aria.print(bySlug[slug]?.title ?? slug)} href={`/work/${slug}/`}>
      <div className="print">
        <div className="img">{image.video ? <Loop {...art} /> : <Pic {...art} />}</div>
      </div>
    </Piece>
  );
}
