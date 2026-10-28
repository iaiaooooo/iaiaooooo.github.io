// The credits on a label under the cover, like the card beside a work in a museum: the role small, the name in full.
import { Inlines } from '../components/Prose.tsx';
import type { Project } from '../content.ts';

export function Credits({ credits }: { credits: Project['credits'] }) {
  if (!credits.length) return null;
  return (
    <ul className="credits-label">
      {credits.map((c, i) => (
        <li key={i}>
          {c.role && (
            <span className="role">
              {c.role}
              <span className="sr-only">: </span>
            </span>
          )}
          <span className="name">
            <Inlines c={c.name} />
          </span>
        </li>
      ))}
    </ul>
  );
}
