# «Il Mondo di [Nome]» · prototipo interno v0.11

| Campo | Valore |
|---|---|
| Ambito | Edizione Compleanno · **Mondo 1 «Le radici»**: L1 «Primi passi» (platform), L2 «Il Bruco Goloso» (serpente), L3 «La Porta dei Ricordi» (quiz) · **Mondo 2 «L'avventura»** (dalla v0.4): L4 «Corsa sul Lungomare» (corsa automatica), L5 «Pattuglia Cometa» (sparatutto verticale), L6 «La Porta dei Viaggi» (quiz con anno e foto) · **Mondo 3 «Oggi»** (dalla v0.5): L7 «La Torre degli Interruttori» (platform verticale), L8 «Il Bruco delle Lettere» (serpente nel labirinto), L9 «La Porta delle Passioni» (quiz) · **Mondo 4 «Domani» e Finale «La Festa»** (dalla v0.7): L10 «Il Carico delle Stelle» (sparatutto verticale con raggio traente e boss), L11 «La Porta di [Nome]» (quiz), L12 «La Corsa verso la Festa» (corsa a tre corsie) → scena della Festa con dedica e scrigno del regalo |
| Specifiche | `03-design/gdd-v0.1.md` (§1.2, §2.0–2.3, §3, §4, §5, §7, §8) · `04-creative/direzioni-artistiche-v0.1.md` (direzione B «Album di Carta», tecnica A) |
| Decisioni di Jurgen applicate | Ritaglio della testa **completamente automatico** (con «Rifai ritaglio» facoltativo) · corpi uomo e donna (bambino e bambina previsti, non inclusi) · voucher: nel prototipo solo l'esempio fittizio del GDD §8 («Weekend in rifugio per due», codice RIFUGIO-40), mostrato solo all'apertura dello scrigno (il modulo e il server non ci sono ancora, **in attesa di Jurgen**: D23–D25) |
| Stato | Prototipo interno **non destinato alla vendita né ai clienti**. Grafica segnaposto. |
| Versione | **v0.11** — **correzione QA-PROTO-039**: in L4 «Corsa sul Lungomare» i due cartelli del tutorial («Salta!» e «Scivola!») sono alzati quanto basta perché il testo stia sopra la testa del personaggio (+33% dalla v0.8): alzata calcolata dal formato, circa 22 px CSS a 320×568, 34 a 360×640, 40 a 640×360 e 740×360, 175 su desktop 1366×768; posizione orizzontale, testi, meccaniche, durate e personaggio invariati; chiave di salvataggio v11, importa in sola lettura v10 e precedenti. **v0.10** — **correzione QA-PROTO-038**: in L12 a 320 px di larghezza i tasti a schermo ▼ e ▶ non si sovrappongono più (tasti da 56 px, Salto 72 px, ▼ e Salto affiancati con 10 px di spazio, solo sotto i 341 px); nessun altro cambiamento (meccaniche, durate, grafica, personalizzazione, CSP e libreria identici alla v0.9); chiave di salvataggio v10, importa in sola lettura v09 e precedenti. **v0.9** — **«rilievo a strati»** (secondo passaggio tridimensionale del Creative Director, `04-creative/rilievo-3d-v0.8.md`): ombra doppia (contatto netto + portata morbida) su 3 livelli di altezza, spessore del cartoncino in due passi, fibre di carta su ogni ritaglio, piani di scena con foschia, luce radente sui fondi scuri (L5, L10, L12 notte), nuovi elementi decorativi (steccato, fiori, sassolini, seconda fila di cabine, pianeta di carta, mazzetto di fogli della Festa…); stesse meccaniche, durate, palette e personaggio della v0.8; chiave di salvataggio v09. **v0.8** — **livelli di circa 1 minuto** (L4, L5, L7, L10, L12 accorciati; durate misurate con `test/durate.mjs`), **aspetto «Album di Carta» in rilievo 3D** (ritagli a strati con ombra morbida, spessore del cartoncino, bordo bianco, volume, parallasse) e **personaggio +33%** in tutti i livelli; chiave di salvataggio v08 (decisioni di Jurgen del 9/12, vedi «Changelog» e `CORREZIONI.md`). **v0.7** — **Mondo 4 «Domani» (L10, L11) e Finale «La Festa» (L12 + scena della Festa + scrigno con voucher, attestato e album)** secondo il GDD v0.1 §1.2, §1.3, §2.4, §2.5, §4.3; mappa a 4 mondi con stelle su 36; chiave di salvataggio v07. I punti che il GDD non definisce sono default **in attesa di Jurgen** (pacchetto decisioni, «Sezione aggiunta v0.7», W1–W20). **v0.6** — import dei dati precedenti scritto subito sulla chiave v06 (QA-PROTO-036), «1 stella» al singolare nelle etichette accessibili (037), grafica di L4–L5: cartolina (CD 17), icone SVG dell'HUD (20), barra del faro (21), invito a ruotare in L5 (23). Stesse meccaniche e stessi livelli della v0.5 (vedi «Changelog»). **v0.5** — telemetria di MediaPipe bloccata (QA-PROTO-033), mappa in verticale (034), README (035), grafica di L4–L5 corretta secondo la validazione del Creative Director, **Mondo 3 «Oggi» (L7–L9)** (vedi «Changelog» e `CORREZIONI.md`). Le versioni precedenti restano invariate in `06-prototipi/proto-v0.1/` … `proto-v0.4/` e online. |
| Data | 10/12/2026 (v0.11 e v0.10) · 09/12/2026 (v0.9, v0.8, v0.7 e v0.6) · 03/12/2026 (v0.5) · 01/12/2026 (v0.4) · 27/11/2026 (v0.1–v0.3) |
| Online | v0.11 **non pubblicata** (solo locale, zip `/workspace/il-mondo-di-nome-v11-da-pubblicare.zip`). v0.10 online: https://jurgenk3.github.io/deb-level-27/il-mondo-di-nome-v10/ (accanto a `il-mondo-di-nome-v09/`, `il-mondo-di-nome-v08/`, `il-mondo-di-nome-v07/`, `il-mondo-di-nome-v06/`, `il-mondo-di-nome-v05/` e `il-mondo-di-nome-v03/`; **non pubblicato**: serve l'approvazione di Jurgen) |

