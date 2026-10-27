// The home page: the table, the work, about, the path. It stays mounted (hidden) on a project page.
import { HeroTable } from './HeroTable.tsx';
import { WorkSection } from './WorkSection.tsx';

export function HomePage({ hidden }: { hidden: boolean }) {
  return (
    <main id="home" hidden={hidden}>
      <HeroTable />
      <WorkSection />
    </main>
  );
}
