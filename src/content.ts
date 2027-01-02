// The only door to content: the types (the contract) and the data built by scripts/join.ts from content/.
// Rules for texts: no arrows in them (components draw ← ↗ → ↓ as aria-hidden glyphs); {count} and {year} are already
// filled at build time; {n} and {title} are filled by the component with fill().
import data from './generated/content.json' with { type: 'json' };

export type Tech = 'handmade' | 'digital';
// An image after the build: content gives key/alt, images.ts the rest. No URLs: lib/media.ts builds them.
export type ImageRef = {
  key: string; // path under content/, e.g. "projects/caffe-platti/caffeplatti8.png"
  id: string; // content hash; files are /img/<id>-<width>.webp
  w: number;
  h: number; // the largest emitted variant (same ratio as the original)
  ws: number[]; // emitted widths, ascending, from 480/960/1600, never upscaled
  color: string; // dominant colour, the mat shown while loading
  alt: string; // never empty: alt, else its own label (image block, grid), else "<title>, image N of M" (the cover: "<title>: <kind>")
  video?: { mp4: string; webm?: string }; // public paths; this image is the poster
  url?: string; // a hotlinked image (draft projects only, until it is downloaded): id is "", show a plain <img src=url>
};
export type Inline =
  | { t: 'text'; v: string }
  | { t: 'em' | 'strong'; c: Inline[] }
  | { t: 'link'; href: string; external: boolean; c: Inline[] }; // project:slug -> /work/slug/, #path -> /#path
export type Para = Inline[];
export type Block =
  | { t: 'p'; lines: Para[] } // one entry per line, as she wrote it
  | { t: 'list'; items: Para[] }
  | { t: 'check'; items: { done: boolean; c: Para }[] };
// A post-it, or beside the cover the paper sheet (`sheet`): its first paragraph on the sheet, its checklists on a post-it.
export type Note = { title?: string; blocks: Block[] };
export type Caption = { title?: string; text: Para }; // "Balengu: odd, silly"; without a colon it is all text
// Below the cover, in her order: a big image, a group of 2-6 sheets, a grid where each image has its caption, a section shown like her work table.
export type ProjectBlock =
  | { t: 'image'; image: ImageRef; label?: string; note?: Note } // label: the caption under it
  | { t: 'group'; images: ImageRef[]; label?: string; note?: Note }
  | { t: 'grid'; items: { image: ImageRef; caption?: Caption }[]; note?: Note }
  | { t: 'section'; title: string; images: ImageRef[] };
export type Project = {
  slug: string;
  title: string;
  kind: string;
  tech: Tech[];
  palette: string;
  year?: string;
  context?: string;
  credits: { role?: string; name: Para }[]; // the label under the cover, one entry per line: "Art direction: Fabrizio Garda"
  opening?: Note; // the text on the sheet beside the cover
  link?: { label: string; href: string };
  cover: ImageRef;
  blocks: ProjectBlock[];
  boards: boolean;
  draft: boolean;
};
export type Experience = {
  kind: 'work' | 'study';
  when: string; // from/to, e.g. "2026 → now", "2025 – 2026", "2022"
  title: string;
  where: string;
  now: boolean; // the current job (the "Now:" line)
  href?: string; // the `where` line links here (a project)
  more?: Para; // the pull tab text; gone for a draft in production
  see?: { label: string; href: string }; // the link after `more`
  draft: boolean;
};
export type Palette = {
  name: string;
  bg: string;
  on: string;
  a1: string;
  a2: string;
  mark: string;
  pool: boolean;
  dark: boolean;
  eve?: { sheet?: string; mark?: string };
};

export type Fx = 'music' | 'bridge' | 'sea';
// The shape drawn on a ticket: a tile (TILES in the mockup) or a cut-out (CUTS).
export type TicketTile =
  | 'checker' | 'rays' | 'concentric' | 'step' | 'halftri' | 'lframe'
  | 'tri' | 'half' | 'wedge' | 'moon' | 'pizza' | 'clam' | 'square';
export type Ticket = { label: string; fx: Fx; tile: TicketTile };
export type Social = { id: 'instagram' | 'behance' | 'linkedin'; label: string; url: string };

export type Site = {
  name: string;
  defaultPalette: string; // for a project without `palette`
  meta: { url: string; title: string; description: string; share: ImageRef };
  hero: {
    eyebrow: string;
    title: string[]; // one entry per line
    lede: string;
    button: string;
    or: string; // the second link, "or say hi"
    hint: string; // "Everything on this table moves. Drag it, tap it, or" ...
    hintLink: string; // ... "scroll for 10 works" (the link, {count} filled)
  };
  work: { title: string };
  about: { title: string; portrait: ImageRef; text: Para[]; note: string; tickets: Ticket[] };
  path: { title: string; intro: string; story: { label: string; href: string } };
  contact: {
    title: string[]; // one entry per line
    note: string;
    draft: boolean; // the note is a placeholder: dashed badge (staging only)
    email: string;
    colophon: string; // {year} filled
  };
  socials: Social[];
};

// Every other visible text: the UI chrome. Parameters: {n} in sheets and more.
export type Labels = {
  navWork: string;
  navAbout: string;
  navHi: string;
  filterAll: string;
  filterHandmade: string;
  filterDigital: string;
  shuffle: string;
  swatch: string; // the word on the colour swatch card
  draw: string; // the word on the paper marker that starts the draw mode
  markers: string; // the caption of the strip of pens
  undo: string;
  clear: string;
  done: string;
  drawing: string; // the strip's caption when someone tries to scroll while drawing
  now: string; // "Now:" before the current job
  kindWork: string;
  kindStudy: string;
  copy: string;
  copied: string;
  back: string; // project page: back to the table (also the 404 link)
  sheets: string; // "{n} sheets"
  more: string; // "+{n} more"
  fewer: string;
  nextOnTable: string;
  allWork: string;
  draft: string; // the dashed badge
  draftProject: string; // the longer badge on a draft project page
  notFound: string; // the 404 h1
  notFoundTitle: string; // the 404 document title, before the site name
};

export type TableArt = { slug: string; image: ImageRef; always?: boolean }; // always: on the table at every visit, dealt first
type Content = {
  site: Site;
  labels: Labels;
  projects: Project[];
  timeline: Experience[];
  palettes: Palette[];
  tableArt: TableArt[];
};

const c = data as unknown as Content;
export const { site, labels, projects, timeline, palettes, tableArt } = c;
export const bySlug: Record<string, Project> = Object.fromEntries(projects.map((p) => [p.slug, p]));
// Every picture of a project in page order, the cover first.
export const pictures = (p: Project) => [p.cover, ...p.blocks.flatMap((b) => (b.t === 'image' ? [b.image] : b.t === 'grid' ? b.items.map((i) => i.image) : b.images))];

// Fills {n}, {title}... in a label.
export const fill = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
