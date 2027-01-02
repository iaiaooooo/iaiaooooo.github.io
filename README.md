# Il sito di Ilaria Bocca

Questa cartella contiene il sito. Tutto quello che si legge sul sito (testi, immagini, colori) sta nella cartella **`content`**. Per cambiare il sito basta toccare quella cartella, direttamente da GitHub: non serve installare niente.

## Cosa c'è dentro `content`

| Cosa | Dove | A cosa serve |
|---|---|---|
| I progetti | `content/projects/<nome>/progetto.txt` | Una cartella per progetto: la pagina e, accanto, le immagini. |
| L'ordine dei progetti | `content/ordine.txt` | Un nome di cartella per riga: dall'alto in basso, l'ordine delle card nella home, che si legge da sinistra a destra e riga dopo riga. Per spostare un progetto, sposta la sua riga. |
| Il modello | `content/projects/_template/progetto.txt` | Da copiare per fare un progetto nuovo. Ha un esempio di ogni blocco, con un commento che spiega cosa scrivere. |
| La prima pagina e la cartolina | `content/site.yaml` | I testi del foglio di benvenuto, del percorso, della cartolina, i link social. |
| Chi sono | `content/about.md` | I paragrafi di "It's me" e i biglietti. |
| Il percorso | `content/timeline.yaml` | Le esperienze di "How I got here". |
| I colori | `content/palettes.json` | Le palette. Per una nuova chiedi a Luca. |
| Le scritte dei bottoni | `content/labels.yaml` | Menu, filtri, bottoni. Quasi mai da cambiare. |
| Foto e file del sito | `content/files` | Il tuo ritratto e l'immagine delle anteprime. |

## Prima di cominciare: tre regole

Ogni file ha dei campi nella forma `nome: valore`. Cambia sempre e solo **quello che sta dopo i due punti**.

1. **Nei file `.yaml` e in `about.md`, due punti e cancelletto vanno tra virgolette.** Se il testo contiene `:` oppure `#`, scrivilo così: `context: "Tesi: IED Torino"`. In `progetto.txt` invece no: due punti, virgolette e `&` sono testo normale.
2. **Nei file `.yaml` gli spazi a inizio riga contano.** Usa gli spazi, mai il tasto Tab, e allinea le righe di un elenco una sotto l'altra.
3. **I nomi dei file si scrivono esattamente come sono.** `Foto1.PNG` non è `foto1.png`. E niente spazi nei nomi dei file.

Le righe che cominciano con `#` sono appunti: il sito le ignora.

## Cambiare un testo

1. Su GitHub apri il file (per esempio `content/about.md`).
2. Clicca la **matita** in alto a destra.
3. Cambia il testo.
4. Clicca **Commit changes** (in verde), poi di nuovo **Commit changes**.
5. Aspetta la spunta verde (vedi sotto). Dopo qualche minuto il sito è aggiornato.

## La pagina di un progetto: `progetto.txt`

**In una frase:** in cima ci sono i campi del progetto; sotto, la pagina è fatta di **blocchi**, dall'alto in basso, e ogni blocco comincia con una riga `--- tipo` e finisce con una riga `---` da sola.

Un esempio completo:

```
title: Texture
kind: Collage
tech: handmade
palette: kraft
year: 2023
hero: texture.png, texturepizza.png
draft: false

--- cover
texture.png
label: Photos: Nome Cognome
sheet:
One sheet of paper, cut into a simple shape: a triangle.
From it, three illustrations, each with its own texture.

- [x] cut the shape
- [x] let the texture do the talking
---

--- image
texturepizza.png: A slice of pizza cut from red paper
label: Pizza, collage on kraft paper
---

--- group
texturegelato.png
texturecostume.png
label: Two more textures
note: Why a triangle?
The shape stays the same: only the surface changes.
---

--- section Sketches
schizzo1.jpg
schizzo2.jpg
schizzo3.jpg
schizzo4.jpg
---
```

**I blocchi:**

