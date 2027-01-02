// Every error of the validator on a file broken on purpose, with the message Ilaria will read (her real mistakes first).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { collect } from './collect.ts';
import { png, tree } from './fixture.ts';
import { message } from './messages.ts';
import type { Problem } from './problem.ts';
import { report } from './report.ts';

const MENU = 'projects/menu/progetto.txt';
const HEAD = 'title: Menu\nkind: Patterns\ntech: digital\npalette: platti\ndraft: false';
// lines 7-11 the cover, 13-15 and 17-19 two images
const BLOCKS = '--- cover\ncover.png\nsheet:\nA text.\n---\n\n--- image\na.png\n---\n\n--- image\nb.png\n---';
const page = (head = HEAD, blocks = BLOCKS) => `${head}\n\n${blocks}\n`;
const LABELS = readFileSync('content/labels.yaml', 'utf8');
const run = (over: Record<string, string | Buffer | null> = {}, strict = false) => collect(tree(over), strict);
const one = (ps: Problem[], key: string) => {
  const p = ps.find((x) => x.key === key);
  assert.ok(p, `no problem ${key} in ${ps.map((x) => x.key)}`);
  return p;
};
const say = (p: Problem) => message(p).join('\n');

test('a valid tree has no error', async () => {
  assert.deepEqual((await run()).filter((p) => p.level === 'error'), []);
});

// ---- her real mistakes
test('a mistake on the page reaches the report with its file and line; what the page names waits until it reads', async () => {
  const ps = await run({ [MENU]: page(HEAD, BLOCKS.replace('a.png', 'a.png\nlable: Apples').replace('b.png', 'nothing.png')) });
  const p = one(ps, 'word.unknown');
  assert.equal(p.file.endsWith('projects/menu/progetto.txt'), true);
  assert.equal(p.line, 15);
  assert.match(say(p), /Forse intendevi "label:"\?/);
  assert.equal(ps.some((x) => x.key === 'ref.file'), false); // nothing.png is checked once the page reads
});

test('colons, ampersands and quotes in a text are just text', async () => {
  const ps = await run({ [MENU]: page(HEAD + '\ncontext: Thesis: IED Torino & "friends"', BLOCKS.replace('A text.', 'Result: it worked, 3 < 4.')) });
  assert.deepEqual(ps.filter((p) => p.level === 'error'), []);
});

test('an unclosed quote in a YAML file: where it opens, and how to close it', async () => {
  const p = one(await run({ 'labels.yaml': LABELS.replace('back: Back to the table', 'back: "Back to the table') }), 'yaml.quote');
  assert.equal(p.file.endsWith('labels.yaml'), true);
  assert.equal(p.line, 22);
  assert.match(say(p), /Hai aperto delle virgolette/);
  assert.match(say(p), /back: "Back to the table"$/m);
});

test('a quote inside a quoted text', async () => {
  const p = one(await run({ 'labels.yaml': LABELS.replace('copy: Copy', 'copy: "Copy" it') }), 'yaml.quoteInside');
  assert.equal(p.line, 18);
  assert.match(say(p), /copy: '"Copy" it'/);
});

test('ombrellino02.png instead of ombrellino2.png: the folder listing and the right name', async () => {
  const files = Object.fromEntries([0, 1, 2, 3].map((n) => [`projects/menu/ombrellino${n}.png`, png(String(n))]));
  const names = ['ombrellino0.png', 'ombrellino1.png', 'ombrellino02.png', 'ombrellino3.png'].join('\n');
  const p = one(await run({ ...files, [MENU]: page(HEAD, `${BLOCKS}\n\n--- section Frames\n${names}\n---`) }), 'ref.file');
  assert.equal(p.line, 24);
  const text = say(p);
  assert.match(text, /Il file "ombrellino02.png" non è nella cartella del progetto\./);
  assert.match(text, /Nella cartella ci sono: .*ombrellino0\.png, ombrellino1\.png, ombrellino2\.png, ombrellino3\.png/);
  assert.match(text, /Forse intendevi "ombrellino2\.png"\?/);
});

test('a file that differs only by its capitals', async () => {
  const p = one(await run({ [MENU]: page(HEAD, BLOCKS.replace('cover.png', 'Cover.PNG')) }), 'ref.file');
  assert.match(say(p), /le maiuscole e le minuscole contano/);
  assert.match(say(p), /Scrivi il nome esatto:  cover\.png/);
});

test('a colon in a YAML value', async () => {
  const p = one(await run({ 'labels.yaml': LABELS.replace('copy: Copy', 'copy: Copy: now') }), 'yaml.colon');
  assert.equal(p.line, 18);
  assert.match(say(p), /Il testo contiene i due punti ":" e va messo tra virgolette\./);
  assert.match(say(p), /Scrivi così:  copy: "Copy: now"/);
});

