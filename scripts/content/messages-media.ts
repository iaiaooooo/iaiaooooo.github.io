// The words for the problems of the image guard and the palette contrast (the checks themselves are in scripts/lib).
import type { Problem } from './problem.ts';

const q = (s: unknown) => `"${s}"`;
const it = (n: unknown) => String(n).replace('.', ','); // 4,498
const FIELD: Record<string, string> = { on: 'il colore del testo (on)', mark: 'il colore dei segni e delle sottolineature (mark)', sheet: 'i fogli scuri della sera (sheet)', 'eve.sheet': 'i fogli della sera (eve.sheet)', 'eve.mark': 'i segni della sera (eve.mark)' };

export function mediaMessage(p: Problem): string[] | undefined {
  const a = p.args;
  switch (p.key) {
    case 'image.format':
      return /^\.?hei[cf]$/i.test(String(a.ext))
        ? ['È un formato dell\'iPhone che il sito non legge.', 'Esportala in JPG (qualità 85) e caricala di nuovo.']
        : [`Il formato ${a.ext} non si legge sul sito.`, 'Esportala in JPG o PNG e caricala di nuovo.'];
    case 'image.tooBig':
      return [`Pesa ${it(a.mb)} MB: troppo (il massimo è 20 MB, e GitHub non accetta oltre 25 MB).`, 'Esportala in JPG (qualità 85) e caricala di nuovo.'];
    case 'image.gifTooBig':
      return [
        `La GIF pesa ${it(a.mb)} MB: troppo per il sito. Va convertita in un video MP4 (una volta sola).`,
        'Con ffmpeg (brew install ffmpeg), nel Terminale, dalla cartella del progetto:', `  ${a.command}`, 'e per l\'immagine di copertina:', `  ${a.posterCommand}`,
        'Poi carica i due file (il video e la sua immagine hanno lo stesso nome) e nel progetto scrivi  nome.mp4  al posto della GIF. Se non sai come, scrivi a Luca.',
      ];
    case 'image.unreadable':
      return ['Il file non si apre: sembra rovinato, o non è un\'immagine vera.', 'Esportalo di nuovo da dove lo hai fatto e caricalo ancora.'];
    case 'image.duplicate':
      return [`È uguale a ${q(a.other)}: lo stesso file caricato due volte.`, 'Puoi cancellarne uno.'];
    case 'image.unused':
      return ['Il file è nella cartella, ma progetto.txt non lo nomina: sul sito non si vede.', 'Se serve, scrivi il suo nome in un blocco; altrimenti cancellalo dalla cartella.'];
    case 'image.small':
      return [`Misura ${a.w} × ${a.h} pixel: sugli schermi nitidi (retina) apparirà sfocata.`, `Se puoi, esportala con almeno ${a.min} pixel sul lato lungo.`];
    case 'image.huge':
      return [`È molto grande (${a.w} × ${a.h} pixel, ${it(a.mb)} MB). Il sito la riduce da solo, ma caricarla è lento.`, 'Puoi esportarla più piccola.'];
    case 'palette.color':
      return [`Palette ${q(a.name)}: il colore ${FIELD[String(a.field)] ?? a.field} è ${q(a.value)}, e non si legge.`, 'Scrivilo con il cancelletto e 6 cifre, per esempio "#F093B5".'];
    case 'palette.contrast': {
      const evening = a.scheme === 'evening' ? ' Di sera (con lo schema scuro)' : '';
      return [
        `Palette ${q(a.name)}:${evening || ''} ${FIELD[String(a.field)] ?? a.field} ${a.fg} sul fondo ${a.bg} ha un contrasto di ${it(a.ratio)}, ne servono almeno ${it(a.min)}.`,
        a.suggest ? `Prova con ${a.suggest}.` : 'Scegli un colore più chiaro o più scuro dell\'altro.',
      ];
    }
    default:
      return undefined;
  }
}
