// Paragraphs from content (a small AST, no HTML): emphasis, strong and links. Links stay plain <a href> for the router.
import type { Inline, Para } from '../content.ts';
import { MarkerLink } from './MarkerLink.tsx';

export function Inlines({ c }: { c: Inline[] }) {
  return c.map((n, i) => {
    if (n.t === 'text') return n.v;
    if (n.t !== 'link') {
      const Tag = n.t;
      return (
        <Tag key={i}>
          <Inlines c={n.c} />
        </Tag>
      );
    }
    if (!n.external) {
      return (
        <MarkerLink key={i} href={n.href}>
          <Inlines c={n.c} />
        </MarkerLink>
      );
    }
    return (
      <MarkerLink key={i} href={n.href} target="_blank" rel="noopener">
        <Inlines c={n.c} />
        <span aria-hidden="true"> ↗</span>
      </MarkerLink>
    );
  });
}

export function Prose({ text }: { text: Para[] }) {
  return text.map((p, i) => (
    <p key={i}>
      <Inlines c={p} />
    </p>
  ));
}