test('an unknown palette gets a "did you mean" and the list', async () => {
  const p = one(await run({ [MENU]: page(HEAD.replace('platti', 'limonii')) }), 'ref.palette');
  assert.equal(p.line, 4);
  assert.match(say(p), /palette: "limonii" non esiste\./);
  assert.match(say(p), /Forse intendevi "limoni"\?/);
  assert.match(say(p), /Palette disponibili: verde, platti, limoni\./);
  assert.match(say(p), /palette di riserva \(verde\)/);
});

test('a HEIC photo', async () => {
  const p = one(await run({ 'projects/menu/IMG_2041.HEIC': png('h'), [MENU]: page(HEAD, BLOCKS.replace('b.png', 'IMG_2041.HEIC')) }), 'image.format');
  assert.equal(p.file.endsWith('projects/menu/IMG_2041.HEIC'), true);
  assert.match(say(p), /formato dell'iPhone che il sito non legge\./);
  assert.match(say(p), /Esportala in JPG \(qualità 85\)/);
});

test('more than 2 always across the published projects: the phone table has room for 2', async () => {
  const head = HEAD + '\nhero: always cover.png, always a.png';
  assert.deepEqual((await run({ [MENU]: page(head) })).filter((p) => p.key === 'hero.always'), []);
  const p = one(await run({ [MENU]: page(head + ', always b.png') }), 'hero.always');
  assert.equal(p.line, 6);
  assert.match(say(p), /Ci sono 3 immagini con always nei progetti pubblicati: menu: cover\.png, menu: a\.png, menu: b\.png\./);
});

test('content/ordine.txt: a project left out, a name with no folder, a name twice', async () => {
  const sea = { 'projects/sea/progetto.txt': page(HEAD.replace('Menu', 'Sea'), '--- cover\nc.png\nsheet:\nA text.\n---'), 'projects/sea/c.png': png('sea') };
  const missing = one(await run(sea), 'order.missing');
  assert.equal(missing.level, 'error');
  assert.match(say(missing), /Aggiungi questa riga nel punto della lista dove vuoi la sua card:  sea$/m);
  const draft = { ...sea, 'projects/sea/progetto.txt': sea['projects/sea/progetto.txt'].replace('draft: false', 'draft: true') };
  assert.equal(one(await run(draft), 'order.missing').level, 'warn');
  const ps = await run({ 'ordine.txt': 'Lab Notes\n\nmenuu\n_template\nLab Notes\nmenu\n' });
  const unknown = ps.filter((p) => p.key === 'order.unknown');
  assert.deepEqual(unknown.map((p) => p.line), [3, 4]);
  assert.match(say(unknown[0]), /Forse intendevi "menu"\?/);
  assert.equal(one(ps, 'order.twice').line, 5);
});

test('a picture in the folder that the page never names: an error when published, a warning in a draft', async () => {
  const forgotten = { 'projects/menu/forgotten.png': png('f') };
  assert.equal(one(await run(forgotten), 'image.unused').level, 'error');
  assert.equal(one(await run({ ...forgotten, [MENU]: page(HEAD.replace('draft: false', 'draft: true')) }), 'image.unused').level, 'warn');
});

test('placeholder texts warn, and --strict makes them errors', async () => {
  const over = { [MENU]: page(HEAD, BLOCKS.replace('A text.', 'bla bla ciao ciao')) };
  const p = one(await run(over), 'placeholder');
  assert.equal(p.level, 'warn');
  assert.equal(p.line, 10);
  assert.match(say(p), /Sembra un testo provvisorio: "bla bla ciao ciao"\./);
  assert.equal(one(await run(over, true), 'placeholder').level, 'error');
});

test('a duplicate upload', async () => {
  const ps = await run({ 'projects/menu/b.png': png('a') });
  assert.match(say(one(ps, 'image.duplicate')), /È uguale a/);
});

test('every message of the image guard has its words', () => {
  const args = { file: 'x.png', ext: '.tif', mb: 25, other: 'y.png', w: 800, h: 600, min: 1000, max: 6000, reason: 'bad', command: 'ffmpeg ...', posterCommand: 'ffmpeg ...' };
  for (const key of ['format', 'tooBig', 'gifTooBig', 'unreadable', 'duplicate', 'unused', 'small', 'huge']) {
    assert.doesNotMatch(say({ level: 'warn', file: 'x', key: `image.${key}`, args }), /^Problema /, key);
  }
  assert.match(say({ level: 'error', file: 'x', key: 'image.tooBig', args }), /Pesa 25 MB: troppo/);
});

// ---- the other classes of PIANO 3.5
test('a value not allowed: the possible ones are listed', async () => {
  const p = one(await run({ [MENU]: page(HEAD.replace('tech: digital', 'tech: digitale')) }), 'field.enum');
  assert.equal(p.line, 3);
  assert.match(say(p), /tech: "digitale" non è ammesso\./);
  assert.match(say(p), /Valori possibili: handmade, digital\./);
});

test('a missing required field and a wrong type', async () => {
  const missing = one(await run({ [MENU]: page(HEAD.replace('kind: Patterns\n', '')) }), 'field.missing');
  assert.match(say(missing), /Manca il campo "kind"/);
  const wrong = one(await run({ [MENU]: page(HEAD.replace('draft: false', 'draft: maybe')) }), 'field.type');
  assert.equal(wrong.line, 5);
  assert.match(say(wrong), /dovrebbe essere true oppure false/);
});

test('the sloppy YAML cases: indentation, a missing space after the colon', async () => {
  const items = 'items:\n  - { kind: work, from: 2023, title: A, where: X }\n   - { kind: study, from: 2019, title: B, where: Y }';
  assert.equal(one(await run({ 'timeline.yaml': items }), 'yaml.indent').line, 3);
  assert.match(say(one(await run({ 'labels.yaml': 'navWork:Work' }), 'yaml.notMap')), /ci vuole uno spazio/);
});

test('a project folder without progetto.txt, two folders with the same address', async () => {
  assert.match(say(one(await run({ 'projects/empty/photo.png': png('e') }), 'project.noPage')), /non contiene il file progetto\.txt/);
  const ps = await run({ 'projects/Caffè/progetto.txt': project('Caffè'), 'projects/Caffe/progetto.txt': project('Caffe') });
  assert.match(say(one(ps, 'slug.collision')), /lo stesso indirizzo \(\/work\/caffe\/\)/);
});
function project(title: string) {
  return page(HEAD.replace('Menu', title), '--- cover\nc.png\nsheet:\nA text.\n---');
}

test('a draft may be unfinished (warnings), a published project may not (errors)', async () => {
  const bare = 'title: T\nkind: K\ntech: digital\npalette: platti\ndraft: DRAFT\n';
  const ps = await run({ [MENU]: bare.replace('DRAFT', 'false') });
  assert.equal(one(ps, 'cover.none').level, 'error');
  assert.equal(one(ps, 'text.missing').level, 'error');
  const draft = await run({ [MENU]: bare.replace('DRAFT', 'true') });
  assert.equal(draft.some((p) => p.key === 'cover.none'), false); // a draft may have no cover yet
  assert.equal(one(draft, 'text.missing').level, 'warn');
});

test('hotlinked images: not in a published project, with their size in a draft', async () => {
  const url = (size: string) => BLOCKS.replace('b.png', `https://x.org/a.png${size}`);
  assert.match(say(one(await run({ [MENU]: page(HEAD, url('')) }), 'url.remote')), /indirizzo internet/);
  const draft = HEAD.replace('draft: false', 'draft: true');
  assert.match(say(one(await run({ [MENU]: page(draft, url('')) }), 'url.size')), /https:\/\/\.\.\.\/immagine\.png 1200x800/);
  assert.deepEqual((await run({ [MENU]: page(draft, url(' 1200x800')) })).filter((p) => p.level === 'error'), []);
});

test('a video takes as poster the image with its name, which the page does not name; a GIF over 1 MB comes with the ffmpeg command', async () => {
  const video = { 'projects/menu/v.mp4': png('v'), 'projects/menu/b.png': null, [MENU]: page(HEAD, BLOCKS.replace('b.png', 'v.mp4')) };
  assert.match(say(one(await run(video), 'video.poster')), /Carica nella stessa cartella  v\.png/);
  assert.deepEqual((await run({ ...video, 'projects/menu/v.png': png('vp') })).filter((p) => p.level === 'error'), []);
  const gif = Buffer.concat([Buffer.from('GIF89a'), Buffer.alloc(1.2 * 1024 * 1024)]);
  const g = one(await run({ 'projects/menu/big.gif': gif, [MENU]: page(HEAD, BLOCKS.replace('b.png', 'big.gif')) }), 'image.gifTooBig');
  assert.match(say(g), /ffmpeg -i ".*big\.gif" -an/);
});

test('links: only https, mailto, #section and project:', async () => {
  assert.match(say(one(await run({ [MENU]: page(HEAD, BLOCKS.replace('A text.', 'See [here](http://old.org).')) }), 'link.scheme')), /Scrivi https:\/\/ al posto di http:\/\//);
  assert.match(say(one(await run({ [MENU]: page(HEAD, BLOCKS.replace('A text.', 'See [it](project:nothing).')) }), 'ref.project')), /Il progetto "nothing" non esiste/);
});

test('timeline: two current jobs, an unknown project, a "from" that is not a year', async () => {
  const items = '  - { kind: work, from: 2023, title: A, where: X }\n  - { kind: work, from: 2024, title: B, where: Y, project: nothing }\n  - { kind: study, from: May, to: 2020, title: C, where: Z }';
  const ps = await run({ 'timeline.yaml': `items:\n${items}\n` });
  assert.match(say(one(ps, 'timeline.now')), /Più di un lavoro è senza "to".*: A, B/);
  assert.equal(one(ps, 'timeline.now').line, 3);
  assert.match(say(one(ps, 'ref.project')), /Il progetto "nothing" non esiste/);
  assert.match(say(one(ps, 'field.year')), /Scrivi l'anno con 4 cifre/);
});

test('a label with a token the site does not know', async () => {
  const labels = readFileSync('content/labels.yaml', 'utf8').replace('copy: Copy', 'copy: "Copy {oops}"');
  assert.match(say(one(await run({ 'labels.yaml': labels }), 'token.unknown')), /c'è \{oops\}/);
});

test('palette contrast: both colours, the value and what to change (Arduino as it was)', async () => {
  const arduino = '{"name":"arduino","bg":"#008184","on":"#FBFAF7","a1":"#F3C75F","mark":"#F3C75F","dark":true}';
  const palettes = `{"palettes":[\n${arduino},\n{"name":"platti","bg":"#F093B5","on":"#1F1C1A","a1":"#265649","mark":"#265649"},\n{"name":"verde","bg":"#2B6A56","on":"#FBFAF7","a1":"#F093B5","mark":"#FBFAF7","dark":true}]}`;
  const ps = (await run({ 'palettes.json': palettes })).filter((p) => p.key === 'palette.contrast');
  const on = ps.find((p) => p.args.field === 'on')!;
  assert.equal(on.line, 2);
  assert.match(say(on), /#FBFAF7 sul fondo #008184 ha un contrasto di 4,498, ne servono almeno 4,5\./);
  assert.match(say(on), /Prova con #/);
  assert.match(say(ps.find((p) => p.args.field === 'mark')!), /contrasto di 2,939, ne servono almeno 3\./);
});

test('the reporter: GitHub annotations with the line, and the Markdown comment', async () => {
  const lines: string[] = [];
  const log = console.log;
  console.log = (s: string) => void lines.push(String(s));
  const file = `${tmpdir()}/check-report-test.md`;
  Object.assign(process.env, { GITHUB_ACTIONS: 'true', CHECK_REPORT: file });
  try {
    const ps = await run({ [MENU]: page(HEAD.replace('platti', 'limonii')) });
    assert.equal(report(ps).errors, 1);
  } finally {
    console.log = log;
    delete process.env.GITHUB_ACTIONS;
    delete process.env.CHECK_REPORT;
  }
  const annotation = lines.find((l) => l.startsWith('::error '))!;
  assert.match(annotation, /^::error file=[^,]*projects\/menu\/progetto\.txt,line=4,title=Da correggere::palette: "limonii" non esiste\./);
  assert.match(annotation, /%0A/); // newlines are escaped
  const md2 = readFileSync(file, 'utf8');
  assert.match(md2, /## Il sito non è stato aggiornato/);
  assert.match(md2, /riga 4/);
  assert.match(md2, /Forse intendevi "limoni"\?/);
  assert.match(lines.join('\n'), /1 errore e \d+ avvis(i|o)\. Il sito non si pubblica finché ci sono errori\./);
});

test('the project template is valid once its pictures are real', async () => {
  const template = readFileSync('content/projects/_template/progetto.txt', 'utf8');
  const names = ['copertina', 'lavoro1', 'lavoro2', 'lavoro3', 'lavoro4', 'lavoro5', 'schizzo1', 'schizzo2', 'schizzo3', 'schizzo4'];
  const pictures = Object.fromEntries(names.map((f, i) => [`projects/modello/TODO-${f}.jpg`, png(`t${i}`)]));
  const ps = await run({ 'projects/modello/progetto.txt': template, ...pictures });
  assert.deepEqual(ps.filter((p) => p.level === 'error'), []);
  assert.equal(ps.filter((p) => p.key === 'placeholder').length >= 5, true); // every TODO is flagged until it is replaced
});
