// The project text as she wrote it: paragraphs line by line, lists, drawn checklists. A titled note is a post-it.
import type { ReactNode } from 'react';
import { Inlines } from '../components/Prose.tsx';
import { Checks, PostIt } from '../components/PostIt.tsx';
import type { Block, ImageRef, Note } from '../content.ts';
import { Plate } from './Plates.tsx';

export function Blocks({ id, blocks }: { id: string; blocks: Block[] }) {
  return blocks.map((b, i) =>
    b.t === 'p' ? (
      <p key={i}>
        {b.lines.map((l, k) => (
          <span key={k} className="ln">
            <Inlines c={l} />
          </span>
        ))}
      </p>
    ) : b.t === 'list' ? (
      <ul key={i} className="note-list">
        {b.items.map((c, k) => (
          <li key={k}>
            <Inlines c={c} />
          </li>
        ))}
      </ul>
    ) : (
      <Checks key={i} id={`${id}-${i}`} items={b.items} />
    ),
  );
}

export function NotePostIt({ id, note, children }: { id: string; note: Note; children?: ReactNode }) {
  return (
    <PostIt id={id} className="note">
      {note.title && <h2 className="note-title">{note.title}</h2>}
      <Blocks id={id} blocks={note.blocks} />
      {children}
    </PostIt>
  );
}

// From the second note on, each post-it sits beside the finished image it goes with, the sides alternating.
export function NoteTour({ slug, notes, images }: { slug: string; notes: Note[]; images: ImageRef[] }) {
  if (!notes.length) return null;
  return (
    <div className="tour mt-[clamp(64px,9vw,120px)] grid max-w-[1180px] gap-[clamp(64px,9vw,128px)]">
      {notes.map((n, i) => (
        <section key={i} className={i % 2 ? 'stop flip' : 'stop'}>
          {images[i] && <Plate image={images[i]} />}
          <NotePostIt id={`${slug}-${i + 1}`} note={n} />
        </section>
      ))}
    </div>
  );
}
