# «Il Mondo di [Nome]» · prototipo interno v0.6

| Campo | Valore |
|---|---|
| Ambito | Edizione Compleanno · **Mondo 1 «Le radici»**: L1 «Primi passi» (platform), L2 «Il Bruco Goloso» (serpente), L3 «La Porta dei Ricordi» (quiz) · **Mondo 2 «L'avventura»** (dalla v0.4): L4 «Corsa sul Lungomare» (corsa automatica), L5 «Pattuglia Cometa» (sparatutto verticale), L6 «La Porta dei Viaggi» (quiz con anno e foto) · **Mondo 3 «Oggi»** (dalla v0.5): L7 «La Torre degli Interruttori» (platform verticale), L8 «Il Bruco delle Lettere» (serpente nel labirinto), L9 «La Porta delle Passioni» (quiz). Mondo 4 e finale non inclusi |
| Specifiche | `03-design/gdd-v0.1.md` (§1.2, §2.0–2.3, §3, §4, §5, §7, §8) · `04-creative/direzioni-artistiche-v0.1.md` (direzione B «Album di Carta», tecnica A) |
| Decisioni di Jurgen applicate | Ritaglio della testa **completamente automatico** (con «Rifai ritaglio» facoltativo) · corpi uomo e donna (bambino e bambina previsti, non inclusi) · voucher non incluso nel prototipo |
| Stato | Prototipo interno **non destinato alla vendita né ai clienti**. Grafica segnaposto. |
| Versione | **v0.6** — import dei dati precedenti scritto subito sulla chiave v06 (QA-PROTO-036), «1 stella» al singolare nelle etichette accessibili (037), grafica di L4–L5: cartolina (CD 17), icone SVG dell'HUD (20), barra del faro (21), invito a ruotare in L5 (23). Stesse meccaniche e stessi livelli della v0.5 (vedi «Changelog»). **v0.5** — telemetria di MediaPipe bloccata (QA-PROTO-033), mappa in verticale (034), README (035), grafica di L4–L5 corretta secondo la validazione del Creative Director, **Mondo 3 «Oggi» (L7–L9)** (vedi «Changelog» e `CORREZIONI.md`). Le versioni precedenti restano invariate in `06-prototipi/proto-v0.1/` … `proto-v0.4/` e online. |
| Data | 09/12/2026 (v0.6) · 03/12/2026 (v0.5) · 01/12/2026 (v0.4) · 27/11/2026 (v0.1–v0.3) |
| Online | https://jurgenk3.github.io/deb-level-27/il-mondo-di-nome-v06/ (previsto, accanto a `il-mondo-di-nome-v05/` e `il-mondo-di-nome-v03/`; **non pubblicato**: serve l'approvazione di Jurgen) |

## Come avviarlo

**File pesanti condivisi con la v0.3.** Per non ricaricare ~15 MB, la v0.6 non contiene `models/`, `fonts/` né il WebAssembly: li prende in modo relativo da `../il-mondo-di-nome-v03/` (`lib/mediapipe/wasm/`, il modello `blaze_face_short_range.tflite`, i font). Contiene invece **solo** la libreria JS di MediaPipe in `lib/mediapipe/vision_bundle.mjs` (156 KB), copia della 1.2.3 **con la telemetria disattivata** (QA-PROTO-033, vedi «Privacy»). Online funziona perché le cartelle sono affiancate nel repo `JurgenK3/deb-level-27`. **La cartella `il-mondo-di-nome-v03/` non va cancellata né spostata finché esistono la v0.4 e la v0.5.**

In locale serve quindi una radice con le due cartelle affiancate, come su GitHub Pages:

```bash
mkdir -p /tmp/sito && cd /tmp/sito
ln -sfn /home/box/progetto-giochi/06-prototipi/proto-v0.3 il-mondo-di-nome-v03
ln -sfn /home/box/progetto-giochi/06-prototipi/proto-v0.6 il-mondo-di-nome-v06
python3 -m http.server 8765
# poi apri http://localhost:8765/il-mondo-di-nome-v06/
```

Va servito da un server: aperto con doppio clic (`file://`) i moduli JS e il modello del volto non si caricano.

## Cosa contiene

