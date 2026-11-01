# Il sito di Ilaria Bocca

Questa cartella contiene il sito. Tutto quello che si legge sul sito (testi, immagini, colori) sta nella cartella **`content`**. Per cambiare il sito basta toccare quella cartella, direttamente da GitHub: non serve installare niente.

## Cosa c'è dentro `content`

| Cosa | Dove | A cosa serve |
|---|---|---|
| I progetti | `content/projects/<nome>/index.md` | Una cartella per progetto: il testo e, accanto, le immagini. |
| Il modello | `content/projects/_template/index.md` | Da copiare per fare un progetto nuovo. Ogni riga ha un commento che spiega cosa scrivere. |
| La prima pagina e la cartolina | `content/site.yaml` | I testi del foglio di benvenuto, del percorso, della cartolina, i link social. |
| Chi sono | `content/about.md` | I paragrafi di "It's me" e i biglietti. |
| Il percorso | `content/timeline.yaml` | Le esperienze di "How I got here". |
| I colori | `content/palettes.json` | Le palette. Per una nuova chiedi a Luca. |
| Le scritte dei bottoni | `content/labels.yaml` | Menu, filtri, bottoni. Quasi mai da cambiare. |
| Foto e file del sito | `content/files` | Il tuo ritratto e l'immagine delle anteprime. |

## Prima di cominciare: tre regole

Ogni file ha dei campi nella forma `nome: valore`. Cambia sempre e solo **quello che sta dopo i due punti**.

1. **Due punti e cancelletto vanno tra virgolette.** Se il testo contiene `:` oppure `#`, scrivilo così: `context: "Tesi: IED Torino"`.
2. **Gli spazi a inizio riga contano.** Usa gli spazi, mai il tasto Tab, e allinea le righe di un elenco una sotto l'altra.
3. **I nomi dei file si scrivono esattamente come sono.** `Foto1.PNG` non è `foto1.png`.

Le righe che cominciano con `#` sono appunti: il sito le ignora.

## Cambiare un testo

1. Su GitHub apri il file (per esempio `content/about.md`).
2. Clicca la **matita** in alto a destra.
3. Cambia il testo.
4. Clicca **Commit changes** (in verde), poi di nuovo **Commit changes**.
5. Aspetta la spunta verde (vedi sotto). Dopo qualche minuto il sito è aggiornato.

## Il testo di un progetto: fogli e post-it

Il testo sta in `index.md`, sotto la seconda riga di `---`. Si scrive come un messaggio:

- **Se vai a capo, sul sito va a capo.** Una riga vuota separa i paragrafi.
- **Una spunta disegnata:** comincia la riga con `- [x] `. Più righe di fila fanno una lista di spunte su un post-it.
- **Un elenco semplice:** comincia la riga con `- `. Per esempio `- **Spring:** Alquerque with pastries`.
- **Più post-it:** una riga che comincia con `## ` è il titolo di un post-it. Tutto quello che segue, fino al prossimo `## `, va dentro quel post-it.

Senza nessun `## `, il primo paragrafo va sul foglio accanto alla copertina e le spunte su un post-it attaccato sotto. Con i `## `, il primo post-it va accanto alla copertina e dal secondo in poi ognuno si attacca a un'immagine di `finished`, nell'ordine in cui le hai scritte. Per cambiare quale immagine va con quale post-it, cambia l'ordine delle righe in `finished`.

I credits (con chi e per chi hai lavorato) sono il campo `credits:` in cima al file: compaiono su un cartellino sotto la copertina, come accanto a un'opera in un museo. Una riga per voce, nella forma `"Ruolo: Nome"`. Il modello spiega come si scrive. L'anno non va lì: scrivilo nel campo `year:`, che compare nella riga sopra il titolo, accanto al tipo di lavoro.

## Aggiungere un progetto

1. **Sul tuo computer** crea una cartella. Il suo nome diventa l'indirizzo: la cartella `caffe-platti` diventa `/work/caffe-platti/`. Usa solo minuscole, senza spazi e senza accenti.
2. Metti nella cartella le immagini. Vanno bene **JPG e PNG**. Non vanno bene le foto HEIC dell'iPhone: esportale in JPG. Ogni immagine deve pesare meno di 20 MB.
3. Su GitHub apri `content/projects/_template/index.md`, clicca **Raw**, copia tutto il testo e salvalo come `index.md` **dentro la tua cartella**.
4. Apri `index.md` e compila i campi. I commenti in italiano spiegano ogni riga. Dove c'è scritto `TODO`, sostituisci il testo. `draft: true` è già scritto: il progetto resta nascosto.
5. Su GitHub vai in `content/projects`, clicca **Add file**, poi **Upload files**.
6. **Trascina la cartella intera** (con `index.md` e le immagini dentro) e clicca **Commit changes**.
7. Aspetta la spunta verde (vedi sotto).

## Pubblicare un progetto

Un progetto con `draft: true` non compare sul sito. Per pubblicarlo:

1. Apri il suo `index.md` e clicca la matita.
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
✗ content/projects/umbrella/index.md, riga 15
  Il file "ombrellino02.png" non è nella cartella del progetto.
  Nella cartella ci sono: ombrellino0.png, ombrellino1.png, ombrellino2.png, ombrellino3.png.
  Forse intendevi "ombrellino2.png"?
```

Per trovare la riga: apri il file con la matita, il numero è scritto a sinistra di ogni riga.

Gli errori che capitano più spesso:

| Cosa vedi | Cosa è successo | Cosa fare |
|---|---|---|
| "Il testo contiene i due punti" | C'è un `:` dentro un testo. | Metti il testo tra virgolette: `context: "Tesi: IED Torino"`. |
| "Hai aperto delle virgolette ma non le hai chiuse" | Manca una `"`. | Aggiungi le virgolette alla fine del testo. |
| "Il file ... non è nella cartella" | Il nome dell'immagine è scritto diverso da come si chiama davvero. | Copia il nome che ti suggerisce il messaggio. |
| "palette ... non esiste" | Il nome dei colori è sbagliato. | Scegli uno dei nomi dell'elenco nel messaggio. |
| "... non è ammesso. Valori possibili: ..." | Hai scritto un valore che il sito non conosce (per esempio `tech: digitale`). | Scrivi uno dei valori dell'elenco (`digital`). |
| "È un formato dell'iPhone" | Hai caricato una foto HEIC. | Esportala in JPG (qualità 85) e caricala di nuovo. |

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