## Come avviarlo

**File pesanti condivisi con la v0.3.** Per non ricaricare ~15 MB, la v0.11 non contiene `models/`, `fonts/` né il WebAssembly: li prende in modo relativo da `../il-mondo-di-nome-v03/` (`lib/mediapipe/wasm/`, il modello `blaze_face_short_range.tflite`, i font). Contiene invece **solo** la libreria JS di MediaPipe in `lib/mediapipe/vision_bundle.mjs` (156 KB), copia della 1.2.3 **con la telemetria disattivata** (QA-PROTO-033, vedi «Privacy»). Online funziona perché le cartelle sono affiancate nel repo `JurgenK3/deb-level-27`. **La cartella `il-mondo-di-nome-v03/` non va cancellata né spostata finché esistono la v0.4, la v0.5, la v0.6, la v0.7 e la v0.8.**

In locale serve quindi una radice con le due cartelle affiancate, come su GitHub Pages:

```bash
mkdir -p /tmp/sito && cd /tmp/sito
ln -sfn /home/box/progetto-giochi/06-prototipi/proto-v0.3 il-mondo-di-nome-v03
ln -sfn /home/box/progetto-giochi/06-prototipi/proto-v0.11 il-mondo-di-nome-v11
python3 -m http.server 8765
# poi apri http://localhost:8765/il-mondo-di-nome-v11/
```

Va servito da un server: aperto con doppio clic (`file://`) i moduli JS e il modello del volto non si caricano.

## Cosa contiene

