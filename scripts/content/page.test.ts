// The project page parser: the examples read clean, the five edits of the brief, and each slip gives one message on its line.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { message } from './messages.ts';
import { heroList, parsePage } from './page.ts';

const example = (name: string) => readFileSync(new URL(`./page-examples/${name}.txt`, import.meta.url), 'utf8');
const CEZANNE = example('cezanne');
const edit = (from: string, to: string) => (assert.ok(CEZANNE.includes(from), from), CEZANNE.replace(from, to));
// a group of Cézanne by its first image, with its closing line and the blank line after it
const group = (first: string) => CEZANNE.slice(CEZANNE.indexOf(`--- group\n${first}`), CEZANNE.indexOf('\n---\n', CEZANNE.indexOf(`--- group\n${first}`)) + 6);

// "line key" of each problem, and each one has its words
function said(text: string) {
  const { problems } = parsePage(text);
  for (const p of problems) assert.doesNotMatch(message({ ...p, file: 'x' })[0], /^Problema /, p.key);
  return problems.map((p) => `${p.line} ${p.key}`);
}

test('the three examples read with no problem, each piece with its line', () => {
  for (const name of ['cezanne', 'caffe-platti', 'texture']) assert.deepEqual(said(example(name)), [], name);
  const p = parsePage(CEZANNE);
  assert.deepEqual(p.head.title, { text: 'Cézanne', line: 1 });
  assert.equal(p.blocks.map((b) => b.type).join(' '), 'cover group group group group group group group image image image section');
  const [cover, , , , apples] = p.blocks;
  assert.deepEqual([cover.images[0].file, cover.images[0].line, p.head.hero], ['cezanne.jpeg', 10, { text: 'cezanne.jpeg', line: 5 }]);
  // the sheet's first line may sit on the sheet: line itself
  assert.deepEqual(cover.note?.text.map((l) => l.text), ['Copying first, then letting go.', 'A study of Cézanne’s paintings and technique.', '', '- [x] look closely', '- [x] reproduce', '- [x] reinterpret']);
  assert.deepEqual([apples.line, apples.labels, apples.note?.title, apples.note?.line], [44, [{ text: 'Apples, four times', line: 49 }], 'Reproduce', 50]);
  assert.deepEqual([p.blocks[11].title, p.blocks[11].images.length], ['Mockups', 9]);
  const sheet = parsePage(example('texture')).blocks[0].note;
  assert.deepEqual([sheet?.kind, sheet?.title, sheet?.text[0]], ['sheet', undefined, { text: 'One sheet of paper, cut into a simple shape: a triangle.', line: 11 }]);
});

test('the cases of the prototype: one message each, on the line to fix', () => {
  const rows = CEZANNE.split('\n');
  const look = 'Pencil and crayon on his paintings, to find where the shapes and the light are.';
  const cases: [string, string, string[]][] = [
    ['a blank line between image names', edit('17.jpeg\n18.jpeg', '17.jpeg\n\n18.jpeg'), ['22 image.gap']],
    ['the closing --- forgotten at the end', CEZANNE + '\n--- image\nnew.jpeg\n', ['102 block.unclosed']],
    ['the closing --- forgotten in the middle', [...rows.slice(0, 51), ...rows.slice(52)].join('\n'), ['44 block.unclosed']],
    ['a block cut away, its closing left behind', edit(group('38.jpeg'), '---\n\n'), ['44 block.stray']],
    ['a text line that is only ---', edit(look, 'Pencil and crayon.\n---\nOn his paintings.'), ['28 block.outside']],
    ['a text line "--- and then"', edit(look, 'Pencil and crayon.\n--- and then'), ['19 block.unclosed', '27 block.unknown']],
    ['an image name after the note', edit(look, 'Pencil and crayon.\nextra.jpeg'), ['27 image.late']],
    ['label after note', edit('label: Apples, four times\nnote: Reproduce', 'note: Reproduce\nlabel: Apples, four times'), ['50 label.afterNote']],
    ['an orphan label between blocks', edit('\n--- group\n38.jpeg', '\nlabel: Orphan\n--- group\n38.jpeg'), ['44 block.outside']],
    ['two --- in a row: an empty block', edit('--- group\n6.jpeg', '--- group\n---\n--- group\n6.jpeg'), ['36 block.size']],
    ['a blank line before the first name is fine', edit('--- group\n6.jpeg', '--- group\n\n6.jpeg'), []],
  ];
  for (const [name, text, keys] of cases) assert.deepEqual(said(text), keys, name);
});

