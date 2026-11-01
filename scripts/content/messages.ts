// The words of every problem, in plain Italian: what is wrong, how to fix it, an example to copy. No technical terms.
import type { Problem } from './problem.ts';
import { mediaMessage } from './messages-media.ts';
import { pageMessage } from './messages-page.ts';

export const q = (s: unknown) => `"${s}"`;
const list = (a: unknown) => (a as string[]).join(', ');
const last = (field: unknown) => String(field).split('.').pop()!.replace(/\[\d+\]/g, '');
const TYPE: Record<string, string> = { string: 'un testo', number: 'un numero', boolean: 'true oppure false', array: 'un elenco', object: 'un gruppo di campi' };
const EXAMPLE: Record<string, string> = {
  title: 'title: Caffè Platti', kind: 'kind: Rebranding & packaging', tech: 'tech: handmade, digital', draft: 'draft: false',
  file: 'file: foto.png', label: 'label: See the full project', url: 'url: "https://www.behance.net/..."', palette: 'palette: platti',
};
const didYouMean = (s: unknown) => (s ? [`Forse intendevi ${q(s)}?`] : []);

// "context: Thesis: IED Torino" -> `context: "Thesis: IED Torino"`
function quoted(text: unknown, quote: '"' | "'") {
  const m = /^(\s*[\w-]+):\s+(.*)$/.exec(String(text ?? ''));
  if (!m) return undefined;
  const v = quote === '"' ? m[2].replace(/"/g, '\\"') : m[2].replace(/'/g, "''");
  return `${m[1]}: ${quote}${v}${quote}`;
}

