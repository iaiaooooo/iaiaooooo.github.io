// The words for the problems of a project page (progetto.txt, read by page.ts): what is wrong, how to fix it, an example to copy.
import type { Problem } from './problem.ts';

const q = (s: unknown) => `"${s}"`;
const didYouMean = (s: unknown) => (s ? [`Forse intendevi ${q(`${s}:`)}?`] : []);
const TEXT = 'Se invece è una riga del testo, metti uno spazio all\'inizio della riga.';
const FIELDS = 'title:, kind:, tech:, palette:, year:, context:, boards:, hero:, draft:, link:';

function size(type: unknown, n: number) {
  if (!n) return [`Il blocco  --- ${type}  non ha immagini.`, `Scrivi i nomi dei file sotto  --- ${type}, uno per riga.`];
  if (type === 'section') return [`Una sezione ha almeno 4 immagini, qui ${n === 1 ? 'ce n\'è una' : `ce ne sono ${n}`}.`, 'Con meno immagini scrivi  --- group  (da 2 a 6) al posto di  --- section Titolo, oppure  --- image  per una sola. Il titolo può diventare il cartellino:  label: Titolo'];
  if (type === 'group') return [`Un gruppo ha da 2 a 6 immagini, qui ${n === 1 ? 'ce n\'è una' : `ce ne sono ${n}`}.`, n > 6 ? 'Dividile in due gruppi, oppure usa una sezione:  --- section Titolo' : 'Per un\'immagine da sola scrivi  --- image  al posto di  --- group.'];
  if (type === 'grid') return ['Una griglia ha almeno 2 immagini, qui ce n\'è una.', 'Per un\'immagine da sola scrivi  --- image  al posto di  --- grid.'];
  return [`Il blocco  --- ${type}  ha ${n} immagini, ma ne vuole una sola.`, type === 'image' ? 'Per metterle insieme scrivi  --- group  al posto di  --- image.' : 'Le altre mettile nei blocchi sotto:  --- image  per una sola,  --- group  per 2-6.'];
}