test('the five edits of the brief read clean; their usual slips say what is wrong', () => {
  // 1. move the Apples group above the Naples group
  const moved = CEZANNE.replace(group('38.jpeg'), '').replace(group('23.jpeg'), group('38.jpeg') + group('23.jpeg'));
  assert.deepEqual(said(moved), []);
  assert.equal(parsePage(moved).blocks[2].labels[0].text, 'Apples, four times');
  // 2. giardino joins fiori in a group labelled "Two gardens"
  const two = (block: string) => edit('--- image\nfiori.jpeg\n---\n\n--- image\ngiardino.jpeg\n---', block);
  assert.deepEqual(said(two('--- group\nfiori.jpeg\ngiardino.jpeg\nlabel: Two gardens\n---')), []);
  assert.deepEqual(said(two('--- image\nfiori.jpeg\ngiardino.jpeg\nlabel: Two gardens\n---')), ['82 block.size']);
  assert.deepEqual(said(two('--- group\nfiori.jpeg\ngiardino.jpeg\nlable: Two gardens\n---')), ['85 word.unknown']);
  assert.deepEqual(said(two('--- group\nfiori.jpeg\n---\n\ngiardino.jpeg\nlabel: Two gardens\n---')), ['86 block.outside']);
  assert.deepEqual(said(two('--- group\nfiori.jpeg\n\n--- image\ngiardino.jpeg\nlabel: Two gardens\n---')), ['82 block.unclosed']);
  // 3. a post-it beside "Colour and texture", with two paragraphs
  const colour = (text: string) => edit('label: Colour and texture\n', `label: Colour and texture\n${text}\n`);
  assert.deepEqual(said(colour('note: Colour first\nColour comes before the line.\n\nA second paragraph.')), []);
  assert.deepEqual(said(colour('Colour first\nColour comes before the line.')), ['42 label.text']);
  assert.deepEqual(said(colour('note:\nColour comes before the line.')), ['42 note.title']);
  assert.deepEqual(said(colour('note: Colour first\nresult: it worked')), ['43 word.unknown']);
  // 4. a typo in the Reproduce post-it
  assert.deepEqual(said(edit('how he builds', 'how he bilds')), []);
  // 5. a section "Studies on paper" at the end, then between the groups and the big images
  const studies = '--- section Studies on paper\ns1.jpeg\ns2.jpeg\ns3.jpeg\ns4.jpeg\n---\n';
  assert.deepEqual(said(CEZANNE + '\n' + studies), []);
  const between = edit('--- image\nmontagne.jpeg', studies + '\n--- image\nmontagne.jpeg');
  assert.deepEqual([said(between), parsePage(between).blocks[8].title], [[], 'Studies on paper']);
  assert.deepEqual(said(CEZANNE + '\n' + studies.replace('---\n', '')), ['102 block.unclosed']);
  assert.deepEqual(said(CEZANNE + '\n' + studies.replace(' Studies on paper', '')), ['102 section.title']);
  assert.deepEqual(said(edit('--- image\nmontagne.jpeg', studies.replace('---\n', '\n') + '--- image\nmontagne.jpeg') + '---\n'), ['76 block.unclosed', '107 block.stray']);
});

