// The plain 404 (the drawn one is v1.1). GitHub Pages serves 404.html for any unknown path and the router shows this.
export function NotFound() {
  return (
    <main id="missing" className="px-(--gutter) pt-[12vh] pb-20">
      <h1 tabIndex={-1} className="font-display text-[clamp(3rem,9vw,8rem)] leading-[.95]">
        Nothing on this table.
      </h1>
      <p className="mt-6 font-ui text-[18px]">
        <a className="mk" href="/">
          Back to the table
        </a>
      </p>
    </main>
  );
}
