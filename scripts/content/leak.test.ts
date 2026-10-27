// The leak check: a draft's address, text, image or link in dist/ fails the build; a clean dist passes.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { hashOf } from '../lib/encode.ts';
import { png, project, tree } from './fixture.ts';
import { leakCheck } from './leak.ts';
import { loadContent } from './load.ts';
import { message } from './messages.ts';

const SECRET = 'A secret paragraph about the lab notes that nobody may read.';
const lab = project('link: { label: Site, url: "https://example.org/secret-lab" }\n', true).replace('title: Menu', 'title: Lab').replace('Opening line of the project.', SECRET);
const content = loadContent(tree({ 'projects/Lab Notes/index.md': lab, 'projects/Lab Notes/cover.png': png('lab-cover') }));

function dist(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), 'dist-'));
  for (const [name, text] of Object.entries({ 'index.html': '<h1>Hello</h1>', 'work/menu/index.html': 'Menu', ...files })) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), text);
  }
  return root;
}
const kinds = (files: Record<string, string>) => leakCheck(dist(files), content).map((p) => p.args.kind);

test('a clean dist passes, even with a published project in it', () => {
  assert.deepEqual(kinds({ 'assets/app.js': 'console.log("menu")' }), []);
});

test('the address of a draft: a page, or a link in the bundle', () => {
  assert.deepEqual(kinds({ 'work/lab-notes/index.html': 'x' }), ['indirizzo']);
  assert.deepEqual(kinds({ 'sitemap.xml': '<loc>https://x.org/work/lab-notes/</loc>' }), ['indirizzo']);
});

test('the text of a draft, plain or inside the bundled JSON', () => {
  assert.deepEqual(kinds({ 'assets/app.js': `{"v":"${SECRET}"}` }), ['testo']);
});

test('the image of a draft, by its id in a file name or in a text', () => {
  const id = hashOf(png('lab-cover'));
  assert.deepEqual(kinds({ [`img/${id}-480.webp`]: 'x' }), ['immagine']);
  assert.deepEqual(kinds({ 'assets/app.js': `"id":"${id}"` }), ['immagine']);
});

test('the link of a draft', () => {
  assert.deepEqual(kinds({ 'assets/app.js': 'https://example.org/secret-lab' }), ['link']);
});

test('the message says what leaked and that the publication stopped', () => {
  const [p] = leakCheck(dist({ 'work/lab-notes/index.html': 'x' }), content);
  const text = message(p).join('\n');
  assert.match(text, /l'indirizzo di una bozza: "\/work\/lab-notes\/"/);
  assert.match(text, /La pubblicazione è stata fermata/);
});