test('image lines: a name, an alt with colons, a hotlinked image and its size; the old hero and + forms say what to do now', () => {
  const [b] = parsePage('--- section Bits\na.png\nb.jpeg: Apples: four, on blue\nc.jpeg:\nhttps://x.org/d.png 1200x800: Far\n---').blocks;
  assert.deepEqual(b.images.map(({ file, alt, w, h }) => [file, alt, w, h]), [
    ['a.png', undefined, undefined, undefined],
    ['b.jpeg', 'Apples: four, on blue', undefined, undefined],
    ['c.jpeg', undefined, undefined, undefined],
    ['https://x.org/d.png', 'Far', 1200, 800], // a hotlinked draft image carries its size
  ]);
  const old = parsePage('--- section Bits\nhero a.png\numbrella.mp4 + umbrella-poster.png\nwide.png+wide-phone.png\n---').problems;
  assert.deepEqual(old.map((p) => `${p.line} ${p.key} ${p.args.file}`), ['2 image.hero a.png', '3 image.plus umbrella.mp4', '4 image.plus wide.png']);
  assert.match(message({ ...old[0], file: 'x' }).join('\n'), /hero: a\.png/);
  assert.match(message({ ...old[1], file: 'x' }).join('\n'), /umbrella\.png/);
});

test('the hero: field names images of the page, each once, with always as the only word before a name', () => {
  const page = (hero: string, draft = false) => `title: T\nhero: ${hero}\ndraft: ${draft}\n\n--- cover\na.png\n---\n\n--- image\nb.mp4\n---\n`;
  assert.deepEqual(said(page('a.png, always b.mp4')), []);
  assert.deepEqual(heroList('a.png, always b.mp4,'), [{ file: 'a.png', always: false }, { file: 'b.mp4', always: true }]);
  assert.deepEqual(said(page('a.pgn')), ['2 hero.file']);
  assert.match(message({ ...parsePage(page('a.pgn')).problems[0], file: 'x' }).join('\n'), /Forse intendevi "a\.png"\?/);
  assert.deepEqual(said(page('alway b.mp4')), ['2 hero.word']);
  assert.match(message({ ...parsePage(page('alway b.mp4')).problems[0], file: 'x' }).join('\n'), /Forse intendevi "always"\?/);
  assert.deepEqual(said(page('a.png, always a.png')), ['2 hero.twice']);
  assert.equal(parsePage(page('nothing.png', true)).problems[0].level, 'warn'); // a draft follows the usual rules
});

test('in a post-it: blank lines are paragraphs, a leading space makes any line text, links stay text', () => {
  const page = (text: string) => `title: T\ndraft: true\n\n--- image\na.png\nnote: Title\n${text}\n---\n`; // the text starts on line 7
  const p = parsePage(page('\nOne.\n\nTwo.\n result: it worked\n ---\nhttps://example.org\n'));
  assert.deepEqual(p.problems, []);
  assert.deepEqual(p.blocks[0].note?.text.map((l) => l.text), ['One.', '', 'Two.', 'result: it worked', '---', 'https://example.org']);
  assert.deepEqual(said(page('year: 2021')), ['7 head.late']);
  assert.deepEqual(said(page('note: Again')), ['7 note.twice']);
  assert.deepEqual(said(page('A <b>bold</b> word.')), ['7 text.html']);
});

test('the head: a link with its address below, a field twice, a capital, a field after the first block', () => {
  const head = 'title: T\ndraft: true\n';
  assert.deepEqual(parsePage(head + 'link: See the project\nhttps://e.org/x\n').link, { label: { text: 'See the project', line: 3 }, url: { text: 'https://e.org/x', line: 4 } });
  assert.deepEqual(said(head + 'link: See it\nyear: 2021\n'), ['3 link.url']);
  assert.deepEqual(said(head + 'link: https://e.org/x\n'), ['3 link.url']);
  assert.deepEqual(said(head + 'title: Again\n'), ['3 head.twice']);
  assert.deepEqual(said(head + 'order: 30\n'), ['3 head.order']); // the order is in content/ordine.txt now
  assert.deepEqual(said(head + 'role: identity\nwith: Someone\n'), ['3 head.credits', '4 head.credits']); // the credits are on the cover's label
  assert.deepEqual(said(head + 'Kind: Collage\n'), ['3 word.case']);
  assert.deepEqual(said(head + 'titel: X\n'), ['3 word.unknown']);
  assert.deepEqual(said(head + 'A sentence.\nAnother one.\n'), ['3 head.line']);
  assert.deepEqual(said(head + '--- cover\na.png\n---\n\nyear: 2021\n'), ['7 head.late']);
  assert.deepEqual(parsePage('﻿title: T\r\nkind: K\r\n').head, { title: { text: 'T', line: 1 }, kind: { text: 'K', line: 2 } });
});

