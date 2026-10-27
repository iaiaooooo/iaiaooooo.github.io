// The dashed badge on text that is still a placeholder (staging only: production drops drafts or their text).
import type { ReactNode } from 'react';
import { labels } from '../content.ts';

export function Draft({ children, className }: { children?: ReactNode; className?: string }) {
  return <span className={className ? `draft ${className}` : 'draft'}>{children ?? labels.draft}</span>;
}
