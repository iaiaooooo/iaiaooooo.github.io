---
# MODELLO PER UN NUOVO PROGETTO
#
# Come si usa:
#  1. Copia questo file (index.md) nella cartella del nuovo progetto, accanto alle sue immagini.
#  2. Cambia quello che sta DOPO i due punti. I nomi a sinistra (title, kind, tech...) non vanno cambiati.
#  3. Le righe che cominciano con # sono appunti per te: il sito le ignora. Puoi cancellarle.
#  4. Dove c'è scritto TODO, sostituisci il testo. Se un campo facoltativo non ti serve, cancella tutta la riga.
#  5. Se un testo contiene i due punti ":" oppure un cancelletto "#", scrivilo tra virgolette:  context: "Tesi: IED Torino"
#  6. Il testo del progetto va SOTTO la seconda riga di trattini (---). Se vai a capo, sul sito va a capo; una riga vuota
#     separa i paragrafi. Nel testo puoi scrivere: *corsivo* (un asterisco), **grassetto** (due asterischi),
#     un link [così](https://www.esempio.it), un altro progetto [così](project:nome-della-cartella) e il percorso [così](#path).
#     Un elenco: ogni riga comincia con "- ". Una lista di spunte disegnate su un post-it: ogni riga comincia con "- [x] ".
#     Niente immagini nel testo.
#  7. PIÙ POST-IT: una riga che comincia con "## " è il titolo di un post-it, per esempio  ## Synthesis first.
#     Tutto quello che segue, fino al prossimo "## ", va dentro quel post-it. Il primo post-it sta accanto alla copertina;
#     dal secondo in poi ognuno si attacca a un'immagine di finished, nell'ordine in cui le hai scritte.
#     Senza nessun "## ", il testo va sul foglio accanto alla copertina e le spunte su un post-it attaccato sotto.
#
# Il nome della CARTELLA diventa l'indirizzo del progetto: la cartella "caffe-platti" diventa /work/caffe-platti/.
# Meglio solo minuscole, senza spazi e senza accenti. Dopo la pubblicazione non cambiarlo più.
# I nomi delle IMMAGINI sono liberi, ma si scrivono qui sotto esattamente come sono (le maiuscole contano).

# Il titolo del progetto: compare sulla card e in cima alla pagina. (obbligatorio)
title: TODO Titolo del progetto

# Che lavoro è, in poche parole: compare sotto il titolo. Per esempio: Book cover, Collage, Rebranding & packaging. (obbligatorio)
kind: TODO Tipo di lavoro

# La tecnica: handmade (fatto a mano), digital (digitale), oppure tutte e due. Serve ai filtri della home. (obbligatorio)
tech: [handmade, digital]

# I colori della pagina: uno di questi nomi.
#   platti, lettering, verde, arancio, kraft, vetrina, notte, limoni, arduino, fragola
# L'elenco aggiornato è nel file content/palettes.json. Per una palette nuova chiedi a Luca.
# Se cancelli la riga, il progetto usa i colori di riserva e il controllo ti mostra un avviso.
palette: platti

# La posizione nella home: il numero più piccolo va per primo. Se cancelli la riga, il progetto va in testa. (facoltativo)
order: 100

# L'anno, tra virgolette. Può essere anche un periodo: "2022-23". (facoltativo)
year: "2025"

# Per chi o dove è stato fatto il lavoro. Per esempio: Thesis, IED Torino. (facoltativo)
context: TODO Per chi o dove

# La tua parte nel lavoro: compare come "My part: ...". Se hai fatto tutto da sola, cancella la riga. (facoltativo)
role: TODO identity, illustration

# Con chi hai lavorato: compare come "· with ...". (facoltativo, togli il # per usarlo)
# with: Nome Cognome (art direction)

# I credits, sul cartellino sotto la copertina: con chi e per chi hai lavorato. Una riga per voce, nella forma
# "Ruolo: Nome", sempre tra virgolette. L'anno qui no: va nel campo year, più sopra. (facoltativo, togli i # per usarlo)
# credits:
#   - "Art direction: Nome Cognome"
#   - "For: Fondazione Nome"

# Un link dopo la frase d'apertura, per esempio al progetto su Behance. (facoltativo, togli il # per usarlo)
# link: { label: See the full project on Behance, url: "https://www.behance.net/gallery/..." }

# Scrivi true se le immagini sono già tavole composte da te (il sito non le mette su un cartoncino). (facoltativo)
# boards: true

# Il titolo della sezione dei bozzetti, al posto di "On the work table". (facoltativo)
# processTitle: Window variants

# BOZZA. true = il progetto NON è sul sito (resta nascosto). Quando è pronto, scrivi false. (obbligatorio)
draft: true

# L'immagine di copertina: il nome del file, che sta nella stessa cartella. (obbligatorio)
# Per far comparire la copertina anche sul tavolo della prima pagina scrivi invece:
#   cover: { file: copertina.jpg, hero: true }
cover: TODO-copertina.jpg

# I lavori finiti: grandi, uno per riga, nell'ordine in cui li vuoi mostrare.
#   file:     il nome del file (obbligatorio)
#   caption:  la didascalia, visibile sotto l'immagine (facoltativo)
#   alt:      una descrizione per chi non vede lo schermo, per esempio "Quattro scatole su un tavolo rosa" (facoltativo, ma utile)
#   hero:     true = l'immagine può comparire sul tavolo della prima pagina (facoltativo)
#   mobile:   il nome di una versione per il telefono, per esempio un banner stretto (facoltativo)
# Non si scrivono mai le misure: le legge il sito.
finished:
  - { file: TODO-lavoro1.jpg, caption: TODO Didascalia, alt: TODO Descrizione dell'immagine }
  - { file: TODO-lavoro2.jpg }

# Schizzi e varianti, piccoli, nella sezione "On the work table". (facoltativo, togli il # per usarlo)
# Con 4 immagini o più formano la sezione; con meno di 4 si uniscono ai lavori finiti.
# process:
#   - { file: schizzo1.jpg }
#   - { file: schizzo2.jpg }
---
TODO Qui, sotto la seconda riga di trattini, scrivi il testo del progetto: va sul foglio accanto alla copertina.
TODO Se vai a capo, sul sito va a capo. Cancella queste righe quando hai scritto il tuo testo.

- [x] TODO una spunta disegnata
- [x] TODO un'altra spunta