export function message(p: Problem): string[] {
  const a = p.args;
  switch (p.key) {
    case 'yaml.colon':
      return ['Il testo contiene i due punti ":" e va messo tra virgolette.', ...(quoted(a.text, '"') ? [`Scrivi così:  ${quoted(a.text, '"')}`] : ['Metti tra virgolette il testo che contiene i due punti: "Esempio: così".'])];
    case 'yaml.quote':
      return ['Hai aperto delle virgolette " ma non le hai chiuse.', `Riga: ${a.text}`, `Aggiungi le virgolette di chiusura alla fine del testo:  ${a.text}"`];
    case 'yaml.quoteInside':
      return ['Dopo le virgolette c\'è altro testo, e il file non lo capisce.', ...(quoted(a.text, "'") ? [`Se il testo contiene delle virgolette, mettilo tutto tra apici singoli:  ${quoted(a.text, "'")}`] : ['Se il testo contiene delle virgolette, mettilo tutto tra apici singoli: \'Il "mio" testo\'.'])];
    case 'yaml.indent':
      return ['Gli spazi all\'inizio della riga non sono allineati.', 'Gli elementi di un elenco iniziano tutti nella stessa colonna, e si usano solo spazi (mai il tasto Tab). Per esempio:', '  socials:', '    - { id: instagram, label: Instagram, url: "https://..." }', '    - { id: behance, label: Behance, url: "https://..." }'];
    case 'yaml.duplicate':
      return [`Il campo ${q(a.key)} compare due volte. Tieni una riga sola.`];
    case 'yaml.start':
      return ['Un testo non può cominciare con simboli come @ % * & ! o `.', 'Mettilo tra virgolette:  campo: "il tuo testo"'];
    case 'yaml.notMap':
      return ['La riga non ha la forma "campo: valore".', 'Dopo i due punti ci vuole uno spazio ("title: Menù", non "title:Menù").'];
    case 'yaml.other':
      return ['Il file non si legge: c\'è un errore di scrittura vicino a questa riga.', 'Controlla virgolette, due punti e spazi. Se non lo trovi, scrivi a Luca.'];
    case 'json.syntax':
      return ['Il file non si legge. Controlla le virgole, le virgolette e le parentesi graffe { }.', `Dettaglio per Luca: ${a.detail}`];
    case 'frontmatter.missing':
      return ['Il file deve cominciare con una riga di tre trattini ---, poi i campi, poi di nuovo ---.', 'Se non sai come rimetterlo a posto, scrivi a Luca.'];
    case 'frontmatter.unclosed':
      return ['Manca la seconda riga di tre trattini --- che chiude i campi in alto.', 'Mettila dopo l\'ultimo campo, prima del testo.'];

    case 'field.missing':
      return [`Manca il campo ${q(a.field)}.`, `Aggiungi una riga così:  ${EXAMPLE[last(a.field)] ?? `${last(a.field)}: ...`}`];
    case 'field.empty':
      return [`Il campo ${q(a.field)} è vuoto. Scrivi qualcosa dopo i due punti.`, ...(EXAMPLE[last(a.field)] ? [`Per esempio:  ${EXAMPLE[last(a.field)]}`] : [])];
    case 'field.unknown':
      return [`Il campo ${q(a.field)} non esiste.`, ...didYouMean(a.suggestion), ...((a.allowed as string[]).length ? [`Campi possibili qui: ${list(a.allowed)}.`] : []), 'Se era una nota per te, scrivila dopo un # (diventa un commento) oppure toglila.'];
    case 'field.type':
      return [`Il campo ${q(a.field)} dovrebbe essere ${TYPE[a.expected as string] ?? a.expected}, ma c'è ${TYPE[a.got as string] ?? a.got}.`, ...(EXAMPLE[last(a.field)] ? [`Scrivi così:  ${EXAMPLE[last(a.field)]}`] : [])];
    case 'field.enum':
      return [`${a.field}: ${q(a.value)} non è ammesso.`, `Valori possibili: ${list(a.allowed)}.`, ...didYouMean(a.suggestion), ...(EXAMPLE[last(a.field)] ? [`Scrivi così:  ${EXAMPLE[last(a.field)]}`] : [])];
    case 'field.color':
      return [`Il colore ${q(a.value)} non è scritto nel formato giusto.`, 'Servono il cancelletto e 6 cifre, tra virgolette, per esempio "#F093B5" (oppure "paper" o "ink").'];
    case 'field.year':
      return [`${a.field}: ${q(a.value)} non contiene un anno.`, `Scrivi l'anno con 4 cifre, per esempio ${a.field}: 2023. Per date scritte a mano (come "May 2023 – Present") usa il campo when:.`];
    case 'field.duplicate':
      return [`${q(a.value)} è scritto due volte in ${a.field}. Tienine uno solo.`];
    case 'field.invalid':
      return [`Il campo ${q(a.field)} non è scritto bene (${a.detail}). Guarda l'esempio nel modello _template.`];

    case 'project.noPage':
      return [`La cartella ${q(a.folder)} non contiene il file progetto.txt, quindi il sito non vede il progetto.`, 'Copia content/projects/_template/progetto.txt dentro la cartella e compilalo.'];
    case 'slug.empty':
      return [`Dal nome della cartella ${q(a.folder)} non si può ricavare un indirizzo (servono lettere o numeri).`, 'Dai alla cartella un nome come "caffe-platti".'];
    case 'slug.collision':
      return [`Le cartelle ${q(a.folder)} e ${q(a.other)} darebbero lo stesso indirizzo (/work/${a.slug}/).`, 'Cambia il nome di una delle due.'];
    case 'slug.changed':
      return [`L'indirizzo di questo progetto sarà /work/${a.slug}/, ricavato dal nome della cartella ${q(a.folder)}.`, 'Va bene così, ma poi non cambiare il nome della cartella: cambierebbe anche l\'indirizzo.'];

    case 'ref.file': {
      const where = a.dir ? `nella cartella ${a.dir}` : 'nella cartella del progetto';
      const files = a.files as string[];
      if (a.caseOnly) return [`Il file ${q(a.file)} si chiama in realtà ${q(a.near)}: le maiuscole e le minuscole contano.`, `Scrivi il nome esatto:  ${a.near}`];
      return [
        `Il file ${q(a.file)} non è ${where}.`,
        files.length ? `Nella cartella ci sono: ${list(files.slice(0, 12))}${files.length > 12 ? ' e altri' : ''}.` : 'Nella cartella non ci sono immagini.',
        ...didYouMean(a.near),
        'Se manca davvero, caricalo nella stessa cartella.',
      ];
    }
    case 'ref.palette':
      return [`palette: ${q(a.value)} non esiste.`, ...didYouMean(a.suggestion), `Palette disponibili: ${list(a.allowed)}.`, ...(a.default ? [`Oppure togli la riga: il progetto userà la palette di riserva (${a.default}).`] : [])];
    case 'ref.project':
      return [`Il progetto ${q(a.value)} non esiste (campo ${a.field}).`, ...didYouMean(a.suggestion), `Progetti: ${list(a.allowed)}.`, 'Si scrive il nome della cartella del progetto.'];
    case 'ref.draftLink':
      return [`Si collega il progetto ${q(a.value)}, che è ancora una bozza: sul sito pubblicato il link non ci sarà (resta solo il testo).`];
    case 'ref.social':
      return [`path.story.social: ${q(a.value)} non è tra i social.`, `Valori possibili: ${list(a.allowed)}.`];
    case 'url.remote':
      return [`L'immagine ${q(a.file)} è un indirizzo internet. Nei progetti pubblicati servono file caricati nella cartella.`, 'Scarica l\'immagine, caricala nella cartella del progetto e scrivi solo il nome del file.'];
    case 'url.size':
      return [`Un'immagine con un indirizzo internet (ammessa solo nelle bozze) ha bisogno delle misure.`, 'Scrivi la larghezza e l\'altezza dopo l\'indirizzo:  https://.../immagine.png 1200x800'];
    case 'video.poster':
      return [`Il video ${q(a.file)} ha bisogno della sua immagine di copertina, il poster: un fotogramma del video, con lo stesso nome.`, `Carica nella stessa cartella  ${a.poster}  (va bene anche .jpg).`];
    case 'link.scheme':
      return [`Il link ${q(a.href)} non è ammesso (${a.field}).`, 'Si possono usare solo: https://... , mailto:... , #sezione (per esempio #path) e project:nome-cartella.', ...(String(a.href).startsWith('http://') ? ['Scrivi https:// al posto di http://.'] : [])];
    case 'email.bad':
      return [`${q(a.value)} non sembra un indirizzo email. Scrivi così:  email: nome@dominio.it`];
    case 'token.unknown':
      return [`Nel testo di ${q(a.field)} c'è {${a.token}}, che il sito non conosce.`, (a.allowed as string[]).length ? `In questo testo si può usare solo: ${(a.allowed as string[]).map((t) => `{${t}}`).join(', ')}.` : 'In questo testo non si usano le parentesi graffe: toglile.'];
    case 'timeline.now':
      return [`Più di un lavoro è senza "to", cioè "in corso": ${list(a.titles)}.`, 'Può essercene uno solo. Negli altri scrivi l\'anno di fine, per esempio  to: 2025'];
    case 'timeline.see':
      return ['see: ha bisogno di un solo link: project: (una cartella di progetto) oppure url: (un indirizzo https).', 'Per esempio:  see: { label: See the project, project: caffe-platti }'];
    case 'palette.duplicate':
      return [`Ci sono due palette con il nome ${q(a.name)}. Ogni nome si usa una volta sola.`];
    case 'palette.missing':
      return [`Nessuna palette scelta: il progetto userà la palette di riserva${a.default ? ` (${a.default})` : ''}.`, `Aggiungi una riga come  palette: ${(a.allowed as string[])[0] ?? 'platti'}  con uno di questi nomi: ${list(a.allowed)}.`];
    case 'text.missing':
      return ['Il progetto non ha nessun testo.', 'Nella copertina, sotto l\'immagine, scrivi  sheet:  e il testo sotto (il foglio di carta), oppure  note: Titolo  per un post-it.'];
    case 'credits.year':
      return [`${q(a.text)} comincia con un anno: l'anno non va sul cartellino dei credits.`, 'Scrivilo nel campo  year: 2022  in cima al file: compare nella riga sopra il titolo, accanto al tipo di lavoro.', ...(/^\d{4}$/.test(String(a.text)) ? [] : ['Il resto della riga, per chi o dove, va nel campo  context:'])];
    case 'check.long':
      return [`Questa lista di spunte ha ${a.count} righe: su un post-it ne stanno bene al massimo 5.`, 'Si pubblica lo stesso, ma prova ad accorciarla o a dividerla tra due note.'];
    case 'hero.always':
      return [`Ci sono ${a.count} immagini con always nei progetti pubblicati: ${list(a.items)}.`, 'Sul telefono il tavolo della home ne tiene 2: togli always da quelle in più. Restano sul tavolo, ma escono a caso.'];
    case 'order.missing':
      return [`Il progetto ${q(a.folder)} non è in content/ordine.txt: per ora la sua card va in fondo, dopo le altre.`, `Aggiungi questa riga nel punto della lista dove vuoi la sua card:  ${a.folder}`];
    case 'order.unknown':
      return [`In content/ordine.txt c'è ${q(a.name)}, ma in content/projects non c'è una cartella con questo nome.`, ...didYouMean(a.suggestion), 'Scrivi il nome della cartella esattamente com\'è, oppure togli la riga.'];
    case 'order.twice':
      return [`${q(a.name)} è già nella lista alla riga ${a.first}: ogni progetto si scrive una volta sola.`, 'Cancella una delle due righe.'];
    case 'alt.missing':
      return [a.total === 1 ? 'L\'immagine non ha una descrizione.' : a.count === a.total ? `Nessuna delle ${a.total} immagini ha una descrizione.` : `${a.count} immagini su ${a.total} non hanno una descrizione.`, 'Si pubblica lo stesso, ma chi non vede lo schermo sentirà solo "Titolo, immagine 2 di 5".', 'Scrivila dopo il nome del file e i due punti:  foto.png: Quattro scatole su un tavolo rosa'];
    case 'prose.unsupported':
      return [a.kind === 'list' ? 'Il sito non fa gli elenchi numerati: si vedrebbe il numero iniziale.' : a.kind === 'image' ? 'Il sito non mostra immagini dentro il testo: mettile in un blocco, come  --- image.' : 'Il sito non usa HTML: si vedrebbero i simboli < >.', a.kind === 'list' ? 'Comincia la riga con - e uno spazio:  - prima voce' : 'Scrivi solo testo: i paragrafi si separano con una riga vuota.'];
    case 'placeholder':
      return [`Sembra un testo provvisorio: ${q(a.text)}.`, p.level === 'error' ? 'Va sostituito prima di pubblicare.' : 'Il sito si pubblica lo stesso, ma controllalo.'];
    case 'leak.found':
      return [`Nel sito pubblicato c'è ${a.kind === 'indirizzo' ? 'l\'indirizzo' : a.kind === 'testo' ? 'un testo' : a.kind === 'immagine' ? 'un\'immagine' : 'un link'} di una bozza: ${q(a.what)}.`, `Viene dal progetto o dall'esperienza ${q(a.title)}, che è ancora una bozza e non deve comparire.`, 'La pubblicazione è stata fermata. Scrivi a Luca.'];
    default:
      return mediaMessage(p) ?? pageMessage(p) ?? [`Problema ${p.key}: ${JSON.stringify(p.args)}`, 'Scrivi a Luca.'];
  }
}
