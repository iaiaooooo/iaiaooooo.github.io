// The site header, shared by every page. Phase 0: name and one link; the cut shape and marker strokes come in phase 2.
export function SiteHeader() {
  return (
    <header className="relative z-5 flex items-center justify-between gap-4 px-(--gutter) py-5">
      <a className="font-display text-[22px] leading-none no-underline" href="/" aria-label="Ilaria Bocca, home">
        Ilaria Bocca
      </a>
      <nav aria-label="Main" className="font-ui text-[18px] leading-none">
        <a className="mk" href="/#work">
          Work
        </a>
      </nav>
    </header>
  );
}
