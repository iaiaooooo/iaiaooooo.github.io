// A shape from lib/shapes.ts: its markup goes straight into a 100×100 SVG. Always decoration.
import type { CSSProperties } from 'react';

type Props = { inner: string; className?: string; style?: CSSProperties };

export function Shape({ inner, className, style }: Props) {
  return <svg viewBox="0 0 100 100" aria-hidden="true" className={className} style={style} dangerouslySetInnerHTML={{ __html: inner }} />;
}
