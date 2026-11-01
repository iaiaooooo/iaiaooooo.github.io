// Test helper: a small valid content tree in a temp folder; a test overrides or removes the files it wants to break.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { LABELS } from './schema.ts';

// a real 1x1 PNG; `unique` makes the bytes differ so two files are not "the same image"
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
export const png = (unique = '') => Buffer.concat([Buffer.from(PNG, 'base64'), Buffer.from(unique)]);

const site = `name: Test Name
defaultPalette: verde
meta: { url: "https://example.org/", title: Test title, description: A description, share: share.png }
hero: { eyebrow: Eyebrow, title: "Hello!\\nI'm here.", lede: Lede, button: Go, or: or, hint: Hint, hintLink: "scroll for {count} works" }
work: { title: Work }
path: { title: Path, intro: Intro, story: { label: Story, social: linkedin } }
contact: { title: "Say\\nhi", note: Note, draft: true, email: a@b.it, colophon: "© {year} Name" }
socials:
  - { id: instagram, label: Instagram, url: "https://instagram.com/x" }
  - { id: linkedin, label: LinkedIn, url: "https://linkedin.com/in/x" }
`;
const about = `---
title: About
portrait: { file: profile.png, alt: A portrait }
note: A note
tickets:
  - { label: Music, fx: music, tile: lframe }
---
First about paragraph with [the path](#path).

Second one.
`;
const timeline = `items:
  - { kind: study, from: 2019, to: 2022, title: School, where: Somewhere, more: Learned *things*., draft: false }
  - { kind: work, from: 2023, title: Job, where: Somewhere, more: Drew it., project: menu, draft: true, see: { label: See it, project: menu } }
  - { kind: work, from: 2022, to: 2023, title: Intern, where: Somewhere }
`;
const palettes = `{ "palettes": [
  {"name":"verde","bg":"#2B6A56","on":"#FBFAF7","a1":"#F093B5","mark":"#FBFAF7","pool":true,"dark":true},
  {"name":"platti","bg":"#F093B5","on":"#1F1C1A","a1":"#265649","mark":"#265649","pool":true},
  {"name":"limoni","bg":"#EEE392","on":"#1F1C1A","a1":"#6E5A00","a2":"#25456A","mark":"#6E5A00"}
] }
`;
export const project = (extra = '', draft = false) => `title: Menu
kind: Patterns
tech: digital
palette: platti
draft: ${draft}
${extra}
--- cover
cover.png
sheet:
Opening line of the project.

Second paragraph with **bold** and [a link](https://example.org).
---

--- image
a.png
label: First one
---

--- image
b.png
---
`;

// `over`: path -> text or bytes to write on top of the base tree; null leaves the file out
export function tree(over: Record<string, string | Buffer | null> = {}) {
  const files: Record<string, string | Buffer | null> = {
    'site.yaml': site, 'labels.yaml': LABELS.map((k) => `${k}: "${k === 'sheets' || k === 'more' ? k + ' {n}' : k}"`).join('\n') + '\n', 'about.md': about, 'timeline.yaml': timeline,
    'palettes.json': palettes, 'files/profile.png': png('p'), 'files/share.png': png('s'), 'ordine.txt': '# the order\nLab Notes\nmenu\n',
    'projects/menu/progetto.txt': project(), 'projects/menu/cover.png': png('c'), 'projects/menu/a.png': png('a'), 'projects/menu/b.png': png('b'),
    'projects/Lab Notes/progetto.txt': project('', true).replace('title: Menu', 'title: Lab'), 'projects/Lab Notes/cover.png': png('l'), 'projects/Lab Notes/a.png': png('la'), 'projects/Lab Notes/b.png': png('lb'),
    ...over,
  };
  const root = mkdtempSync(join(tmpdir(), 'content-'));
  for (const [name, data] of Object.entries(files)) {
    if (data === null) continue;
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), data);
  }
  return root;
}
