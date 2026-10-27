// The footer of every page: "say hi" in cut-out letters, the postcard, and the colophon.
import '../styles/postcard.css';
import { CutTitle } from '../components/CutTitle.tsx';
import { Margins } from '../components/Margins.tsx';
import { site } from '../content.ts';
import { Postcard } from './Postcard.tsx';

export function SayHi() {
  return (
    <footer id="hi" className="relative px-(--gutter) pt-[clamp(60px,12vh,140px)] pb-10" aria-labelledby="hi-title">
      <CutTitle as="h2" id="hi-title" className="font-display text-[clamp(3rem,8vw,7rem)] leading-[.95]">
        {site.contact.title.join('\n')}
      </CutTitle>
      <Postcard />
      <p className="mt-[clamp(40px,6vw,64px)] font-ui text-[14px] leading-[1.4]">{site.contact.colophon}</p>
      <Margins count={3} />
    </footer>
  );
}
