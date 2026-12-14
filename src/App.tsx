// The site: header, the home page (kept mounted once shown, like the mockup), then the project page or the 404, the footer, the effects layer.
import { useLayoutEffect, useState } from 'react';
import { bySlug } from './content.ts';
import { here, parse, startRouter, type Route } from './lib/router.ts';
import { FxLayer } from './components/FxLayer.tsx';
import { SiteHeader } from './components/SiteHeader.tsx';
import { SayHi } from './footer/SayHi.tsx';
import { HomePage } from './home/HomePage.tsx';
import { NotFound } from './NotFound.tsx';
import { ProjectPage } from './project/ProjectPage.tsx';

type Nav = { route: Route; handoff?: string };

export default function App() {
  const [{ route, handoff }, setNav] = useState<Nav>(() => ({ route: parse(here()) }));
  const [homeSeen, setHomeSeen] = useState(false);
  if (route.page === 'home' && !homeSeen) setHomeSeen(true);

  useLayoutEffect(() => startRouter((route, handoff) => setNav({ route, handoff })), []);

  return (
    <>
      {/* A real clip: tape, tilted sheets and entrances may hang past the screen edge but must never widen the page (body's own clip goes to the viewport). */}
      <div className="overflow-x-clip">
        {/* On a big screen the page stays as wide as on a 1440 one, centred on the cloth (the cloth is the html background). */}
        <div className="mx-auto max-w-[1440px]">
          <SiteHeader current={route.page === 'project' ? 'work' : undefined} />
          {homeSeen && <HomePage hidden={route.page !== 'home'} />}
          {route.page === 'project' && <ProjectPage key={route.slug} project={bySlug[route.slug]} handoff={handoff} />}
          {route.page === 'missing' && <NotFound />}
          <SayHi />
        </div>
      </div>
      <FxLayer />
    </>
  );
}
