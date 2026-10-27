// Her name with a small cut-out, a different one on every visit. The home link.
import { aria } from '../aria.ts';
import { site } from '../content.ts';
import { rng } from '../lib/rng.ts';
import { seed } from '../lib/session.ts';
import { CUTS } from '../lib/shapes.ts';
import { Shape } from './Shape.tsx';

const MARKS = ['tri', 'wedge', 'moon', 'pizza', 'half', 'clam'] as const;

export function BrandMark() {
  const name = rng(seed(), 'brand').pick(MARKS);
  return (
    <a className="brand" href="/" aria-label={aria.home}>
      <Shape inner={CUTS[name]('var(--a1)', 'var(--a2)')} />
      <span>{site.name}</span>
    </a>
  );
}
