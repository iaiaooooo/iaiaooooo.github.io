// The project text as she wrote it: paragraphs line by line, lists, drawn checklists. A titled note is a post-it.
import type { ReactNode } from 'react';
import { Inlines } from '../components/Prose.tsx';
import { Checks, PostIt } from '../components/PostIt.tsx';
import type { Block, Note } from '../content.ts';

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