```
index.html            schermate: configurazione, mappa, livello (canvas), quiz, vittoria, pausa; Content-Security-Policy (v0.5)
css/style.css         stile «Album di Carta»: palette Compleanno B, pannelli di carta, HUD a strisce, tasti touch
js/main.js            stato, salvataggio locale, configurazione, mappa, avvio livelli, pausa, «Prosegui comunque», vittoria, Festa e scrigno (v0.7)
js/face.js            rilevamento del volto (MediaPipe) e ritaglio automatico ovale, senza bordo né contorno
js/character.js       corpi SVG originali (uomo, donna) + testa fotografica, proporzione testa:corpo 1:1,5
js/paper.js           texture di carta generata nel browser, forme «strappate», coriandoli, candeline, Nuvolette; v0.9: livelli di altezza ELEV, ombra doppia, spessore in due passi, fibre, scena scura, cache dei ritagli, stelle a strati, pianeta
js/level1.js          L1 «Primi passi»
js/level2.js          L2 «Il Bruco Goloso»
js/level3.js          motore quiz: L3 «La Porta dei Ricordi», L6 «La Porta dei Viaggi», L9 «La Porta delle Passioni» e L11 «La Porta di [Nome]» (scelta multipla, anno con cursore, foto)
js/level4.js          L4 «Corsa sul Lungomare» (v0.4)
js/level5.js          L5 «Pattuglia Cometa» (v0.4)
js/level7.js          L7 «La Torre degli Interruttori» (v0.5)
js/level8.js          L8 «Il Bruco delle Lettere» (v0.5)
js/level10.js         L10 «Il Carico delle Stelle» (v0.7)
js/level12.js         L12 «La Corsa verso la Festa» (v0.7)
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
3. **Mappa del Mondo 1** come pagina d'album: sentiero cucito, tappe a bottone (64 px), lucchetti, stelle per tappa e totale, segnaposto con la testa del festeggiato, polaroid della cartolina che si riempie quando la si trova in L1. **v0.4:** una pagina per mondo; in alto a destra del Mondo 1 il collegamento «Mondo 2» (bloccato finché non si apre la porta di L3), nel Mondo 2 il ritorno «Mondo 1» e il lucchetto «Mondo 3» (non incluso); frecce ◀ ▶ nella didascalia. Dopo L3, «Torna alla mappa» apre il Mondo 2. Segnaposto con la testa senza ombra né bordo (QA-PROTO-031). **v0.5 (QA-PROTO-034):** quando l'area della mappa è più alta che larga (telefono in verticale) i collegamenti tra mondi non stanno più dentro la mappa: diventano i pulsanti «◀ Mondo N» / «Mondo N ▶» della didascalia; le etichette delle tappe stanno sotto tutte le tappe e non ricevono tocchi. **v0.5 (Mondo 3):** in fondo al Mondo 2 il collegamento «Mondo 3» si attiva dopo la porta di L6 e «Torna alla mappa» apre il Mondo 3; nel Mondo 3 ci sono il ritorno «Mondo 2», il lucchetto «Mondo 4» (non incluso) e la polaroid della cartolina 3. Stelle totali su 27. In verticale le etichette del Mondo 3 usano nomi brevi. **v0.7 (Mondo 4):** il collegamento «Mondo 4» si attiva dopo la porta di L9 e «Torna alla mappa» apre il Mondo 4 «Domani» (tappe 10–12, polaroid della cartolina 4, tenda della Festa); stelle totali su 36. Dopo il finale nella didascalia del Mondo 4 compare «🎁 Il tuo regalo», che riapre lo scrigno (GDD §1.3 passo 11).

**v0.7 · Finale (GDD §1.3 passi 7–10, §4.3):** all'arrivo di L12 parte la scena della Festa: «Buon compleanno, [Nome]!», il numero dell'età se è un «anno tondo» (18, 30, 40, 50, 60), il personaggio, la dedica e la firma di chi regala (esempio GDD §8, Marco), l'esito della corsa. Sotto c'è lo **scrigno**: si apre tenendolo premuto 1 s (tastiera: Invio tenuto premuto; un clic breve non basta). Dentro: il voucher (titolo, codice con «Copia», testo di chi regala) — letto solo in quel momento, prima non è nella pagina —, l'attestato con le stelle su 36 e l'album delle 4 cartoline. Senza voucher (`state.voucher = null`) si vedono solo attestato e album.
4. **L1 «Primi passi»**: scorrimento laterale nel giardino di casa (casetta con altalena), ~8.000 unità di percorso, 35 candeline, buche, piattaforme di cartoncino, Nuvolette Brontolone (si eliminano saltandoci sopra e scoppiano in coriandoli, di lato costano una vita), cartolina su una piattaforma alta, girandole come checkpoint, arco di palloncini come traguardo. Cartello del salto all'inizio; **nessun nemico prima di x=2000 e comunque nessuno nei primi 20 s**. Salto più alto tenendo premuto, tolleranze (coyote time, comando memorizzato, area di collisione ridotta) per modalità.
5. **L2 «Il Bruco Goloso»**: griglia a quadretti senza pareti (v0.3): uscendo da un lato il bruco rientra dal lato opposto, testa del bruco = testa fotografica (≥28 px CSS), dolcetti (+1), fetta di torta bonus ogni 5 dolcetti per 6 s (+2). Solo urtare la propria coda costa una vita; vite finite: Avventura riparte con la lunghezza dimezzata, Sfida da capo.
6. **L3 «La Porta dei Ricordi»**: 3 domande scelte a caso tra quelle complete, 4 risposte (3 in Passeggiata; 2 per vero/falso), commento di chi regala dopo ogni risposta, aiuto «elimina una risposta sbagliata» (sempre in Passeggiata, 1 volta in Avventura, mai in Sfida), 15 s per domanda in Sfida. La porta si apre sempre; stelle = risposte giuste.
7. **L4 «Corsa sul Lungomare»** (v0.4, GDD §2.2): corsa automatica in una corsia sul lungomare di assi, verso il faro; distanza fissa — **v0.8: 18.000 u in Avventura, 10.000 in Passeggiata, 21.500 in Sfida (≈ 1 min; erano 40.000 u per tutte, ≈ 2 min)**; castelli di sabbia bassi da saltare, striscioni alti sotto cui scivolare, buche; conchiglie da raccogliere; girandole-checkpoint; pontile rialzato con la cartolina del Mondo 2; cartelli «Salta!» e «Scivola!» nel primo tratto. Caduta in una buca: una vita e si riparte poco prima della buca; vite finite: dall'ultima girandola.
8. **L5 «Pattuglia Cometa»** (v0.4, GDD §2.2): campo verticale, navetta di carta con la testa nel casco trasparente (≥ 28 px CSS anche su telefono in orizzontale), 3 ondate di meteorine buffe in formazioni (**v0.8: 3 formazioni per ondata, 2 in Passeggiata, ogni 3,5 s; erano 10 ogni 4,6 s**) (fila, V, zigzag, colonne, pioggia), stelline come proiettili, potenziamenti «doppio colpo» (12 s) e «scudo extra»; scudo 5 (Avventura), 3 (Sfida), infinito (Passeggiata). Scudo esaurito: si riparte dall'inizio dell'ondata. Alla fine arriva la stazione delle stelle.
9. **L6 «La Porta dei Viaggi»** (v0.4, GDD §2.2): 3 domande in ordine fisso: luogo (scelta multipla), anno con cursore «più vicino vince» (stella piena a ±1, mezza a ±3; cursore dall'anno di nascita a oggi), foto da collocare con **segnaposto etichettato** (le foto aggiuntive non sono ancora nel prototipo). Dati fittizi dell'esempio GDD §8; nessun editor nel modulo per ora.
10. **L7 «La Torre degli Interruttori»** (v0.5, GDD §2.3): si sale invece di scorrere. **v0.8: 9 piani + terrazza (6 in Passeggiata; erano 12)**; pianerottoli di legno ai piani 3, 6, 9 (checkpoint; in Sfida solo il 6°). Negli altri piani una piattaforma di famiglia A (terracotta a righe, angoli vivi) o B (salvia a pois, angoli tondi): una famiglia è «piena», l'altra «vuota» (tratteggiata, si attraversa). Ogni interruttore (tondo senape sospeso 140 u sopra il piano di sotto) scambia le famiglie al contatto, anche a mezz'aria: per salire si salta verso il piano successivo toccando l'interruttore. Dal pavimento si può sempre rimettere lo stato (nessun vicolo cieco). Pericoli solo ambientali: spine morbide sui pianerottoli 6 e 9 (non in Passeggiata) e vento a raffiche negli ultimi due piani prima della terrazza (v0.8: piani 7–8, in Passeggiata 4–5; erano 7–11; ogni 6 s, annunciato). 27 candeline (18 in Passeggiata; erano 36), cartolina del Mondo 3 sull'ultimo pianerottolo prima della terrazza, quadri **«FOTO segnaposto»** alle pareti. Legenda «Piene: righe / pois» in alto a sinistra.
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
| L10 | Come L5 (fuoco automatico con F, preferenza sulla chiave v08); il raggio traente parte da solo dopo 1 s sotto una capsula | Come L5 (invito a ruotare il telefono in verticale) |
| L11 | Come L3 | Come L3 |
| L12 | ← → o A D = corsia; Spazio, ↑ o W = salto; ↓ o S = scivolata | Scorrimento a sinistra/destra = corsia, tocco = salto, scorrimento giù = scivolata; in più tasti ◀ ▶ ▼ Salto (invito a ruotare in orizzontale); **v0.10:** sotto i 341 px i tasti sono più piccoli (56 px, Salto 72 px) e distanziati |
| Scrigno | Invio tenuto premuto 1 s | Tenere premuto 1 s |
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
| Scudo L10 | infinito | 5 | 3 |
| Capsule necessarie L10 | 1 | 3 | 4 |
| Colpi per punto debole L10 | 4 | 6 | 8 |
| Vite L12 | infinite (un urto rallenta) | 5 | 3 |
| «Prosegui comunque» | — | dopo 3 sconfitte | dopo 3 sconfitte |

### Stelle
- L1: 1 = completato · 2 = ≥80% delle candeline · 3 = ≥80% + cartolina (GDD §2.0).
- L2 (regola provvisoria, da tarare): 1 = completato · 2 = ≥80% delle torte bonus comparse · 3 = anche senza perdere vite.
- L3: 1 stella per risposta giusta.
- L4: 1 = arrivato al faro · 2 = ≥80% delle conchiglie · 3 = ≥80% + cartolina (GDD §2.0).
- L5 (default da approvare): 1 = completato · 2 = ≥80% delle meteorine scoppiate · 3 = ≥80% + tutti i potenziamenti raccolti.
- L6: luogo e foto 1 stella se giusti; anno 1 stella a ±1, ½ a ±3 (default GDD da approvare). Le mezze stelle si vedono anche sulla mappa e nel totale (su 36 dalla v0.7).
- L7: 1 = terrazza raggiunta · 2 = ≥80% delle candeline · 3 = ≥80% + cartolina (come L1 e L4).
- L8 (default da approvare): 3 = nessuna lettera fuori ordine e nessuna vita persa · 2 = al massimo 2 lettere fuori ordine · 1 = completato.
- L9: 1 stella per risposta giusta (come L3).
- L10 (GDD §2.4): servono la cometa battuta e almeno 3 capsule su 5 (Avventura) · 1 = 3 capsule · 2 = 4 capsule (default) · 3 = tutte e 5 le capsule. La cartolina 4 non conta per le stelle (default **in attesa di Jurgen**).
- L11: 1 stella per risposta giusta (come L3).
- L12 (GDD §2.5): 3 = tutte le candeline dell'età · 2 = ≥80% · 1 = arrivato; ogni porta sbagliata toglie una stella (minimo 1, default **in attesa di Jurgen**), nessuna vita.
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
# radice con le cartelle v03 e v10 affiancate, vedi «Come avviarlo», server su 8765
(cd test && npm install)               # una volta: installa playwright-core
CHROME=/usr/bin/google-chrome node test/e2e.mjs http://localhost:8765/il-mondo-di-nome-v10/
# v0.10: solo il controllo mirato dei tasti di L12 (320×568, 360×640, 640×360; già incluso nell'e2e); --shots <cartella> salva le schermate:
node test/tasti-l12.mjs http://localhost:8765/il-mondo-di-nome-v10/ --shots screenshots
# v0.9: tempo di disegno per fotogramma con CPU ×4 (L1, L2, L4, L5, L7, L8, L10, L12) e schermate di confronto v0.8/v0.9:
ONEVP=1 node test/perf-frame.mjs http://localhost:8765/il-mondo-di-nome-v10/ v10
node test/schermate-v08-v09.mjs http://localhost:8765/il-mondo-di-nome-v10/ v10   # serve anche il-mondo-di-nome-v08 per «v08»
# solo la tabella delle durate (scrive test/durate-v0.8.md, ~5 s):
node test/durate.mjs http://localhost:8765/il-mondo-di-nome-v10/
```
Il test usa Chrome headless: **335 controlli nella v0.11** (in più rispetto alla v0.10: i 3 controlli dell'import dalla chiave v10; nessun nuovo controllo sul cartello di L4, verificato con le schermate). **332 controlli nella v0.10** (in più rispetto alla v0.9: il controllo mirato dei tasti di L12, `test/tasti-l12.mjs`: centro di ◀ ▶ ▼ Salto che colpisce il proprio tasto, nessuna sovrapposizione e ≥ 8 px a 320 px, ▶ che cambia corsia senza far scivolare; chiave v10 con import da v09; nessun altro cambiamento). **328 controlli nella v0.9** (in più rispetto alla v0.8 la sezione «v0.9 · rilievo a strati»: valori ELEV, funzioni esportate, tessera delle fibre, ombra doppia del personaggio, scena scura spenta dopo L5/L10/L12 notte, cache dei ritagli, modalità leggera, draw() con CPU ×4 sotto 12 ms in L10 e L12, niente filter su #win-char/#festa-char, ombre CSS, porta di L3, Festa a fogli, mappa con ombra doppia/fibre/spessori nei 4 mondi; import anche dalla chiave v08; CSP e libreria identiche alla v0.8). **310 controlli nella v0.8** (in più rispetto alla v0.7 la sezione «v0.8»: durate simulate di L4, L5, L10, L12 e stimate degli altri livelli nelle 3 modalità con soglie «circa 1 minuto», scala del personaggio +33%, ombra morbida, testa del bruco, chiave del fuoco automatico v08, colpi al punto debole laterale di L10, HUD senza sovrapposizioni a 360×640 e 640×360, CSP e libreria identiche alla v0.7, nessuna risorsa esterna; i controlli della v0.7 su L4, L7 e L10 sono aggiornati ai nuovi valori). Nella v0.7 erano 289 (in più rispetto alla v0.6 la sezione «v0.7 Mondo 4 e Finale»: mappa a 4 mondi, L10 divisione degli asteroidi/raggio traente/sgancio/boss a 3 fasi/stelle dalle capsule/cartolina/sconfitta, L11 domande e tempo in Sfida, L12 candeline/corsie/scenari/checkpoint/porte/Passeggiata/tasti a schermo, Festa, scrigno con voucher, «Copia», attestato, album, senza voucher, da tastiera, «Il tuo regalo», inviti a ruotare di L10 e L12). Nella v0.6 erano 235 (sezioni «v0.6 QA-PROTO-036/037» e «v0.6 grafica mod. 17/20/21/23»; le altre come nella v0.5: sezioni «v0.5 QA-PROTO-033/034/035», «v0.5 grafica L4/L5», «v0.5 Mondo 3», «L7», «L8», «L9»; durata ~2,5 min perché il controllo di rete tiene due pagine aperte 95 s, in parallelo al resto). Nella v0.4 erano 144 (quelli della v0.1–v0.3 più le sezioni «v0.4»: file pesanti caricati da `../il-mondo-di-nome-v03/`, mappa a pagine e collegamento tra i mondi, L4 salto/scivolata/urto/buca/cartolina/faro, L5 movimento/fuoco/scudo/ondate/stazione, L6 cursore, mezza stella e segnaposto della foto, QA-PROTO-031 e 032, comandi touch di L4–L6 su telefono in orizzontale). Esito dell'ultima esecuzione in `test/ultimo-esito-e2e.log`, schermate in `screenshots/`. Il test controlla anche che non ci siano errori JS né richieste verso l'esterno.

## Changelog

### v0.11 — 10/12/2026
Richiesta di Jurgen del 10/12 ore 8:47 (Santo Domingo): proseguire i lavori prima del reset. Ambito: correggere **solo** QA-PROTO-039 (P3). Restano aperte 008, 010 e 019 (decisioni di Jurgen). La v0.10 non è stata toccata.
- **L4, cartelli del tutorial** (`js/level4.js`, disegno dei cartelli): al via il personaggio ingrandito copriva l'inizio del sottotesto «touch: tocca» (si leggeva «ouch: tocca») a 640×360, 740×360, 360×640 e 320×568; su desktop il corpo copriva il testo quando il cartello gli passava dietro. Spostare il cartello in avanti non bastava: il personaggio resta a circa 1/4 dello schermo e il cartello gli passa davanti comunque. Soluzione scelta (la terza suggerita dal QA, «testo sopra la testa»): il cartello sale di un'alzata calcolata dal formato, in px CSS: `max(0, (SPR_H + 8) × scala / dpr − 80)`, cioè altezza del personaggio in px CSS + 8 px di margine − 80 px CSS (distanza fra terra e riga di base del sottotesto). Valori: ≈ 22 px a 320×568, 34 a 360×640, 40 a 640×360 e 740×360, 175 su desktop 1366×768. Il palo si allunga fino a terra. Stessa alzata per il secondo cartello «Scivola!» (stesso disegno), per coerenza.
- Scartata: spostare il cartello più avanti (o la partenza più indietro): cambia solo il momento della sovrapposizione, non la elimina.
- **Chiave di salvataggio** `mondo-di-nome-proto-v11` (importa v10 → v09 → v08 → v07 → v06 → v05 → v04 → v02 e scrive subito la v11; fuoco automatico su `mondo-di-nome-proto-v11-autofire`, con lettura della preferenza v10, v09 e v08). Le chiavi precedenti non vengono mai riscritte.
- **Test**: controlli sulle chiavi, sul titolo e sul badge aggiornati a v11; import anche dalla chiave v10.
- Invariati: meccaniche, durate, velocità, posizione orizzontale dei cartelli, testi, grafica del personaggio, stile, tasti di L12 (correzione 038 della v0.10), CSP, libreria.
- Schermate: `screenshots/v11-L4-<formato>.png` (v0.11) e `screenshots/v11-L4-<formato>-confronto-v0.10.png` (v0.10), personaggio a x = 1100 in L4, formati 640×360, 740×360, 360×640, 320×568, 1366×768.

### v0.10 — 10/12/2026
Decisione di Jurgen del 10/12 («Correggi e pubblica»): correggere **solo** QA-PROTO-038 (P2). Le anomalie 039, 008, 010 e 019 restano com'erano.
- **L12, tasti a schermo a 320 px** (`css/style.css`, regola `@media (max-width: 340px)` su `#touch-l12`): a 320×568 ▼ (x 135–203 px) si sovrapponeva a ▶ (x 106–174 px) per 39 px e un tocco al centro di ▶ faceva scivolare invece di cambiare corsia. Ora, solo sotto i 341 px e solo in L12: ◀ ▶ ▼ da 56 px, Salto da 72 px, margini laterali 16 px, ▼ e Salto affiancati con 10 px di spazio (`.tp-right` diventa flex). Misure a 320×568: ◀ 16–72, ▶ 82–138, ▼ 166–222, Salto 232–304 (distanze 10 / 28 / 10 px; il centro di ogni tasto colpisce quel tasto). A 360×640 e 640×360 l'aspetto dei tasti è identico alla v0.9.
- **Chiave di salvataggio** `mondo-di-nome-proto-v10` (importa v0.9 → v0.8 → v0.7 → v0.6 → v0.5 → v0.4 → v0.2 e scrive subito la v10; fuoco automatico su `mondo-di-nome-proto-v10-autofire`, con lettura della preferenza v09 e v08). Le chiavi delle versioni precedenti non vengono mai riscritte.
- **Test**: nuovo `test/tasti-l12.mjs` (richiamato anche da `test/e2e.mjs`); controlli sulle chiavi aggiornati a v10.
- Invariati: meccaniche, durate, grafica, personalizzazione, CSP, `lib/mediapipe/vision_bundle.mjs` (senza telemetria).

### v0.9 — 09/12/2026
Decisione di Jurgen del 9/12: «Fai fare al Creative Director un secondo passaggio più tridimensionale». Specifica `04-creative/rilievo-3d-v0.8.md` (la patch di riferimento del CD **non** è stata applicata: usata solo come confronto).
- **Sistema globale** (`js/paper.js`): tre livelli di altezza `ELEV` (E1 sfondo, E2 scenario/piattaforme, E3 oggetti di gioco); ogni ritaglio ha **ombra di contatto netta + ombra portata morbida**, **spessore del cartoncino in due passi** (clamp(h × 0,08, 2, 2/4/5 u)), **fibre di carta** generate a runtime (tessera 128×128, seme 23), luce radente sul bordo alto dei ritagli > 14 u, bordo strappato più evidente. Nuvole, coriandoli, candeline, stelline e Nuvolette con contatto netto.
- **Personaggio** (`js/character.js`): contatto netto solo sul corpo (la testa resta senza bordo né ombra netta, decisione del 27/11) + portata morbida su tutta la figura; ombra a terra (ellisse) in L1, L4, L7, L12. Dimensioni +33% e hit-box invariate.
- **Livelli**: L1 colline lontane (nuovo piano 0,15) + foschia, steccato di carta, terreno a strati con sassolini, prato rialzato, fiori di carta; L2 spessore dei segmenti e cornice con ombra; L4 mare con contatto e doppia spuma, seconda fila di cabine, assi con chiodi e luce; L5/L10 scena scura (niente ombre scure, luce radente), stelle su 3 profondità, pianeta di carta; L7 tessera di mattoni pre-renderizzata, ombra interna del vano, seconda banda di nuvole, cornici con passepartout; L8 siepi E2 in un canvas statico; L12 colline E1/E2, foschia, bordi di spessore del sentiero, ostacoli/porte/arco E3, notte del Mondo 4 con stelle e scena scura.
- **DOM**: pulsanti, tappe, strisce dell'HUD, tasti touch, porta e risposte del quiz con ombra di contatto + portata e «labbro»; foto del quiz con nastro adesivo; **tolto il `filter: drop-shadow` di `#win-char` e `#festa-char`** (ombra doppia). Mappa: filtro a ombra doppia, foglio con spessore, fibre, ombra del percorso, secondo foglio sotto le polaroid, copie di spessore sotto case/torri/tende/pianeta. Festa: mazzetto di fogli dietro il pannello, nastro sulla dedica, scrigno in rilievo, titolo con ombra.
- **Prestazioni**: cache dei ritagli statici su canvas fuori schermo (colline, terreno, cabine, mare, muro, nuvole, labirinto), sfocatura solo sulle forme ≥ 40 u, fibre senza clip, **modalità leggera automatica** se il disegno supera in media 14 ms su 60 fotogrammi. Misure in `CORREZIONI.md` (v0.9). Misure con CPU ×4: draw() JS 0,5–3,2 ms in tutti i livelli (L10 ≈ 1,6–2,1 ms, L12 ≈ 1,8–3,1 ms), sotto la soglia di ~12 ms; tempo totale per fotogramma in headless uguale o minore della v0.8 (tabella in `CORREZIONI.md`, v0.9, e `test/perf-v0.9.md`).
- **Chiave di salvataggio** `mondo-di-nome-proto-v09` (importa v0.8 → v0.7 → v0.6 → v0.5 → v0.4 → v0.2 e scrive subito la v09; fuoco automatico su `mondo-di-nome-proto-v09-autofire`, con lettura della preferenza v08).

### v0.8 — 09/12/2026
Decisioni di Jurgen del 9/12: «I livelli sono troppo lunghi», «circa 1 minuto a livello», effetto più tridimensionale come l'immagine dello stile (`04-creative/direzioni-artistiche-v0.1/dirB-mondo-avventura.png`), personaggio più grande.
- **Durata ≈ 1 minuto per livello** (Avventura, giocatore medio; tabella completa in `test/durate-v0.8.md`): L4 40.000 → 18.000 u (P 10.000, S 21.500); L5 10 → 3 formazioni per ondata (2 in Passeggiata), ogni 3,5 s; L7 12 → 9 piani (6 in Passeggiata); L10 capsule a 3/10/17/24/31 s (erano 8…80 s), cartolina a 20 s (era 50), Cometa 3 colpi per punto debole (P 2, S 4; erano 4/6/8); L12 tratti 17.000 → 4.800 u e porte 5.200 → 3.900 u (P ×0,55, S ×1,1); L1 in Passeggiata 13 → 9 segmenti. L2, L3, L6, L8, L9, L11 erano già sotto il minuto e restano invariati. Stelle, checkpoint e cartoline seguono le nuove lunghezze (soglie in percentuale: invariate).
- **Rilievo 3D «Album di Carta»** (tutto in canvas/CSS/SVG locale): ogni ritaglio ha un'ombra morbida sfocata, lo spessore del cartoncino (bordo più scuro sotto), un leggero gradiente di volume (luce in alto), il bordo bianco; texture di carta più marcata; parallasse tra i piani (L1: nuvole, colline lontane e vicine, cespugli in primo piano; L12: nuvole e due file di colline; L4: nuvole di carta, sole e mare a strisce; L7: nuvole e mattoni a velocità diverse accanto alla torre); ombre morbide anche su pulsanti, pannelli, tappe della mappa, strisce dell'HUD, voucher, attestato e album. Palette del design system invariata (sezione «v0.8 – rilievo 3D» in `04-creative/design-system.md`).
- **Personaggio +33%** in tutti i livelli (L1 92 → 122 u, L4 e L7 104 → 138 u, L12 132 → 176 u, navetta L5/L10 ×1,3 → ×1,73, testa del bruco ×1,5 → ×2,0, vittoria 128 → 170 px), con ombra morbida e bordo bianco sul corpo (la testa resta senza bordo, decisione del 27/11). Collisioni: larghezza adattata (30 → 36 u), altezza invariata per non cambiare salti e interruttori.
- **Correzioni**: L10, i colpi allineati ai punti deboli laterali venivano assorbiti dal corpo della Cometa (in v0.7 le fasi 1 e 3 erano quasi impossibili giocando davvero); L5 salvava il fuoco automatico ancora sulla chiave v06.
- **Chiave di salvataggio** `mondo-di-nome-proto-v08` (importa v0.7 → v0.6 → v0.5 → v0.4 → v0.2 e scrive subito la v08; fuoco automatico su `mondo-di-nome-proto-v08-autofire`).

### v0.7 — 09/12/2026
- **Mondo 4 «Domani» e Finale «La Festa»** dal GDD v0.1 (§1.2 mappa, §1.3 flusso, §2.4 L10 e L11, §2.5 L12, §3.2 parametri, §4.3 voucher, §8 esempio):
  - **L10 «Il Carico delle Stelle»** (`js/level10.js`): campo di asteroidi che si dividono (grande → 2 medi → 2 piccoli), 5 capsule da agganciare con il raggio traente automatico (1 s sotto la capsula; trainando la navetta è più lenta e più larga), boss «Cometa Brontolona» in 3 fasi con 3 punti deboli che si accendono a turno; vittoria con la cometa battuta e almeno 3 capsule su 5 (1/3/4 per modalità), 5/5 = 3ª stella; checkpoint prima del boss e all'inizio del boss; cartolina 4.
  - **L11 «La Porta di [Nome]»**: 3 domande con il motore quiz (15 s per domanda in Sfida); la prima è il vero/falso dell'esempio GDD §8.
  - **L12 «La Corsa verso la Festa»** (`js/level12.js`): corsa automatica a tre corsie attraverso i 4 mondi, ognuno con il suo ostacolo tipico (Nuvolette di L1, castelli/striscioni del Mondo 2, spine morbide di L7, asteroidi di L10), candeline dell'età (tutte = 3ª stella; oltre i 60 anni «candeline da dieci»), checkpoint all'ingresso di ogni mondo, 2 porte delle risposte nell'ultimo tratto (la porta sbagliata non toglie vite, solo una stella).
  - **Festa e scrigno** (`js/main.js`, `index.html`, `css/style.css`): scena della Festa con dedica, anno tondo, scrigno da tenere premuto 1 s con voucher (codice e «Copia»), attestato e album; «🎁 Il tuo regalo» sulla mappa dopo il finale.
- Mappa a 4 mondi, **stelle su 36**. Dopo L9: «Si apre il Mondo 4 «Domani»».
- **Chiave di salvataggio** `mondo-di-nome-proto-v07` (importa v0.6 → v0.5 → v0.4 → v0.2 in sola lettura e scrive subito la v07, come per QA-PROTO-036; fuoco automatico sulla chiave v07).
- Default non definiti dal GDD o legati a decisioni aperte: tutti **in attesa di Jurgen**, elencati in `CORREZIONI.md` e nel pacchetto decisioni («Sezione aggiunta v0.7», W1–W20).
- Non toccati: «Prosegui comunque», QA-PROTO-008/010, i default V1–V12, i 36 default, la CSP e `lib/mediapipe/vision_bundle.mjs` (identici alla v0.6), lo stile «Album di Carta» e il design system (solo nuove regole CSS con la palette esistente).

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

## Limiti noti (v0.11)
- **v0.11 (QA-PROTO-039)**: i cartelli del tutorial di L4 sono più in alto e il palo è più lungo, soprattutto su desktop (alzata ≈ 175 px CSS), dove il personaggio è grande rispetto al cartello. In orizzontale sul telefono (640×360, 740×360) il cartello alzato resta a circa 13 px sotto l'HUD. Anche il secondo cartello «Scivola!» è alzato (stesso disegno). Se il personaggio salta, la testa può salire fino al cartello per un istante. Verifica solo in emulazione (Chrome headless), non su telefoni reali; nessun nuovo giro QA.
## Limiti noti (v0.10)
- **v0.10**: a 360×640 la distanza tra ▶ e ▼ è di 1,2 px e a 360×640 e 640×360 quella tra ▼ e Salto di 4,8 px: non si sovrappongono e il centro di ogni tasto colpisce il proprio, ma sono sotto gli 8 px suggeriti dal QA. Sono le stesse misure della v0.9 (non è un peggioramento), lasciate com'erano perché la decisione riguardava solo i 320 px senza cambiare l'aspetto degli altri formati. Prova solo in emulazione, non su telefoni reali.
- **v0.9**: il rilievo è provato solo in Chrome headless (rendering software) con la foto sintetica; nessuna prova su telefoni veri né con volti reali. Il tempo di disegno JS è misurato (CPU ×4), il costo GPU reale no: la modalità leggera automatica è la rete di sicurezza. Alcuni punti della specifica sono semplificati o non applicati (elenco in `CORREZIONI.md`, v0.9).
- **v0.8**: le durate sono misurate con un bot (L4, L5, L10, L12: tempo minimo reale × margine) o stimate dalla geometria (L1, L2, L7, L8, quiz), **non con persone**: la prova della checklist v0.8 serve a confermarle. Le soglie delle stelle restano in percentuale (80% di conchiglie, meteorine, candeline), quindi con meno oggetti un errore pesa di più. Lo spessore 3D è un effetto disegnato (non WebGL); su telefoni lenti l'ombra sfocata può costare qualche fotogramma.
- **v0.7 (Mondo 4 e Finale)**: durate non misurate (stima L10 ≈ 2–2,5 min, L12 ≈ 3 min in Avventura). Un solo percorso per L12 e un solo campo per L10. Dedica, firma, voucher, domande di L11 e delle porte di L12 sono i **dati fittizi dell'esempio GDD §8** (il modulo non ha ancora questi campi; nessun server). Le capsule mostrano l'icona regalo [S] al posto delle foto (non ci sono foto aggiuntive). Album e attestato non sono scaricabili (D14). L12 usa la figura di lato degli altri livelli vista «da dietro il sentiero». Tutti i default sono elencati come **in attesa di Jurgen** nel pacchetto decisioni («Sezione aggiunta v0.7»).
- **v0.6**: a 320 px di larghezza la barra del faro è di 128 px (non 160) perché tra le vite e la pausa restano 151 px. Le icone e la barra sono solo in L4 e L5; gli altri livelli hanno l'HUD in testo come nella v0.5. Il +25% dei testi per Piccoli/Senior (CD 25) non è applicato.
- **Mondo 2 (v0.4)**: durate stimate dai parametri (L4 ≈ 2 min, L5 ≈ 2,5–3 min, L6 ≈ 1,5–2 min in Avventura), non misurate con giocatori. L5 su telefono in orizzontale ha un campo stretto (il default proposto è il verticale per L5). L6 usa dati fittizi fissi e un segnaposto al posto della foto. Grafica di L4–L5 corretta nella v0.5 secondo la validazione del Creative Director (6 modifiche non applicate, vedi Changelog).
- **Mondo 3 (v0.5)**: durate non misurate (stima L7 ≈ 1,5–2,5 min, sotto i 3–4 min del GDD; L8 ≈ 1,5–2 min). Un solo layout per la torre e per il labirinto. Grafica e scenario della mappa segnaposto; quadri della torre segnaposto etichettati. L9 usa dati fittizi fissi (le schede «frase tipica» e «passione» non sono nel modulo). Manca l'animazione che completa i nomi lunghi in L8. Comandi di L7 come L1 nel prototipo (◀ ▶ + Salto), non la camminata automatica del GDD §4.
- **Dipendenza dalla v0.3**: se `il-mondo-di-nome-v03/` venisse cancellata, il ritaglio (wasm e modello) e i font della v0.5, della v0.6 e della v0.7 smetterebbero di funzionare.
- **CSP in meta**: la policy è dichiarata nella pagina (GitHub Pages non permette intestazioni HTTP proprie). Copre tutto ciò che la pagina carica; in produzione (Hetzner) va messa anche come intestazione del server.
- **Durate da tarare**: il Mondo 1 dura 97–107 s contro i 6–8 minuti del GDD (questione nel pacchetto decisioni); L1 si attraversa in meno di 1 minuto correndo, contro i 2–3 minuti del GDD; L2 dura ~1–2 minuti. Valori di velocità e densità sono indicativi.
- **Ritaglio**: provato con una sola foto sintetica frontale (volto trovato con confidenza 0,91) e con un'immagine senza volto. Non provato su foto reali, di profilo, scure, con occhiali scuri, con più persone, su HEIC (non supportato: il browser non lo apre; serve conversione lato server o un decoder). Il modello «short range» funziona meglio quando il volto è grande: per foto con volti piccoli il codice riprova su 5 riquadri sovrapposti, ma non è garantito. L'ovale è calcolato con proporzioni fisse: capelli molto voluminosi possono uscire dal bordo. Nessun controllo sui contenuti inappropriati. Dalla v0.2 ci sono soglie provvisorie di dimensione, confidenza, luce e inclinazione (vedi `js/face.js`, oggetto `QUALITY`), tarate solo su immagini sintetiche.
- **Peso**: il file WebAssembly di MediaPipe è di ~14,7 MB (caricato solo alla prima foto). Per la produzione va valutato un caricamento differito o un modello più leggero.
- **Non inclusi**: accesso con utente e password, server Hetzner, schermata di apertura, prova comandi, comandi semplificati Senior (§3.4), modalità Piccoli/Senior (testo +25%, alto contrasto, lettura vocale), corpi bambino/bambina, foto aggiuntive (cartoline, quadri e foto delle capsule sono segnaposti disegnati), campi del modulo per dedica e voucher, PDF del voucher, album e attestato scaricabili, audio, schermata di rotazione animata (c'è solo un avviso testuale in verticale su touch), salvataggio sul server.
- **Testi** provvisori; il testo del consenso va validato da un legale.
- **Prove su dispositivi reali**: non fatte. Verifiche solo con Chrome headless (desktop ed emulazione di telefono/tablet con touch). Safari iOS, Firefox e Android reali sono da provare.
- **Accessibilità**: contrasti dalla palette approvata, aree touch ≥48 px, nessun lampeggio oltre 3 Hz; non è stato fatto un audit completo (lettori di schermo, navigazione da tastiera della mappa ecc.).