```
index.html            schermate: configurazione, mappa, livello (canvas), quiz, vittoria, pausa; Content-Security-Policy (v0.5)
css/style.css         stile «Album di Carta»: palette Compleanno B, pannelli di carta, HUD a strisce, tasti touch
js/main.js            stato, salvataggio locale, configurazione, mappa, avvio livelli, pausa, «Prosegui comunque», vittoria
js/face.js            rilevamento del volto (MediaPipe) e ritaglio automatico ovale, senza bordo né contorno
js/character.js       corpi SVG originali (uomo, donna) + testa fotografica, proporzione testa:corpo 1:1,5
js/paper.js           texture di carta generata nel browser, forme «strappate», coriandoli, candeline, Nuvolette
js/level1.js          L1 «Primi passi»
js/level2.js          L2 «Il Bruco Goloso»
js/level3.js          motore quiz: L3 «La Porta dei Ricordi», L6 «La Porta dei Viaggi» e L9 «La Porta delle Passioni» (scelta multipla, anno con cursore, foto)
js/level4.js          L4 «Corsa sul Lungomare» (v0.4)
js/level5.js          L5 «Pattuglia Cometa» (v0.4)
js/level7.js          L7 «La Torre degli Interruttori» (v0.5)
js/level8.js          L8 «Il Bruco delle Lettere» (v0.5)
lib/mediapipe/vision_bundle.mjs           MediaPipe Tasks Vision 1.2.3, copia MODIFICATA senza telemetria (v0.5) + LICENSE-Apache-2.0.txt
../il-mondo-di-nome-v03/lib/mediapipe/wasm/  WebAssembly di MediaPipe 1.2.3 (14 MiB), licenza Apache-2.0 — condiviso
../il-mondo-di-nome-v03/models/          blaze_face_short_range.tflite, licenza Apache-2.0 — condiviso
../il-mondo-di-nome-v03/fonts/           Fraunces 700 e Atkinson Hyperlegible 400/700 (WOFF2) + licenza OFL — condiviso
test/e2e.mjs          test automatico end-to-end (Playwright), compreso il controllo di rete (v0.5)
test-assets/          immagini SOLO per i test (vedi sotto)
screenshots/          schermate prodotte dal test
```