| Blocco | Cosa mostra | Immagini |
|---|---|---|
| `--- cover` | La copertina: il primo blocco, uno solo. Accanto, il testo d'apertura. | 1 |
| `--- image` | Un'immagine grande, da sola sulla sua riga. | 1 |
| `--- group` | Un gruppo di fogli più piccoli, sparsi sul tavolo: toccandone uno si ingrandisce. | da 2 a 6 |
| `--- grid` | Una griglia: fogli uno accanto all'altro, 4 per riga (2 sul telefono), ognuno con la sua didascalia. | almeno 2 |
| `--- section Titolo` | Una sezione con il suo titolo, come un tavolo di lavoro: fogli piccoli, 4 per riga. | almeno 4 |

**Dentro un blocco**, sempre in quest'ordine:

1. **le immagini**, una per riga, di fila (senza righe vuote in mezzo). Dopo il nome e i due punti puoi scrivere la descrizione per chi non vede lo schermo: `texturepizza.png: A slice of pizza cut from red paper`;
2. **`label:`**, se vuoi, il cartellino: sotto la copertina sono i credits, una riga `label:` per voce nella forma `Ruolo: Nome`; sotto un'immagine è la didascalia; sotto un gruppo il cartellino corto. In una griglia ogni immagine ha la sua (vedi sotto). Una sezione non ha label;
3. **il testo**, se vuoi: nella copertina si scrive `sheet:`, e il testo va su un foglio di carta, con le spunte su un post-it attaccato sotto. Negli altri blocchi `note: Titolo` è un post-it (il titolo serve sempre), con il testo nelle righe sotto, fino alla `---`. Una sezione non ha testo.

**Nella griglia** ogni `label:` va sulla riga sotto la sua immagine. Nella forma `Titolo: testo` il titolo è scritto grande e il testo sotto; senza i due punti è tutto testo. Tra un'immagine e l'altra puoi lasciare una riga vuota. Il post-it (`note:`), se c'è, va in fondo al blocco e sul sito prende due posti della prima riga.

```
--- grid
balengu.gif: A wobbly red square with pink and lime dots
label: Balengu: odd, a bit silly

fagnan.gif: Hexagons nested around a red dot
label: Fagnan: lazy, work-shy
---
```

**Il testo** si scrive come un messaggio:

- **Se vai a capo, sul sito va a capo.** Una riga vuota separa i paragrafi.
- **Una spunta disegnata:** comincia la riga con `- [x] `. **Un elenco semplice:** comincia la riga con `- `.
- `*corsivo*`, `**grassetto**`, un link `[così](https://www.esempio.it)`, un altro progetto `[così](project:nome-della-cartella)`.

**Il tavolo della prima pagina:** il campo `hero:` in cima elenca, separate da una virgola, le immagini della pagina che possono comparire sul tavolo della home: a ogni visita ne escono alcune a caso. Con `always` davanti, un'immagine c'è a ogni visita e va giù per prima: `hero: ombrellino2.png, always videoombrellino.mp4`. In tutto il sito, al massimo 2 immagini con `always`, perché sul telefono il tavolo ne tiene 2.

**Per spostare un blocco**, seleziona dalla sua riga `--- tipo` fino alla sua riga `---` compresa, taglia e incolla dove vuoi.

**Una sola trappola:** una riga di testo che comincia con una parola minuscola e i due punti, per esempio `result: it worked`, viene letta come una parola del formato e dà errore. Metti uno spazio all'inizio della riga, oppure la maiuscola: `Result: it worked`.

## Aggiungere un progetto