test('blocks: an unknown type, a title where none goes, words out of place, lines that are not names', () => {
  const page = (block: string) => `title: T\ndraft: false\n\n--- cover\na.png\n---\n\n${block}\n`; // the block starts on line 8
  const cases: [string, string[]][] = [
    ['--- grup\nb.png\nc.png\n---', ['8 block.unknown']],
    ['--- group Apples\nb.png\nc.png\n---', ['8 block.title']],
    ['--- image\nb.png\nsheet:\nText.\n---', ['10 sheet.where']],
    ['--- cover\nb.png\nnote: Title\nText.\n---', ['10 note.cover']],
    ['--- section S\nb.png\nlabel: X\n---', ['10 section.label']],
    ['--- section S\nb.png\nnote: X\nText.\n---', ['10 section.note']],
    ['--- image\nb.png\nlabel: One\nlabel: Two\n---', ['11 label.twice']],
    ['--- image\nb.png\nlabel:One\n---', []],
    ['--- image\nb.png\nLabel: One\n---', ['10 word.case']],
    ['--- image\nb.png\nlabel: One\nTwo\nThree\n---', ['11 label.text']],
    ['--- image\nb.png\nlabel: One\nc.png\n---', ['11 image.late']],
    ['--- grid\nb.png\nlabel: One\n\nc.png: Alt\nlabel: Two: text\n\nd.png\nnote: Title\nText.\n---', []], // a label per image, gaps allowed
    ['--- grid\nlabel: One\nb.png\nc.png\n---', ['9 grid.label']],
    ['--- grid\nb.png\nlabel: One\nlabel: Two\nc.png\n---', ['11 label.twice']],
    ['--- image\nmy drawing.png\n---', ['9 image.line']],
    ['--- image\n- b.png\n---', ['9 image.line']],
  ];
  for (const [block, keys] of cases) assert.deepEqual(said(page(block)), keys, block);
});

test('page rules: errors when published, warnings in a draft, quiet while the structure is broken', () => {
  const page = (draft: boolean, blocks: string) => `title: T\ndraft: ${draft}\n\n${blocks}\n`; // blocks start on line 4
  const cover = '--- cover\na.png\n---\n';
  const cases: [string, string[]][] = [
    [cover + '--- group\nb.png\n---', ['7 block.size']],
    [cover + '--- group\nb.png\nc.png\nd.png\ne.png\nf.png\ng.png\nh.png\n---', ['7 block.size']],
    [cover + '--- grid\nb.png\n---', ['7 block.size']],
    [cover + '--- image\nb.png\nc.png\n---', ['7 block.size']],
    [cover + '--- section\nb.png\nc.png\nd.png\ne.png\n---', ['7 section.title']],
    [cover + '--- section S\nb.png\nc.png\nd.png\n---', ['7 block.size']], // fewer than 4: a group
    ['--- image\nb.png\n---\n' + cover, ['7 cover.first']],
    [cover + '--- cover\nb.png\n---', ['7 cover.twice']],
    [cover + '--- image\na.png\n---', ['8 image.twice']],
    [cover + '--- image\nb.png\nlabel: A <b>big</b> one\n---', ['9 text.html']],
  ];
  for (const [blocks, keys] of cases) {
    assert.deepEqual(said(page(false, blocks)), keys, blocks);
    assert.deepEqual(parsePage(page(true, blocks)).problems.map((p) => `${p.line} ${p.key} ${p.level}`), keys.map((k) => `${k} warn`), blocks);
  }
  assert.deepEqual(said(page(false, '--- image\nb.png\n---')), ['4 cover.none']);
  assert.deepEqual(said(page(true, '--- image\nb.png\n---')), []); // a draft may have no cover yet
  assert.deepEqual(said(page(false, cover + '--- group\nb.png\n---\n--- grup\nc.png\n---')), ['10 block.unknown']);
});
