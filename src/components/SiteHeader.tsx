// The site header, shared by every page: the brand mark and the nav with marker strokes. `current` marks the page we are on.
import { aria } from '../aria.ts';
import { labels } from '../content.ts';
import { BrandMark } from './BrandMark.tsx';
import { MarkerLink } from './MarkerLink.tsx';

type Section = 'work' | 'about' | 'hi';

export function SiteHeader({ current }: { current?: Section }) {
  const links: [Section, string][] = [
    ['work', labels.navWork],
    ['about', labels.navAbout],
    ['hi', labels.navHi],
  ];
  return (
    <header className="site-header relative z-5 flex items-center justify-between gap-4 px-(--gutter) py-5">
      <BrandMark />
      <nav aria-label={aria.mainNav} className="flex gap-[clamp(14px,3vw,36px)] font-ui text-[18px] leading-none max-md:text-[16px] max-[520px]:gap-3 max-[520px]:text-[15px]">
        {links.map(([id, label]) => (
          <MarkerLink key={id} href={`/#${id}`} aria-current={current === id ? 'page' : undefined}>
            {label}
          </MarkerLink>
        ))}
      </nav>
    </header>
  );
}