1. **Sul tuo computer** crea una cartella. Il suo nome diventa l'indirizzo: la cartella `caffe-platti` diventa `/work/caffe-platti/`. Usa solo minuscole, senza spazi e senza accenti.
2. Metti nella cartella le immagini. Vanno bene **JPG e PNG**. Non vanno bene le foto HEIC dell'iPhone: esportale in JPG. Ogni immagine deve pesare meno di 20 MB.
3. Su GitHub apri `content/projects/_template/progetto.txt`, clicca **Raw**, copia tutto il testo e salvalo come `progetto.txt` **dentro la tua cartella**.
4. Apri `progetto.txt` e compila i campi e i blocchi. I commenti in italiano spiegano ogni riga. Dove c'è scritto `TODO`, sostituisci il testo; i blocchi che non ti servono, cancellali. `draft: true` è già scritto: il progetto resta nascosto.
5. Su GitHub vai in `content/projects`, clicca **Add file**, poi **Upload files**.
6. **Trascina la cartella intera** (con `progetto.txt` e le immagini dentro) e clicca **Commit changes**.
7. Apri `content/ordine.txt`, clicca la matita e scrivi il nome della cartella nel punto della lista dove vuoi la sua card, anche se è ancora una bozza. Clicca **Commit changes**.
8. Aspetta la spunta verde (vedi sotto).

## Pubblicare un progetto

Un progetto con `draft: true` non compare sul sito. Per pubblicarlo:

1. Apri il suo `progetto.txt` e clicca la matita.
2. Cambia `draft: true` in `draft: false`.
3. Clicca **Commit changes**.
4. Aspetta la spunta verde: dopo qualche minuto il progetto è online.

Per ora non c'è un'anteprima online. Se vuoi vedere come viene prima di pubblicarlo, dillo a Luca: lo guarda sul suo computer.

Una cosa da sapere: una bozza è **nascosta dal sito, ma non da GitHub**. Questo repository è pubblico, quindi chi sa dove guardare può leggere i file. Non caricare qui un lavoro che non può ancora essere visto da nessuno.

## La spunta verde e la croce rossa

Dopo ogni modifica, GitHub controlla che tutto sia scritto bene. Accanto al tuo ultimo commit, nella pagina principale del repository, compare una piccola icona:

- **un pallino giallo**: il controllo è in corso, aspetta un momento;
- **una spunta verde**: tutto a posto, il sito si aggiorna;
- **una croce rossa**: c'è qualcosa da correggere, e **il sito online non cambia**. Resta l'ultima versione giusta, quindi non rompi niente.

Con la croce rossa:

1. Clicca sul **titolo del commit** (la riga con il nome della tua modifica).
2. Scorri in fondo alla pagina: trovi un **commento** che spiega cosa correggere. Di solito ti arriva anche per email.
3. Se ti arriva una email di GitHub con scritto "Run failed", non ti dice niente: apri il commit e leggi il commento.
4. Correggi il file, fai di nuovo **Commit changes**. Il controllo riparte da solo.

## Come si legge un errore

Ogni messaggio ti dice **dove** (il file e il numero di riga), **cosa non va** e **come si sistema**, con un esempio da copiare. Per esempio:

```
✗ content/projects/umbrella/progetto.txt, riga 28
  Il file "ombrellino02.png" non è nella cartella del progetto.
  Nella cartella ci sono: ombrellino0.png, ombrellino1.png, ombrellino2.png, ombrellino3.png.
  Forse intendevi "ombrellino2.png"?
```

Per trovare la riga: apri il file con la matita, il numero è scritto a sinistra di ogni riga.

Gli errori che capitano più spesso:

| Cosa vedi | Cosa è successo | Cosa fare |
|---|---|---|
| "Il blocco ... che comincia qui non è chiuso" | Manca la riga `---` alla fine del blocco. | Aggiungi una riga `---` da sola dove il blocco finisce. |
| "Questa riga è fuori da un blocco" | Manca la riga `--- tipo` sopra, oppure hai spostato un blocco e un pezzo è rimasto indietro. | Aggiungi `--- image` (o il tipo giusto) sopra, oppure sposta il pezzo nel suo blocco. |
| "La parola ... non esiste. Forse intendevi ...?" | Una parola come `label:` o `note:` è scritta male. | Scrivila come ti suggerisce il messaggio, tutta in minuscolo. |
| "La riga comincia con ... e viene letta come una parola" | Una riga di testo comincia con una parola minuscola e i due punti. | Metti uno spazio all'inizio della riga, oppure la maiuscola. |
| "Un gruppo ha da 2 a 6 immagini" | Un gruppo ha troppe o troppo poche immagini. | Dividilo in due gruppi, oppure per un'immagine sola scrivi `--- image`. |
| "In una griglia ogni label: va sotto la sua immagine" | Hai scritto `label:` prima della prima immagine. | Sposta la riga sotto il nome della sua immagine. |
| "Una sezione ha almeno 4 immagini" | Una sezione ha solo 1, 2 o 3 immagini. | Scrivi `--- group` al posto di `--- section Titolo` (il titolo può diventare `label: Titolo`), oppure `--- image` per una sola. |
| "Il file ... non è nella cartella" | Il nome dell'immagine è scritto diverso da come si chiama davvero. | Copia il nome che ti suggerisce il messaggio. |
| "Il progetto ... non è in content/ordine.txt" | La cartella del progetto non è nella lista dell'ordine. | Aggiungi in `content/ordine.txt` la riga che ti suggerisce il messaggio, nel punto dove vuoi la card. |
| "Il file è nella cartella, ma progetto.txt non lo nomina" | Hai caricato un'immagine e non l'hai messa in nessun blocco. | Scrivi il suo nome in un blocco, oppure cancellala dalla cartella. |
| "palette ... non esiste" | Il nome dei colori è sbagliato. | Scegli uno dei nomi dell'elenco nel messaggio. |
| "... non è ammesso. Valori possibili: ..." | Hai scritto un valore che il sito non conosce (per esempio `tech: digitale`). | Scrivi uno dei valori dell'elenco (`digital`). |
| "È un formato dell'iPhone" | Hai caricato una foto HEIC. | Esportala in JPG (qualità 85) e caricala di nuovo. |
| "Il testo contiene i due punti" (in un file `.yaml`) | C'è un `:` dentro un testo. | Metti il testo tra virgolette: `context: "Tesi: IED Torino"`. |

In una bozza, gli errori che riguardano solo com'è la pagina (un gruppo con un'immagine sola, la copertina che manca) restano avvisi: il sito si aggiorna lo stesso.

Gli **avvisi** (con il simbolo ⚠) non bloccano niente: il sito si aggiorna lo stesso. Dicono che qualcosa si può migliorare, per esempio un testo provvisorio che hai dimenticato o un'immagine senza descrizione.

Se un messaggio non è chiaro, scrivi a Luca.

---

## Per Luca

Servono Node 24 e yarn.

```
yarn install
yarn dev                  # il sito in locale, con le bozze (SITE_ENV=staging); ricarica da solo se cambia content/
yarn dev:lan              # come yarn dev, ma raggiungibile da telefono e tablet sulla stessa Wi-Fi
yarn validate             # il controllo dei contenuti, con i messaggi in italiano
yarn validate --strict    # come sopra, ma i testi segnaposto (TODO, Bozza, lorem, bla bla) diventano errori
yarn test                 # i test
yarn build                # validate, immagini, contenuti, tipi, sito, controllo che nessuna bozza finisca online
yarn preview              # il sito di yarn build, senza bozze, anche lui sulla stessa Wi-Fi
```

- `SITE_ENV=production` (o niente) toglie le bozze dal sito; `SITE_ENV=staging` le mostra con il cartellino tratteggiato.
- Il controllo scrive anche `node_modules/.cache/check-report.md`: è il commento che il workflow pubblica sul commit quando fallisce.
- Dopo la build, `scripts/leak-check.ts` cerca nel sito pubblicato indirizzo, testo, immagini e link di ogni bozza, e fa fallire la build se ne trova.
- Una palette nuova si aggiunge a mano in `content/palettes.json`: il controllo verifica i contrasti.
- Una GIF sopra 1 MB non è accettata: va convertita in MP4 con il comando che il controllo stampa.
- In `progetto.txt` una riga immagine è `nome` oppure `nome: descrizione`. Un video `x.mp4` prende come poster l'immagine con lo stesso nome nella stessa cartella, `x.png` o `x.jpg`. Un'immagine presa da internet (solo nelle bozze) porta le sue misure: `https://.../a.png 1200x800`.
- Il formato di `progetto.txt` lo legge `scripts/content/page.ts` (le regole e i test sono lì).
