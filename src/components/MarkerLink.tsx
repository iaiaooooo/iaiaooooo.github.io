// A link underlined by a marker stroke: one of 3 hand variants, the same for the whole visit. The stroke is drawn in CSS (.mk).
import type { ComponentProps } from 'react';
import { rng } from '../lib/rng.ts';
import { seed } from '../lib/session.ts';
import { STROKES } from '../lib/shapes.ts';

// The stroke alone, for a button that looks like a marker link (Shuffle the deck).
export function MarkerStroke() {
  return (
    <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength={1} d={STROKES[rng(seed(), 'stroke').int(3)]} />
    </svg>
  );
}

export function MarkerLink({ className, children, ...rest }: ComponentProps<'a'>) {
  return (
    <a className={className ? `mk ${className}` : 'mk'} {...rest}>
      {children}
      <MarkerStroke />
    </a>
  );
}