### Flusso
1. **Configurazione** (simula il modulo del cliente, GDD §5): nome (2–16 caratteri, controllo del formato), forma grammaticale, età (preseleziona la modalità: Passeggiata sotto i 9 e dai 65 anni, altrimenti Avventura), modalità, corpo uomo/donna, foto del volto, consenso (testo provvisorio), 4 domande quiz precompilate con l'esempio fittizio del GDD §8 e modificabili.
2. **Ritaglio automatico**: la foto viene ridotta a max 1280 px nel browser, il volto viene trovato da MediaPipe, la testa viene ritagliata in un ovale 4:5 (≈1,55 × la larghezza del volto, centro alzato per includere i capelli), raddrizzata con la linea degli occhi (max ±15°), solo scala uniforme. Nessun bordo, contorno o cornice (v0.3, decisione di Jurgen del 27/11): resta solo la testa scontornata, con il bordo dell'ovale leggermente sfumato. Anteprima subito sul corpo scelto. **«Rifai ritaglio» è facoltativo**: cicla tra inquadratura standard, più larga e più stretta e, se la foto ha più volti, passa al volto successivo. Se il volto non c'è appare un messaggio e si chiede un'altra foto.
3. **Mappa del Mondo 1** come pagina d'album: sentiero cucito, tappe a bottone (64 px), lucchetti, stelle per tappa e totale, segnaposto con la testa del festeggiato, polaroid della cartolina che si riempie quando la si trova in L1. **v0.4:** una pagina per mondo; in alto a destra del Mondo 1 il collegamento «Mondo 2» (bloccato finché non si apre la porta di L3), nel Mondo 2 il ritorno «Mondo 1» e il lucchetto «Mondo 3» (non incluso); frecce ◀ ▶ nella didascalia. Dopo L3, «Torna alla mappa» apre il Mondo 2. Segnaposto con la testa senza ombra né bordo (QA-PROTO-031). **v0.5 (QA-PROTO-034):** quando l'area della mappa è più alta che larga (telefono in verticale) i collegamenti tra mondi non stanno più dentro la mappa: diventano i pulsanti «◀ Mondo N» / «Mondo N ▶» della didascalia; le etichette delle tappe stanno sotto tutte le tappe e non ricevono tocchi. **v0.5 (Mondo 3):** in fondo al Mondo 2 il collegamento «Mondo 3» si attiva dopo la porta di L6 e «Torna alla mappa» apre il Mondo 3; nel Mondo 3 ci sono il ritorno «Mondo 2», il lucchetto «Mondo 4» (non incluso) e la polaroid della cartolina 3. Stelle totali su 27. In verticale le etichette del Mondo 3 usano nomi brevi.
4. **L1 «Primi passi»**: scorrimento laterale nel giardino di casa (casetta con altalena), ~8.000 unità di percorso, 35 candeline, buche, piattaforme di cartoncino, Nuvolette Brontolone (si eliminano saltandoci sopra e scoppiano in coriandoli, di lato costano una vita), cartolina su una piattaforma alta, girandole come checkpoint, arco di palloncini come traguardo. Cartello del salto all'inizio; **nessun nemico prima di x=2000 e comunque nessuno nei primi 20 s**. Salto più alto tenendo premuto, tolleranze (coyote time, comando memorizzato, area di collisione ridotta) per modalità.
5. **L2 «Il Bruco Goloso»**: griglia a quadretti senza pareti (v0.3): uscendo da un lato il bruco rientra dal lato opposto, testa del bruco = testa fotografica (≥28 px CSS), dolcetti (+1), fetta di torta bonus ogni 5 dolcetti per 6 s (+2). Solo urtare la propria coda costa una vita; vite finite: Avventura riparte con la lunghezza dimezzata, Sfida da capo.
6. **L3 «La Porta dei Ricordi»**: 3 domande scelte a caso tra quelle complete, 4 risposte (3 in Passeggiata; 2 per vero/falso), commento di chi regala dopo ogni risposta, aiuto «elimina una risposta sbagliata» (sempre in Passeggiata, 1 volta in Avventura, mai in Sfida), 15 s per domanda in Sfida. La porta si apre sempre; stelle = risposte giuste.
7. **L4 «Corsa sul Lungomare»** (v0.4, GDD §2.2): corsa automatica in una corsia sul lungomare di assi, verso il faro; distanza fissa 40.000 u (≈ 2 min in Avventura, ≈ 3 min in Passeggiata, ≈ 1,7 min in Sfida); castelli di sabbia bassi da saltare, striscioni alti sotto cui scivolare, buche; conchiglie da raccogliere; girandole-checkpoint; pontile rialzato con la cartolina del Mondo 2; cartelli «Salta!» e «Scivola!» nel primo tratto. Caduta in una buca: una vita e si riparte poco prima della buca; vite finite: dall'ultima girandola.
8. **L5 «Pattuglia Cometa»** (v0.4, GDD §2.2): campo verticale, navetta di carta con la testa nel casco trasparente (≥ 28 px CSS anche su telefono in orizzontale), 3 ondate di meteorine buffe in formazioni (fila, V, zigzag, colonne, pioggia), stelline come proiettili, potenziamenti «doppio colpo» (12 s) e «scudo extra»; scudo 5 (Avventura), 3 (Sfida), infinito (Passeggiata). Scudo esaurito: si riparte dall'inizio dell'ondata. Alla fine arriva la stazione delle stelle.
9. **L6 «La Porta dei Viaggi»** (v0.4, GDD §2.2): 3 domande in ordine fisso: luogo (scelta multipla), anno con cursore «più vicino vince» (stella piena a ±1, mezza a ±3; cursore dall'anno di nascita a oggi), foto da collocare con **segnaposto etichettato** (le foto aggiuntive non sono ancora nel prototipo). Dati fittizi dell'esempio GDD §8; nessun editor nel modulo per ora.
10. **L7 «La Torre degli Interruttori»** (v0.5, GDD §2.3): si sale invece di scorrere. 12 piani + terrazza; pianerottoli di legno ai piani 3, 6, 9, 12 (checkpoint; in Sfida solo il 6°). Negli altri piani una piattaforma di famiglia A (terracotta a righe, angoli vivi) o B (salvia a pois, angoli tondi): una famiglia è «piena», l'altra «vuota» (tratteggiata, si attraversa). Ogni interruttore (tondo senape sospeso 140 u sopra il piano di sotto) scambia le famiglie al contatto, anche a mezz'aria: per salire si salta verso il piano successivo toccando l'interruttore. Dal pavimento si può sempre rimettere lo stato (nessun vicolo cieco). Pericoli solo ambientali: spine morbide sui pianerottoli 6 e 9 (non in Passeggiata) e vento a raffiche nei piani 7–11 (ogni 6 s, annunciato). 36 candeline, cartolina del Mondo 3 sul pianerottolo del 9° piano, quadri **«FOTO segnaposto»** alle pareti. Legenda «Piene: righe / pois» in alto a sinistra.
11. **L8 «Il Bruco delle Lettere»** (v0.5, GDD §2.3): il bruco di L2 in un labirinto 15×13 a 4 stanze. Le lettere del nome vanno mangiate **in ordine** (barra in alto con le lettere composte); una lettera fuori ordine non conta e accorcia il bruco di un segmento (non in Passeggiata). Un cancello «6» si apre solo con il bruco lungo almeno 6 segmenti; due tane collegate portano da un angolo all'altro; un dolcetto alla volta fa crescere. I muri interni fermano il bruco senza togliere vite (default da approvare, coerente con «Snake senza pareti mortali»); i bordi esterni si attraversano come in L2; la coda costa una vita. Vite finite: si riparte con le lettere già composte. Nomi di 2–3 lettere + «AUGURI»; oltre 10 lettere le prime 8 (non in Sfida).
12. **L9 «La Porta delle Passioni»** (v0.5, GDD §2.3): 3 domande in ordine fisso con i dati fittizi dell'esempio GDD §8: frase tipica tra 3 modi di dire standard, passione a scelta multipla, «completa la frase». Regole, aiuti e stelle come L3.
13. **Vittoria**: personaggio grande (≥120 px), stelle 0–3, testo concordato col genere («Brava/Bravo/Ottimo lavoro»), sblocco della tappa successiva.

### Comandi
| | Tastiera | Touch |
|---|---|---|
| L1 | ← → o A D; Spazio, ↑ o W per saltare | ◀ ▶ in basso a sinistra, Salto in basso a destra (68–88 px) |
| L2 | Frecce o WASD | Scorrimento del dito; croce a schermo opzionale (pulsante «Croce: sì/no») |
| L3 | 1–4, oppure frecce + Invio | Tocco sulla risposta (pulsanti alti 56 px) |
| L4 | Spazio, ↑ o W = salto; ↓ o S = scivolata (tenere premuto la prolunga) | Tocco sul campo = salto, dito verso il basso = scivolata; in più tasti «▼ Scivola» e «Salto» |
| L5 | Frecce o WASD = movimento; Spazio = spara; F o pulsante = fuoco automatico (spento di default) | Trascinare il dito ovunque: la navetta segue con uno scarto; fuoco sempre automatico |
| L6 | 1–4 per le risposte; per l'anno ← → e Invio | Tocco; trascinamento del cursore e «Conferma» |
| L7 | Come L1 | Come L1 (invito a ruotare il telefono in verticale) |
| L8 | Come L2 | Come L2 |
| L9 | Come L3 | Come L3 |
| Pausa | Esc o P | Tasto in alto a destra (52 px): riprendi, ricomincia, cambia modalità, mappa |

### Modalità (GDD §3.2)
| | Passeggiata | Avventura | Sfida |
|---|---|---|---|
| Vite | infinite (un urto fa arretrare) | 5 | 3 |
| Velocità | 65% | 100% | 120% |
| Checkpoint L1 | ~ogni 1000 u | ~ogni 2000 u | solo a metà |
| Nemici L1 | 50% | 100% | 120% (+1) |
| Lunghezza L2 | 12 | 20 | 28 |
| Ostacoli L4 | 50% | 100% | 120% |
| Checkpoint L4 | ~ogni 16 s | ~ogni 33 s | solo a metà |
| Scudo L5 | infinito | 5 | 3 |
| Meteorine L5 | 50% | 100% | 120% |
| Spine L7 | nessuna | pianerottoli 6 e 9 | pianerottoli 6 e 9 |
| Checkpoint L7 | piani 3, 6, 9, 12 | piani 3, 6, 9, 12 | solo piano 6 |
| Lettera fuori ordine L8 | nessun effetto | −1 segmento | −1 segmento |
| «Prosegui comunque» | — | dopo 3 sconfitte | dopo 3 sconfitte |

### Stelle
- L1: 1 = completato · 2 = ≥80% delle candeline · 3 = ≥80% + cartolina (GDD §2.0).
- L2 (regola provvisoria, da tarare): 1 = completato · 2 = ≥80% delle torte bonus comparse · 3 = anche senza perdere vite.
- L3: 1 stella per risposta giusta.
- L4: 1 = arrivato al faro · 2 = ≥80% delle conchiglie · 3 = ≥80% + cartolina (GDD §2.0).
- L5 (default da approvare): 1 = completato · 2 = ≥80% delle meteorine scoppiate · 3 = ≥80% + tutti i potenziamenti raccolti.
- L6: luogo e foto 1 stella se giusti; anno 1 stella a ±1, ½ a ±3 (default GDD da approvare). Le mezze stelle si vedono anche sulla mappa e nel totale (su 27).
- L7: 1 = terrazza raggiunta · 2 = ≥80% delle candeline · 3 = ≥80% + cartolina (come L1 e L4).
- L8 (default da approvare): 3 = nessuna lettera fuori ordine e nessuna vita persa · 2 = al massimo 2 lettere fuori ordine · 1 = completato.
- L9: 1 stella per risposta giusta (come L3).
- «Prosegui comunque»: 1 stella.

## Privacy: niente esce dal browser
- **Nessuna richiesta esce dal sito della pagina (v0.5, QA-PROTO-033).** Fino alla v0.4 la libreria MediaPipe inviava, circa 60 s dopo il caricamento del rilevatore, statistiche d'uso (non la foto) a `odml.pa.googleapis.com/v1/log` di Google: la frase «nessun dato viene inviato» non era vera. Dalla v0.5 ci sono due blocchi indipendenti:
  1. **Content-Security-Policy** (meta in `index.html`): `default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self' blob: data:; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; font-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'none'`. Il browser rifiuta qualunque richiesta verso un altro host, chiunque la tenti.
  2. **Libreria senza registratore**: `lib/mediapipe/vision_bundle.mjs` è la 1.2.3 con due modifiche commentate (tolto il timer di 60 s, invio reso nullo). MediaPipe non offre un'opzione pubblica per spegnerlo.
  - Libreria, WebAssembly, modello e font arrivano dallo stesso sito (`./lib/` e `../il-mondo-di-nome-v03/`). Il test e2e lo verifica con la pagina aperta **95 s** dopo il caricamento del rilevatore e il ritaglio eseguito, intercettando tutte le richieste (Playwright + CDP): **0 richieste fuori dall'host della pagina**. Verifica anche che, rimettendo la libreria originale con la telemetria, la CSP blocchi il POST verso Google.
  - Le versioni v0.2, v0.3 e v0.4 già online **non** sono state modificate (congelate) e mandano ancora quella statistica.
- **v0.2:** la foto si può scegliere ed elaborare solo dopo la dichiarazione di consenso (casella non spuntata all'apertura) e, se la persona festeggiata ha meno di 18 anni, anche la dichiarazione di responsabilità genitoriale. Togliendo una dichiarazione la foto e il ritaglio vengono scartati. Informativa breve accanto al caricamento (finalità, nessun invio a server o fornitori esterni, nessun addestramento di IA). Testi provvisori scritti da noi, da validare con un legale.
- La foto originale resta solo in memoria durante la configurazione e viene scartata quando si conferma. Si conserva solo la testa ritagliata (**WebP** 320×400 dove supportato, altrimenti PNG), insieme a nome, domande, progressi e data delle dichiarazioni, nel `localStorage` di quel browser (~40 KB; chiave `mondo-di-nome-proto-v05`; alla prima apertura si legge, senza riscriverla, la configurazione della v0.4 o della v0.2/v0.3, chiavi `mondo-di-nome-proto-v04` e `-v02`). Se il browser blocca l'archivio locale il gioco funziona in memoria e avvisa che i progressi andranno persi. «Cancella tutti i dati» li elimina.
- Pagina `noindex`.

## Librerie e licenze
| Componente | Versione | Licenza | Uso |
|---|---|---|---|
| MediaPipe Tasks Vision (`@mediapipe/tasks-vision`, Google) | 1.2.3 (JS: copia modificata, telemetria disattivata; wasm: originale in `../il-mondo-di-nome-v03/`) | Apache-2.0 (`lib/mediapipe/LICENSE-Apache-2.0.txt`; le modifiche sono indicate in testa al file) | Rilevamento del volto nel browser (WebAssembly, CPU) |
| Modello BlazeFace short range (`blaze_face_short_range.tflite`, Google MediaPipe) | float16 «latest» al 27/11/2026 | Apache-2.0 (come da model card MediaPipe Face Detector) | Modello di rilevamento del volto |
| Fraunces (Undercase Type) | via `@fontsource/fraunces` | SIL OFL 1.1 (`../il-mondo-di-nome-v03/fonts/OFL-Fraunces.txt`) | Titoli |
| Atkinson Hyperlegible (Braille Institute) | via `@fontsource/atkinson-hyperlegible` | SIL OFL 1.1 (`../il-mondo-di-nome-v03/fonts/OFL-AtkinsonHyperlegible.txt`) | Testi, HUD, quiz |
| playwright-core (solo test, non incluso nel gioco) | 1.x | Apache-2.0 | Test automatico |

Tutta la grafica (corpi, scenari, nemici, oggetti, mappa, texture di carta) è disegnata in codice per questo prototipo: nessun asset esterno, nessun riferimento a marchi o personaggi di terzi.

## Immagini di test
- `test-assets/volto-test-sintetico.jpg`: ritratto **generato** con uno strumento di generazione di immagini, di una persona **inesistente**; serve solo a provare il rilevamento e il ritaglio. Non usarlo in materiali di vendita o marketing.
- `test-assets/qa-sintetica-senza-volto.png`: copia di `05-qa/dati-prova/v0.1/immagini/IMG-QUADRATA.png` (pittogramma sintetico del QA, senza volto), per verificare il caso «volto non trovato».
- `test-assets/qa-*` (v0.2): copie di immagini del QA (`05-qa/report/evidenze-proto-v0.1/immagini-derivate/` D02, D03, D04, D07, D17 e `05-qa/dati-prova/v0.1/immagini/IMG-BASSA-RES.png`), derivate dal volto sintetico o geometriche, per i controlli di qualità del volto. Solo per i test.

## Test automatico
```bash
# radice con le cartelle v03 e v06 affiancate, vedi «Come avviarlo», server su 8765
(cd test && npm install)               # una volta: installa playwright-core
CHROME=/usr/bin/google-chrome node test/e2e.mjs http://localhost:8765/il-mondo-di-nome-v06/
```
Il test usa Chrome headless: **235 controlli nella v0.6** (sezioni «v0.6 QA-PROTO-036/037» e «v0.6 grafica mod. 17/20/21/23»; le altre come nella v0.5: sezioni «v0.5 QA-PROTO-033/034/035», «v0.5 grafica L4/L5», «v0.5 Mondo 3», «L7», «L8», «L9»; durata ~2,5 min perché il controllo di rete tiene due pagine aperte 95 s, in parallelo al resto). Nella v0.4 erano 144 (quelli della v0.1–v0.3 più le sezioni «v0.4»: file pesanti caricati da `../il-mondo-di-nome-v03/`, mappa a pagine e collegamento tra i mondi, L4 salto/scivolata/urto/buca/cartolina/faro, L5 movimento/fuoco/scudo/ondate/stazione, L6 cursore, mezza stella e segnaposto della foto, QA-PROTO-031 e 032, comandi touch di L4–L6 su telefono in orizzontale). Esito dell'ultima esecuzione in `test/ultimo-esito-e2e.log`, schermate in `screenshots/`. Il test controlla anche che non ci siano errori JS né richieste verso l'esterno.

## Changelog

### v0.6 — 09/12/2026
Copia della v0.5 (invariata) con **solo** le correzioni sotto. Nessuna modifica a meccaniche, livelli, mappa, privacy (la CSP e la libreria senza telemetria sono identiche alla v0.5) né a decisioni ancora aperte nel pacchetto decisioni.
- **QA-PROTO-036 (P2)**: alla prima apertura, se la configurazione arriva da una chiave precedente (v0.5, v0.4 o v0.2/v0.3), viene subito scritta sulla chiave v06 (`js/main.js`, dopo `load()`); le vecchie chiavi restano in sola lettura. Se i dati vecchi vengono rimossi, la ricarica non torna più al setup.
- **QA-PROTO-037 (P3)**: «1 stella su 3» al singolare nell'`aria-label` dei nodi della mappa, nelle etichette dei livelli e nella carta di vittoria (`starsWord` in `js/main.js`); «1,5 stelle» e «2 stelle» restano al plurale.
- **Grafica, validazione CD (`04-creative/validazione-grafica-L4-L5.md`)**: 17 cartolina di L4 64×76 u con francobollo terracotta 14×16 dal bordo dentato e nastro adesivo inclinato di 6° (hit-box invariato); 20 icone SVG da 18 px per ♥ (L4) e ◆ (L5), filo ink 2 px, valore in testo; 21 barra del faro 160×14 px (pista kraft, bordo ink 2 px, riempimento salvia, pomello senape) con etichetta accessibile «Faro N%» al posto del testo; 23 invito «Ruota il telefono in verticale per giocare meglio» in L5 su telefono in orizzontale. Tinte tutte della palette B / Design System. **25 (testi +25% Piccoli/Senior) non applicata**: manca la conferma del Game Designer.
- **Chiave di salvataggio** `mondo-di-nome-proto-v06` (importa v0.5 → v0.4 → v0.2 in sola lettura; anche la preferenza del fuoco automatico di L5 passa alla chiave v06). Le versioni v0.5 e v0.4 online non vengono toccate.
- Non toccati: «Prosegui comunque», QA-PROTO-008/010, i default V1–V12, i 36 default, il Mondo 4.

### v0.5 — 03/12/2026
- **Privacy, QA-PROTO-033 (P1)**: telemetria di MediaPipe bloccata da una Content-Security-Policy (`connect-src 'self'`) e disattivata nella copia locale della libreria (`lib/mediapipe/vision_bundle.mjs`). Nuovo controllo di rete permanente nell'e2e (7 controlli «v0.5 QA-PROTO-033»).
- **Mappa in verticale, QA-PROTO-034 (P2)**: collegamenti tra mondi spostati nella didascalia, etichette sotto le tappe; il tocco al centro della tappa 4 avvia L4 anche a 320×568 (controlli «v0.5 QA-PROTO-034»).
- **README, QA-PROTO-035 (P3)**: riscritto per la v0.5 (ambito, file condivisi, chiave di salvataggio, rete, limiti).
- **Salvataggio** con chiave propria `mondo-di-nome-proto-v05` (importa la v0.4 in sola lettura).
- **Grafica di L4–L5** (validazione del Creative Director `04-creative/validazione-grafica-L4-L5.md`): applicate 19 modifiche su 25 più la 9 in parte (cielo e stelle di L5 con le nuove tinte, HUD compatto, posa `slide`, filo d'inchiostro, texture più marcata, margini di 24 px…); non applicate 17, 20, 21, 23, 25 e l'irregolarità delle onde (9). Tinte registrate in `04-creative/design-system.md`. Dettaglio in `CORREZIONI.md`.
- **Mondo 3 «Oggi» (L7–L9)**: nuovi `js/level7.js` e `js/level8.js`, L9 con il motore quiz; mappa a 3 mondi con stelle su 27. Dove il GDD non dice nulla si è applicato un default provvisorio, elencato in `02-registri/pacchetto-decisioni-2026-12.md` («Sezione aggiunta v0.5», V1–V12).
- Meccaniche approvate di L1–L6 non toccate.

### v0.4 — 01/12/2026
- **Mondo 2 «L'avventura»**: L4 «Corsa sul Lungomare» (nuovo motore C), L5 «Pattuglia Cometa» (nuovo motore T), L6 «La Porta dei Viaggi» (motore quiz esteso con anno a cursore e foto). Meccaniche come nel GDD §2.2; dove il GDD non le definisce, variante più vicina, elencata come default da approvare in `02-registri/pacchetto-decisioni-2026-12.md`.
- **Mappa**: una pagina per mondo, collegate (Mondo 1 ↔ Mondo 2), totale stelle su 18, mezze stelle.
- **Correzioni P3** dalla verifica mirata v0.3: QA-PROTO-031 (tolta l'ombra del segnaposto della mappa), QA-PROTO-032 (README aggiornato: la descrizione del ritaglio non cita più il vecchio bordo bianco).
- **Salvataggio** con chiave propria `mondo-di-nome-proto-v04`; alla prima apertura legge (senza riscriverla) la configurazione della v0.2/v0.3, così non serve ricaricare la foto.
- **File pesanti** (wasm 14 MiB, modello, libreria, font) referenziati da `../il-mondo-di-nome-v03/`.
- Meccaniche approvate di L1–L3 non toccate (testa senza bordo, Snake senza pareti mortali, volto più grande).

### v0.3 — 27/11/2026
Due modifiche decise da Jurgen: ritaglio della testa senza bordo, contorno o cornice; L2 senza pareti mortali (il bruco rientra dal lato opposto). Test e2e 89/89.


### v0.2 — 27/11/2026
Correzioni delle anomalie del report QA `05-qa/report/report-proto-v0.1.md` (registro `05-qa/anomalie/registro-anomalie-v0.2.md`). Dettaglio, stato e verifica per ogni ID in **`CORREZIONI.md`**. Nessuna meccanica di gioco, struttura, stile o personalizzazione cambiata: in L1 ci sono solo due correzioni di equità (comparsa dei nemici, posizione delle girandole), senza nuovi elementi.
- **Consenso e minori** (QA-PROTO-002, 003, 021): casella non spuntata; caricamento foto disattivato finché mancano età valida e dichiarazioni; dichiarazione genitoriale obbligatoria sotto i 18 anni; informativa breve; data delle dichiarazioni salvata.
- **Nome leggibile** (001): titolo della mappa su due righe con il nome intero, mai troncato; su schermi ≤ 480 px il contatore stelle va sotto il titolo e la mappa si sposta sotto l'intestazione.
- **Qualità del volto** (004, 005, 017, 018): confidenza minima 0,7; volti sotto 100 px rifiutati e sotto 200 px con avviso; foto troppo scure rifiutate, poco illuminate/sovraesposte/poco contrastate con avviso; foto capovolte rifiutate (doppio controllo a 180°), inclinazione oltre 15° con avviso; avviso «viso vicino al bordo».
- **Dati senza tagli silenziosi** (006, 015, 016, 024): niente `maxlength` sul nome, contatore «N/16 caratteri (spazi esclusi)» ed errore esplicito oltre 16; nome normalizzato NFC; età intera 6–110 con messaggio (nessun valore sostituito); risposte del quiz tutte diverse.
- **Rete e archivio** (007, 014, 020, 030): rilevatore riprovabile dopo un errore, messaggio «Connessione assente…» e pulsante «Riprova» che conserva il modulo; precaricamento del riconoscimento del volto appena le dichiarazioni sono complete, con barra di avanzamento in percentuale; ogni accesso a `localStorage` protetto con copia in memoria (L2 parte anche senza archivio); avviso se l'archivio è bloccato o pieno; testa salvata in WebP (~37 KB invece di ~240 KB).
- **Ripresa e navigazione** (011, 025, 028): la ricarica riapre la mappa; Indietro durante un livello apre la pausa e un secondo Indietro torna alla mappa; cambiando il nome si chiede se tenere i progressi.
- **Layout** (009, 026, 013): altezze ≤ 420 px con quiz a griglia 2×2 senza porta, vittoria su due colonne, menu di pausa su due colonne e modale scorrevole, «Avanti» portato in vista; con la croce di L2 attiva il campo si sposta fuori dai tasti; ruotando lo schermo durante L2 il gioco si ferma e propone di ricominciare con un campo adatto; avviso «Ruota il telefono» aggiornato a ogni rotazione.
- **Correttezza** (012, 022, 023, 027, 029): un nemico di L1 compare solo se non è addosso al personaggio; girandole ad almeno 120 u dal bordo di una buca davanti; uscita durante «La porta si apre…» senza salto alla vittoria; zoom con le dita non più bloccato; errori gestiti e messaggio XNNPACK registrati come informazioni, non come errori.
- **Test**: `test/e2e.mjs` esteso da 36 a 83 controlli (consenso, minori, 320 px, rete assente, archivio bloccato/pieno, qualità del volto con le immagini derivate del QA copiate in `test-assets/qa-*`, rotazione, cronologia). Esito in `test/ultimo-esito-e2e.log`.
- Testo: «1 risposta giusta su 3» (prima «1 risposte giuste»).
- **Restano aperte** (vedi `CORREZIONI.md`): QA-PROTO-008 (durate, serve nuovo contenuto di design), 010 (mappa verticale dedicata, design del Creative Director), 019 (scelta del volto con più persone: tocca la decisione «ritaglio completamente automatico»).

### v0.1 — 27/11/2026
Prima versione: Mondo 1 (L1–L3), configurazione, ritaglio automatico, mappa, test e2e 36/36.

## Limiti noti (v0.6)
- **v0.6**: a 320 px di larghezza la barra del faro è di 128 px (non 160) perché tra le vite e la pausa restano 151 px. Le icone e la barra sono solo in L4 e L5; gli altri livelli hanno l'HUD in testo come nella v0.5. Il +25% dei testi per Piccoli/Senior (CD 25) non è applicato.
- **Mondo 2 (v0.4)**: durate stimate dai parametri (L4 ≈ 2 min, L5 ≈ 2,5–3 min, L6 ≈ 1,5–2 min in Avventura), non misurate con giocatori. L5 su telefono in orizzontale ha un campo stretto (il default proposto è il verticale per L5). L6 usa dati fittizi fissi e un segnaposto al posto della foto. Grafica di L4–L5 corretta nella v0.5 secondo la validazione del Creative Director (6 modifiche non applicate, vedi Changelog).
- **Mondo 3 (v0.5)**: durate non misurate (stima L7 ≈ 1,5–2,5 min, sotto i 3–4 min del GDD; L8 ≈ 1,5–2 min). Un solo layout per la torre e per il labirinto. Grafica e scenario della mappa segnaposto; quadri della torre segnaposto etichettati. L9 usa dati fittizi fissi (le schede «frase tipica» e «passione» non sono nel modulo). Manca l'animazione che completa i nomi lunghi in L8. Comandi di L7 come L1 nel prototipo (◀ ▶ + Salto), non la camminata automatica del GDD §4.
- **Dipendenza dalla v0.3**: se `il-mondo-di-nome-v03/` venisse cancellata, il ritaglio (wasm e modello) e i font della v0.5 e della v0.6 smetterebbero di funzionare.
- **CSP in meta**: la policy è dichiarata nella pagina (GitHub Pages non permette intestazioni HTTP proprie). Copre tutto ciò che la pagina carica; in produzione (Hetzner) va messa anche come intestazione del server.
- **Durate da tarare**: il Mondo 1 dura 97–107 s contro i 6–8 minuti del GDD (questione nel pacchetto decisioni); L1 si attraversa in meno di 1 minuto correndo, contro i 2–3 minuti del GDD; L2 dura ~1–2 minuti. Valori di velocità e densità sono indicativi.
- **Ritaglio**: provato con una sola foto sintetica frontale (volto trovato con confidenza 0,91) e con un'immagine senza volto. Non provato su foto reali, di profilo, scure, con occhiali scuri, con più persone, su HEIC (non supportato: il browser non lo apre; serve conversione lato server o un decoder). Il modello «short range» funziona meglio quando il volto è grande: per foto con volti piccoli il codice riprova su 5 riquadri sovrapposti, ma non è garantito. L'ovale è calcolato con proporzioni fisse: capelli molto voluminosi possono uscire dal bordo. Nessun controllo sui contenuti inappropriati. Dalla v0.2 ci sono soglie provvisorie di dimensione, confidenza, luce e inclinazione (vedi `js/face.js`, oggetto `QUALITY`), tarate solo su immagini sintetiche.
- **Peso**: il file WebAssembly di MediaPipe è di ~14,7 MB (caricato solo alla prima foto). Per la produzione va valutato un caricamento differito o un modello più leggero.
- **Non inclusi**: accesso con utente e password, server Hetzner, schermata di apertura, prova comandi, comandi semplificati Senior (§3.4), modalità Piccoli/Senior (testo +25%, alto contrasto, lettura vocale), corpi bambino/bambina, foto aggiuntive (cartoline e quadri sono segnaposti disegnati), Mondo 4, Festa, scrigno e voucher, audio, schermata di rotazione animata (c'è solo un avviso testuale in verticale su touch), salvataggio sul server.
- **Testi** provvisori; il testo del consenso va validato da un legale.
- **Prove su dispositivi reali**: non fatte. Verifiche solo con Chrome headless (desktop ed emulazione di telefono/tablet con touch). Safari iOS, Firefox e Android reali sono da provare.
- **Accessibilità**: contrasti dalla palette approvata, aree touch ≥48 px, nessun lampeggio oltre 3 Hz; non è stato fatto un audit completo (lettori di schermo, navigazione da tastiera della mappa ecc.).