export function pageMessage(p: Problem): string[] | undefined {
  const a = p.args;
  switch (p.key) {
    case 'head.line':
      return [`Questa riga non è un campo: ${q(a.text)}.`, 'In cima al file vanno solo i campi del progetto, uno per riga, come  title: Cézanne. Le immagini e i testi vanno nei blocchi, a partire da  --- cover.'];
    case 'head.order':
      return ['order: non serve più: l\'ordine dei progetti è in content/ordine.txt.', 'Togli questa riga, e se vuoi spostare il progetto, sposta il nome della sua cartella in content/ordine.txt.'];
    case 'head.credits':
      return [`${a.word}: non serve più: chi ha fatto cosa va sul cartellino sotto la copertina.`, 'Togli questa riga e scrivi nel blocco  --- cover, dopo l\'immagine, una riga  label:  per ogni voce, nella forma Ruolo: Nome. Per esempio:', '  label: Art direction: Nome Cognome'];
    case 'head.twice':
      return [`Il campo ${q(`${a.word}:`)} è già scritto alla riga ${a.first}. Tieni una riga sola.`];
    case 'head.late':
      return [`${q(`${a.word}:`)} è un campo del progetto e va in cima al file, prima di  --- cover. Spostalo lassù.`, TEXT];
    case 'link.url':
      return /^https?:/.test(String(a.label))
        ? ['Scrivi prima il testo del link, e l\'indirizzo sulla riga sotto:', '  link: See the full project', `  ${a.label}`]
        : [`Manca l'indirizzo del link: va sulla riga subito sotto  link: ${a.label}`, 'Per esempio:', `  link: ${a.label || 'See the full project'}`, '  https://www.behance.net/...'];
    case 'word.unknown':
      if (a.where === 'text') return [`La riga comincia con ${q(`${a.word}:`)} e viene letta come una parola del formato, che però non esiste.`, ...didYouMean(a.suggestion), 'Se è una riga del testo, metti uno spazio all\'inizio della riga, oppure comincia con la maiuscola.'];
      return [`La parola ${q(`${a.word}:`)} non esiste.`, ...didYouMean(a.suggestion), a.where === 'head' ? `In cima al file si scrivono solo: ${FIELDS}. Se era una nota per te, scrivila dopo un # (diventa un commento).` : 'Dentro un blocco, dopo le immagini, si scrivono solo  label:  e  note: Titolo  (e  sheet:  nella copertina).'];
    case 'word.case':
      return [`Le parole come ${q(`${a.word}:`)} si scrivono tutte in minuscolo.`, `Scrivi così:  ${a.fix}`];

    case 'block.unknown':
      return [`Il blocco  --- ${a.word}  non esiste.`, ...(a.suggestion ? [`Forse intendevi  --- ${a.suggestion}?`] : []), 'I blocchi sono:  --- cover,  --- image,  --- group,  --- grid  e  --- section Titolo.'];
    case 'block.title':
      return [`Dopo  --- ${a.type}  non si scrive altro: solo una sezione ha il titolo sulla stessa riga (--- section Mockups).`, a.type === 'cover' ? 'L\'immagine va sulla riga sotto.' : `Le immagini vanno sulle righe sotto. Per un cartellino scrivi, dopo le immagini:  label: ${a.title}`];
    case 'block.unclosed':
      return [`Il blocco  --- ${a.type}  che comincia qui non è chiuso: manca una riga  ---  sola ${a.before ? `prima di  ${a.before}  (riga ${a.at})` : 'alla fine del file'}.`, 'Ogni blocco finisce con una riga di tre trattini:  ---'];
    case 'block.stray':
      return ['Questa riga  ---  non chiude niente: il blocco sopra è già chiuso. Toglila.', 'Se volevi aprire un blocco, scrivi anche il tipo, per esempio  --- image'];
    case 'block.outside':
      return [
        `Questa riga è fuori da un blocco: ${q(a.text)}.`, 'Ogni blocco comincia con una riga  --- tipo  e finisce con una riga  ---  sola. Forse:',
        '- manca la riga  --- image  (o  --- group) sopra;', '- è un pezzo rimasto indietro quando hai spostato un blocco;', '- una riga  ---  dentro un post-it ha chiuso il blocco prima del tempo.',
      ];
    case 'block.size':
      return size(a.type, Number(a.count));

    case 'image.line':
      if (/^[-*]\s/.test(String(a.text))) return ['Le immagini si scrivono una per riga, solo il nome, senza il trattino davanti.', `Scrivi così:  ${String(a.text).slice(1).trim()}`];
      if (a.spaces) return [`${q(a.text)}: il nome del file ha degli spazi, e qui non si può usare.`, 'Rinomina il file senza spazi (per esempio  mio-disegno.jpeg), caricalo di nuovo e scrivi qui il nome nuovo.'];
      return [`Questa riga non è il nome di un'immagine: ${q(a.text)}.`, 'Sotto  --- tipo  vanno i nomi dei file, uno per riga; poi, se servono,  label:  e  note: Titolo.', 'Se è il testo di un post-it, scrivi prima il titolo:  note: Il mio titolo'];
    case 'image.hero':
      return ['"hero" davanti al nome di un\'immagine non si usa più.', `Scrivi solo  ${a.file}  in questa riga, e il nome nel campo hero: in cima al file, per esempio  hero: ${a.file}`];
    case 'image.plus':
      return ['Il " + " dopo il nome di un video non si usa più: il poster è l\'immagine con lo stesso nome del video.', `Scrivi solo  ${a.file}  e carica nella cartella ${String(a.file).replace(/\.\w+$/, '.png')} (o .jpg).`];
    case 'image.gap':
      return ['Tra i nomi delle immagini c\'è una riga vuota: le immagini di un blocco vanno di fila. Togli la riga vuota sopra.', 'Se volevi un blocco nuovo, chiudi questo con una riga  ---  e apri il nuovo con  --- image'];
    case 'image.late':
      return [`${q(a.text)} è il nome di un'immagine, ma viene dopo  label:  o dentro un post-it.`, 'Le immagini vanno in cima al blocco, subito sotto  --- tipo: sposta la riga lassù. Se hai spostato un blocco, forse è un pezzo rimasto indietro.'];
    case 'image.twice':
      return [`L'immagine ${q(a.file)} è già nominata alla riga ${a.first}: ogni immagine si usa una volta sola.`, 'Cancella una delle due righe.'];

    case 'label.text':
      return ['Dopo  label:  può venire solo  note: Titolo  (un post-it) oppure la riga  ---  che chiude il blocco.', 'Il testo del cartellino va sulla stessa riga:  label: Apples, four times', 'Se questa riga è il testo di un post-it, scrivi prima il titolo:  note: Il mio titolo'];
    case 'label.afterNote':
      return ['label:  va prima di  note:. Dentro un blocco l\'ordine è: le immagini, poi  label:, poi  note: Titolo  con il suo testo.', 'Sposta questa riga sopra  note:.', TEXT];
    case 'label.twice':
      return [`Qui c'è già un  label:  (riga ${a.first}): sotto un'immagine o un gruppo ce n'è uno solo.`, 'Più righe  label:  si scrivono solo nella copertina, una per ogni credit.'];
    case 'grid.label':
      return ['In una griglia ogni  label:  va sotto la sua immagine, e qui sopra non c\'è ancora un\'immagine.', 'Per esempio:', '  balengu.gif', '  label: Balengu: odd, silly'];
    case 'note.title':
      return ['Un post-it ha bisogno del titolo, sulla stessa riga.', 'Scrivi così:  note: Reproduce'];
    case 'note.cover':
      return ['Accanto alla copertina il testo va sempre su un foglio di carta: scrivi  sheet:  al posto di  note:.', ...(a.title ? ['Il titolo può diventare la prima riga del testo:', '  sheet:', `  ${a.title}`] : [])];
    case 'note.twice':
      return [`In questo blocco c'è già un post-it o un foglio (riga ${a.first}): ce n'è uno solo per blocco.`, 'Per un altro post-it apri un altro blocco.', TEXT];
    case 'sheet.where':
      return ['sheet:  (il foglio di carta senza titolo) si usa solo nella copertina,  --- cover.', 'Qui scrivi un post-it con il titolo:  note: Il mio titolo'];
    case 'section.title':
      return ['Una sezione ha bisogno del titolo, sulla stessa riga.', 'Scrivi così:  --- section Mockups'];
    case 'section.label':
      return ['Una sezione non ha il cartellino: il suo titolo è già sulla riga  --- section Titolo. Togli questa riga.'];
    case 'section.note':
      return ['Una sezione non ha post-it. Togli  note:  e il suo testo, oppure mettili in un blocco  --- group  o  --- image.'];
    case 'hero.word':
      return [`Nel campo hero: c'è ${q(a.word)} prima del nome di un'immagine, e il sito non lo conosce.`, ...(a.suggestion ? [`Forse intendevi ${q(a.suggestion)}?`] : []), 'Ogni voce è il nome di un\'immagine, oppure always e il nome, separate da una virgola:  hero: ombrellino2.png, always videoombrellino.mp4'];
    case 'hero.file':
      return [`${q(a.file)} è nel campo hero:, ma non è un'immagine di questa pagina.`, ...(a.suggestion ? [`Forse intendevi ${q(a.suggestion)}?`] : []), 'Nel campo hero: vanno solo i nomi delle immagini scritte nei blocchi qui sotto.'];
    case 'hero.twice':
      return [`${q(a.file)} è scritto due volte nel campo hero:. Tienine uno solo.`];
    case 'text.html':
      return ['Il sito non usa l\'HTML: si vedrebbero i simboli < >.', 'Scrivi  **parola**  per il grassetto e  *parola*  per il corsivo; per andare a capo, vai a capo.'];

    case 'cover.none':
      return ['Il progetto non ha la copertina. Il primo blocco è la copertina, con la sua immagine e il suo testo. Per esempio:', '  --- cover', '  cezanne.jpeg', '  sheet:', '  Copying first, then letting go.', '  A study of his paintings.', '  ---'];
    case 'cover.first':
      return ['La copertina deve essere il primo blocco.', `Sposta il blocco  --- cover, fino alla sua riga  ---, sopra la riga ${a.first}.`];
    case 'cover.twice':
      return [`C'è già una copertina alla riga ${a.first}: ce n'è una sola.`, 'Per un\'altra immagine grande scrivi  --- image  al posto di  --- cover.'];
    default:
      return undefined;
  }
}
