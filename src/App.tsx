// The site: header, the home page (kept mounted once shown, like the mockup), then the project page or the 404, the footer, the effects layer.
import { useLayoutEffect, useState } from 'react';
import { bySlug } from './content.ts';
import { parse, startRouter, type Route } from './lib/router.ts';
import { FxLayer } from './components/FxLayer.tsx';
import { SiteHeader } from './components/SiteHeader.tsx';
import { SayHi } from './footer/SayHi.tsx';
import { HomePage } from './home/HomePage.tsx';
import { NotFound } from './NotFound.tsx';
import { ProjectPage } from './project/ProjectPage.tsx';

type Nav = { route: Route; handoff?: string };

export default function App() {
  const [{ route, handoff }, setNav] = useState<Nav>(() => ({ route: parse(location.pathname) }));
  const [homeSeen, setHomeSeen] = useState(false);
  if (route.page === 'home' && !homeSeen) setHomeSeen(true);

  useLayoutEffect(() => startRouter((route, handoff) => setNav({ route, handoff })), []);

  return (
    <>
      <SiteHeader current={route.page === 'project' ? 'work' : undefined} />
      {homeSeen && <HomePage hidden={route.page !== 'home'} />}
      {route.page === 'project' && <ProjectPage key={route.slug} project={bySlug[route.slug]} handoff={handoff} />}
      {route.page === 'missing' && <NotFound />}
      <SayHi />
      <FxLayer />
    </>
  );
}
