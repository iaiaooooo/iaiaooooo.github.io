// Below the cover, the blocks in her order. Next to each other, the blocks with a post-it make a tour and the others a column
// of plates and groups, the sides alternating down the whole page; a grid stands alone; every section is a work table of its own.
import type { Project, ProjectBlock } from '../content.ts';
import { Grid } from './Grid.tsx';
import { Group } from './Group.tsx';
import { NotePostIt } from './Notes.tsx';
import { Plate } from './Plates.tsx';
import { WorkTable } from './WorkTable.tsx';

type Art = Extract<ProjectBlock, { t: 'image' | 'group' }>;
type Grids = Extract<ProjectBlock, { t: 'grid' }>;
type Run = { t: 'tour' | 'plates'; blocks: Art[] } | { t: 'grid'; block: Grids } | { t: 'section'; block: Extract<ProjectBlock, { t: 'section' }> };

function runs(blocks: ProjectBlock[]) {
  const out: Run[] = [];
  for (const b of blocks) {
    const last = out.at(-1);
    if (b.t === 'section') out.push({ t: 'section', block: b });
    else if (b.t === 'grid') out.push({ t: 'grid', block: b });
    else if (last && last.t === (b.note ? 'tour' : 'plates')) (last as { blocks: Art[] }).blocks.push(b);
    else out.push({ t: b.note ? 'tour' : 'plates', blocks: [b] });
  }
  return out;
}

export function Flow({ project: p }: { project: Project }) {
  // side counts across runs: counted per run, every new run started on the left again.
  let notes = 0, groups = 0, grids = 0, sections = 0, side = 0;
  const art = (b: Art, li?: boolean, right?: boolean) => {
    const as = li ? 'li' : 'div', className = right ? 'md:justify-self-end' : undefined;
    return b.t === 'image' ? (
      <Plate key={b.image.key} image={b.image} label={b.label} as={as} className={className} />
    ) : (
      <Group key={b.images[0].key} id={`${p.slug}-${++groups}`} images={b.images} label={b.label} as={as} className={className} />
    );
  };
  return runs(p.blocks).map((run, i) =>
    run.t === 'grid' ? (
      <Grid key={i} id={`${p.slug}-${++grids}`} items={run.block.items} note={run.block.note} />
    ) : run.t === 'section' ? (
      <WorkTable key={i} id={sections++ ? `${p.slug}-${sections}` : p.slug} title={run.block.title} images={run.block.images} />
    ) : run.t === 'tour' ? (
      <div key={i} className="tour mt-[clamp(64px,9vw,120px)] grid max-w-[1180px] gap-[clamp(64px,9vw,128px)]">
        {run.blocks.map((b, k) => (
          <section key={k} className={side++ % 2 ? 'stop flip' : 'stop'}>
            {art(b)}
            <NotePostIt id={`${p.slug}-${++notes}`} note={b.note!} />
          </section>
        ))}
      </div>
    ) : (
      <ul key={i} className="plates mt-[clamp(64px,9vw,120px)] grid max-w-[1180px] justify-items-start gap-[clamp(48px,7vw,96px)]">
        {run.blocks.map((b) => art(b, true, side++ % 2 === 1))}
      </ul>
    ),
  );
}
