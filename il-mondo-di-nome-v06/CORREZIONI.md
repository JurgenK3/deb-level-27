# Correzioni proto-v0.2 rispetto al registro anomalie QA

**Base:** `05-qa/report/report-proto-v0.1.md` e `05-qa/anomalie/registro-anomalie-v0.2.md` (30 anomalie: 3 P0, 5 P1, 13 P2, 9 P3).
**Data:** 27/11/2026 (Europe/Rome) · **Autore:** Head of Product (sviluppo prototipo)
**Regola:** questo file **non cambia gli stati del registro anomalie**. «Corretta» qui significa «corretta dallo sviluppo e verificata dal test automatico»: chiude o riapre l'anomalia solo il QA al ritest.
**Test automatico:** `test/e2e.mjs`, esito in `test/ultimo-esito-e2e.log` (**83/83**, nessun errore JS, nessuna richiesta esterna). I controlli delle correzioni hanno il prefisso «v0.2 QA-PROTO-NNN».
**Limiti della verifica:** solo Chrome headless con viewport emulati e immagini sintetiche, come nel ciclo QA. Nessuna prova su dispositivi reali né su foto di persone reali.

**Riepilogo:** 28 corrette · 2 aperte (008, 010). 019 chiusa con la decisione A di Jurgen. Tutte le P0 e le P1 sono corrette.

| ID | Gravità | Stato | Cosa è cambiato | Come verificarla |
|---|---|---|---|---|
| QA-PROTO-001 | P0 | Corretta | Titolo della mappa senza ellissi: «Il Mondo di» e il nome vanno a capo e il nome resta intero. Sotto i 480 px il contatore stelle va su una seconda riga e la mappa parte sotto l'intestazione (`fitMapToHud`). | e2e «QA-PROTO-001» (320×568, «Mariangela-Luisa»). Screenshot `screenshots/v02-320px-mappa-nome-intero.png`. A mano: 320×568 e 360×640 con un nome di 16 caratteri. |
| QA-PROTO-002 | P0 | Corretta | Casella del consenso non spuntata. «Scegli una foto» resta disattivato finché mancano un'età valida e la dichiarazione. `onPhoto` rifiuta comunque qualsiasi elaborazione senza dichiarazioni. Togliendo una dichiarazione, foto e ritaglio vengono scartati. Il riconoscimento del volto si precarica solo dopo la dichiarazione e senza la foto. | e2e «QA-PROTO-002» (casella non spuntata, input disattivato, tentativo forzato senza elaborazione). Screenshot `v02-consenso-non-spuntato.png`. |
| QA-PROTO-003 | P0 | Corretta | Con età < 18 compare una dichiarazione obbligatoria separata sulla responsabilità genitoriale, oppure sull'autorizzazione di chi la esercita. Senza di essa non si carica la foto e non si conferma. Data e tipo delle dichiarazioni vengono salvati. Testo provvisorio scritto da noi, da validare con un legale. | e2e «QA-PROTO-003» (età 12). Screenshot `v02-minorenne-dichiarazione.png`. |
| QA-PROTO-004 | P1 | Corretta | Confidenza minima 0,7. Volti sotto 100 px (pixel della foto originale) rifiutati. Il pittogramma 48×32 non viene più accettato («Non trovo un volto abbastanza chiaro…»). | e2e «QA-PROTO-004» con `test-assets/qa-IMG-BASSA-RES.png`. |
| QA-PROTO-005 | P1 | Corretta | La luminosità del viso viene misurata: sotto il 16% la foto è rifiutata, sotto il 30% o se sovraesposta o con poco contrasto arriva un avviso. Volto < 100 px rifiutato, < 200 px (soglia GDD) con avviso «sgranata». Nessuna correzione automatica dell'esposizione, che cambierebbe l'aspetto della testa. | e2e «QA-PROTO-005» (D02 rifiutata «troppo piccolo», D03 rifiutata «troppo scura»). Screenshot `v02-foto-scura-rifiutata.png`. |
| QA-PROTO-006 | P1 | Corretta | Il campo nome non ha più `maxlength`. Il contatore mostra «N/16 caratteri (spazi esclusi)», come da GDD §5. Oltre 16 compare un errore esplicito e il nome non viene mai accorciato. Il nome di 15 lettere più trattino viene salvato intero. | e2e «QA-PROTO-006» (17 e 67 caratteri rifiutati, «Chloé Àéïõß-Münch» salvato intero). Screenshot `v02-nome-troppo-lungo.png`. |
| QA-PROTO-007 | P1 | Corretta | Dopo un errore la promessa del rilevatore si azzera, quindi si può riprovare. Messaggio «Connessione assente o instabile… premi «Riprova». I dati che hai inserito restano» con pulsante Riprova, che riusa la foto già scelta senza ricaricare. «undefined» non compare più. | e2e «QA-PROTO-007» (rete spenta, poi riaccesa e Riprova). Screenshot `v02-errore-rete-riprova.png`. |
| QA-PROTO-008 | P2 | **Aperta** | Non toccata, come da istruzioni: allungare le durate richiede nuovo contenuto di livello (percorso, sezioni, obiettivi), quindi un intervento di design del Game Designer, un playtest cronometrato e l'approvazione di Jurgen. | — |
| QA-PROTO-009 | P2 | Corretta | Altezze ≤ 420 px: quiz su griglia 2×2 senza porta e senza riga di aiuto tastiera, vittoria su due colonne, menu di pausa su due colonne, modale sempre scorrevole. «Avanti» viene portato in vista dopo la risposta. Solo layout: palette, font e forme restano quelle di «Album di Carta». | e2e «QA-PROTO-009» (740×360: 4 risposte visibili, Avanti, pausa, vittoria). Screenshot `v02-740x360-L3.png`, `v02-740x360-pausa.png`, `v02-740x360-vittoria.png`. |
| QA-PROTO-010 | P2 | **Aperta** | Le etichette della mappa si sovrappongono ancora su telefono in verticale (si vede in `v02-320px-mappa-nome-intero.png`). La soluzione suggerita è una mappa verticale dedicata o un nuovo posizionamento delle etichette: è un intervento di design della mappa per il Creative Director, non una correzione tecnica rapida. | — |
| QA-PROTO-011 | P2 | Corretta | Se il gioco è già configurato, la ricarica riapre la mappa (anche da `#livello-N`) e non mostra più la configurazione con le risposte. La configurazione si apre solo con ⚙ (`#configura`). | e2e «QA-PROTO-011». |
| QA-PROTO-012 | P2 | Corretta | Correzione di equità: dopo i 20 s un nemico compare solo se il personaggio non è entro 260 u da lui, altrimenti aspetta. Restano invariati numero, posizione e comportamento dei nemici e la regola dei 20 s. | e2e «QA-PROTO-012» (personaggio fermo sul primo nemico fino a t > 21,5 s: nessuna vita persa). |
| QA-PROTO-013 | P2 | Corretta | Se si ruota lo schermo durante L2, il gioco va in pausa e propone «Ricomincia il livello» (campo ricalcolato) o «Continua così». L'avviso «Ruota il telefono» si aggiorna a ogni rotazione e, se chiuso con OK, non ricompare. | e2e «QA-PROTO-013» (740×360 → 360×740: proposta, poi celle ≥ 24 px). |
| QA-PROTO-014 | P2 | Corretta | Il riconoscimento del volto si precarica appena le dichiarazioni sono complete e mostra una barra con la percentuale («Preparo il riconoscimento del volto: N% (circa 15 MB, solo la prima volta)»). Il peso del motore resta 14,7 MB: un motore più leggero è una scelta tecnica da valutare a parte. | e2e «QA-PROTO-014». A mano: rete lenta simulata, la percentuale avanza. |
| QA-PROTO-015 | P2 | Corretta | Alla conferma, due risposte uguali nella stessa domanda (confronto senza maiuscole e spazi) danno l'errore «Domanda N: due risposte sono uguali…». | e2e «QA-PROTO-015». |
| QA-PROTO-016 | P2 | Corretta | Età accettata solo come numero intero da 6 a 110, con messaggio. Nessun valore viene sostituito in silenzio. La modalità si preseleziona solo da un'età valida. | e2e «QA-PROTO-016» (-3, 5, 111, 34.5, vuoto). |
| QA-PROTO-017 | P2 | Corretta | Foto capovolta rifiutata («scegli una foto in cui il viso è dritto»): oltre al controllo occhi/bocca, la zona del volto viene rianalizzata ruotata di 180°. Oltre ±50° la foto è rifiutata, tra 15° e 50° c'è un avviso. Il raddrizzamento automatico resta a ±15°. Profilo non provabile senza foto reali. | e2e «QA-PROTO-017» (D07 rifiutata, D04 avviso). |
| QA-PROTO-018 | P2 | Corretta | Se meno del 90% dell'ovale cade dentro la foto compare l'avviso «il viso è vicino al bordo… prova «Rifai ritaglio» o una foto con più spazio». L'ovale non è stato ridotto in automatico, per non cambiare l'inquadratura approvata. Con la soglia 0,7, D06 (volto tagliato, confidenza 0,67) ora viene rifiutata. | e2e «QA-PROTO-018» (D17 avviso). |
| QA-PROTO-019 | P2 | **Chiusa (decisione A di Jurgen, 27/11: resta automatico, volto più grande)** | Mostrare i volti trovati e chiedere quale usare aggiunge un passaggio di scelta al flusso, mentre la decisione approvata è «ritaglio completamente automatico con Rifai ritaglio facoltativo». Serve una decisione di Jurgen (vedi in fondo). Resta il comportamento v0.1: il volto più grande, «(1 di 2)» e Rifai ritaglio. | — |
| QA-PROTO-020 | P1 | Corretta | Ogni accesso a `localStorage` passa da un archivio protetto con copia in memoria, preferenza della croce compresa. Con archivio bloccato compare l'avviso «i progressi andranno persi quando chiudi la pagina» e L2 parte. | e2e «QA-PROTO-020» (SecurityError simulato). Screenshot `v02-archivio-bloccato-L2.png`. |
| QA-PROTO-021 | P2 | Corretta (testo da validare) | Informativa breve accanto al caricamento: finalità (ritaglio e uso nel gioco), elaborazione solo nel browser, nessun invio a server o fornitori esterni, nessun addestramento di IA, nessuna conservazione della foto originale, cancellazione. Il testo è nostro e provvisorio, come da policy approvata. La validazione legale resta da fare e serve prima di qualsiasi versione per clienti. | e2e «QA-PROTO-021». |
| QA-PROTO-022 | P3 | Corretta | Le girandole stanno ad almeno 120 u dal bordo di una buca davanti. In Avventura passano da 2000, 3980, 6000, 8000 a 2000, 3890, 6000, 8000. Con la geometria reale del livello, 8000 è a 560 u dalla buca successiva: il QA lo ricontrolli, perché nel log QA la buca risultava a 8020. | e2e «QA-PROTO-022». |
| QA-PROTO-023 | P3 | Corretta | Il timer di «La porta si apre…» viene annullato all'uscita, e la vittoria viene ignorata se il livello è già chiuso (stessa protezione per L1 e L2). | e2e «QA-PROTO-023». |
| QA-PROTO-024 | P3 | Corretta | Il nome viene normalizzato in NFC prima della validazione, e i segni diacritici combinanti sono ammessi. | e2e «QA-PROTO-024». |
| QA-PROTO-025 | P3 | Corretta | Cambiando il nome con progressi già fatti, compare la scelta «Tieni i progressi / Riparti da zero / Annulla». | e2e «QA-PROTO-025». |
| QA-PROTO-026 | P3 | Corretta | Con la croce attiva, il campo di L2 si sposta sopra i tasti (verticale) o alla loro destra (orizzontale). Le dimensioni dei tasti non cambiano. | e2e «QA-PROTO-026» (320×568). Screenshot `v02-320px-L2-croce.png`. A mano: 740×360 con la croce attiva. |
| QA-PROTO-027 | P3 | Corretta | `user-scalable=no` tolto dal meta viewport. Canvas e livelli restano `touch-action: none`. | e2e «QA-PROTO-027». A mano su telefono: zoom con le dita nella configurazione. |
| QA-PROTO-028 | P3 | Corretta | Ogni livello aggiunge una voce di cronologia `#livello-N`. Indietro apre la pausa, e un secondo Indietro con la pausa aperta torna alla mappa. | e2e «QA-PROTO-028». A mano: tasto Indietro di Android. |
| QA-PROTO-029 | P3 | Corretta | Gli errori gestiti (formato, file illeggibile, rete) vanno in `console.info`. Il messaggio «INFO: Created TensorFlow Lite XNNPACK delegate» viene declassato a info. Restano gli avvisi (warning) interni di MediaPipe/WebGL, che non sono errori. | e2e: «Errori JS: nessuno» (il filtro del test non è più necessario). |
| QA-PROTO-030 | P3 | Corretta | L'errore di quota viene intercettato e mostra l'avviso «lo spazio del browser per questo sito è pieno…». La testa viene salvata in WebP (circa 37 KB contro circa 240 KB), con PNG come riserva sui browser senza WebP. | e2e «QA-PROTO-030» (quota simulata; archivio 37 KB). |

## Decisioni che servono a Jurgen (nessuna applicata come definitiva)
1. **Soglie di qualità del volto**: rifiuto sotto i 100 px, avviso sotto i 200 px (il valore del GDD è ancora [DA APPROVARE]), confidenza 0,7, foto rifiutata sotto il 16% di luminosità. Sono provvisorie e tarate solo su immagini sintetiche; vanno confermate dopo una prova con foto reali autorizzate.
2. **QA-PROTO-019, foto con più persone**: (A) resta automatico (volto più grande, «1 di 2», Rifai ritaglio); (B) miniature facoltative «usa questo volto» senza passaggio obbligatorio; (C) scelta obbligatoria del volto. B e C modificano la decisione «ritaglio completamente automatico».
3. **Testi di consenso, informativa e dichiarazione genitoriale**: scritti da noi come da policy approvata, ma vanno validati da un legale prima di qualsiasi uso con clienti. Nel prototipo la soglia per i minori è 18 anni.


## v0.3 (27/11/2026), modifiche decise da Jurgen
1. Ritaglio della testa senza bordo bianco, contorno inchiostro, ombra o cornice: resta solo la testa scontornata (`js/face.js`).
2. L2 Snake senza pareti mortali: il bruco esce da un lato e rientra dal lato opposto; la siepe è sostituita da una cornice tratteggiata leggera solo decorativa. L'urto con la coda resta l'unico modo di perdere una vita (`js/level2.js`).
Test e2e: 89/89 superati (nuovi controlli: pixel del ritaglio fino al margine, angoli trasparenti, attraversamento dei 4 lati senza perdita di vite).

## v0.4 (01/12/2026): correzioni P3 dalla verifica mirata della v0.3
Fonte: `05-qa/report/verifica-mirata-v0.3.md`, registro `05-qa/anomalie/registro-anomalie-v0.4.md`. Applicate insieme al Mondo 2, senza un giro di QA dedicato (regola del CEO del 01/12).

| ID | Gravità | Stato | Cosa è cambiato | Verifica |
|---|---|---|---|---|
| QA-PROTO-031 | P3 | Corretta (da verificare dal QA) | Tolta l'ombra rigida `filter: drop-shadow(...)` dal segnaposto con la testa sulla mappa (`css/style.css`, `.pin`). La testa non ha più bordo, contorno, cornice né ombra in nessuna schermata. | e2e «v0.4 QA-PROTO-031»: `filter`, `box-shadow`, `border` e `outline` del segnaposto tutti assenti. |
| QA-PROTO-032 | P3 | Corretta (da verificare dal QA) | README riscritto per la v0.4: la riga su `js/face.js` dice «ritaglio automatico ovale, senza bordo né contorno»; intestazione, avvio, comandi, stelle, test e limiti aggiornati (il README era rimasto alla v0.2). | e2e «v0.4 QA-PROTO-032»: nel README non compare «bordo sticker». |

Novità di contenuto della v0.4 (non sono correzioni): Mondo 2 con L4, L5 e L6, mappa a pagine collegate. Vedi README, «Changelog». I default nuovi sono nel pacchetto `02-registri/pacchetto-decisioni-2026-12.md` (sezione «Default nati dalla v0.4»).
Test e2e: 144/144 superati.

## v0.5 (03/12/2026): correzioni dal giro QA della v0.4
Fonte: `05-qa/report/report-proto-v0.4.md`, registro `05-qa/anomalie/registro-anomalie-v0.5.md`. Piano v0.5 approvato da Jurgen (tramite CEO, 03/12 11:01). Lo stato nel registro lo cambia solo il QA.

| ID | Gravità | Stato | Cosa è cambiato | Verifica |
|---|---|---|---|---|
| QA-PROTO-033 | P1 | Corretta (da verificare dal QA) | Doppio blocco della telemetria di MediaPipe. **(1) Content-Security-Policy** in `index.html` (meta): `default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self' blob: data:; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; font-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'none'`: il browser rifiuta qualsiasi richiesta verso un host diverso da quello della pagina, qualunque sia il codice che la tenta. **(2) Libreria senza registratore d'uso**: `lib/mediapipe/vision_bundle.mjs` è una copia della 1.2.3 della v0.3 (156 KB) con due sole modifiche commentate: tolto il timer di 60 s e reso nullo l'invio verso `odml.pa.googleapis.com/v1/log` (la libreria non ha un'opzione pubblica per spegnerlo). Wasm (14 MB) e modello restano quelli di `../il-mondo-di-nome-v03/`, stesso sito. La frase «nessun dato viene inviato» ora è vera. | e2e «v0.5 QA-PROTO-033» (7 controlli, in parallelo al resto): (A) pagina pubblicata, ritaglio eseguito, pagina aperta 95 s dopo il caricamento del rilevatore, tutte le richieste intercettate (route di Playwright + CDP Network) vanno all'host della pagina, nessuna violazione CSP; un `fetch` esplicito verso Google viene rifiutato dalla CSP; (B) con la libreria **originale** (telemetria attiva) iniettata al posto della copia, il POST verso Google parte ma viene bloccato dalla CSP e non arriva in rete. |
| QA-PROTO-034 | P2 | Corretta (da verificare dal QA) | In verticale (area della mappa più alta che larga) i collegamenti tra mondi **non** sono più disegnati dentro la mappa: «◀ Mondo N» e «Mondo N ▶» diventano i pulsanti della didascalia in basso (≥ 48 px, con il nome del mondo; la didascalia si accorcia). Le etichette delle tappe passano su uno strato sotto tutte le tappe (`.lbl-free`, 13 px) e non intercettano i tocchi, quindi non coprono più il numero di un'altra tappa (prima «Pattuglia Cometa» copriva il «4»). In orizzontale e su desktop nulla cambia. | e2e «v0.5 QA-PROTO-034» a 360×640 e 320×568, touch: nessun collegamento dentro la mappa, centro di ogni tappa giocabile libero (`elementFromPoint`), tocco reale al centro della tappa 4 → parte L4, «◀ Mondo 1» riporta al Mondo 1. Screenshot `50-v05-verticale-*`. La sovrapposizione tra etichette vicine (QA-PROTO-010) resta: serve la mappa verticale del Creative Director. |
| QA-PROTO-035 | P3 | Corretta (da verificare dal QA) | README riscritto per la v0.5: intestazione e ambito, avvio con le cartelle `il-mondo-di-nome-v03` + `-v05` affiancate, file condivisi (wasm, modello, font da `../il-mondo-di-nome-v03/`; libreria JS locale senza telemetria), sezione Privacy con l'esito reale sulle richieste esterne e la CSP, chiave `mondo-di-nome-proto-v05`, «Limiti noti (v0.5)» senza «Mondi 2–4», Changelog v0.5. | e2e «v0.5 QA-PROTO-035»: nessuna delle frasi superate (r. 98, 100, 164 della v0.4) e presenza delle informazioni v0.5. |

## v0.5 (03/12/2026): grafica L4–L5 dalla validazione del Creative Director
Fonte: `04-creative/validazione-grafica-L4-L5.md` (25 modifiche: 6 P1, 7 P2, 12 P3). Nessuna meccanica, hit-box o velocità cambiata. Tinte nuove registrate in `04-creative/design-system.md`.

| Mod. | Priorità | Stato | Cosa è stato fatto |
|---|---|---|---|
| 1 | P1 | Applicata | L5: stelle con un solo generatore, 70 stelle a 5 punte (r 4–9) su tutto il canvas, 20% senape, nessuno scintillio |
| 2 | P1 | Applicata | L5: cielo a 3 fasce piatte `#203E56/#2A5475/#356A94` con bordo strappato, a tutto schermo; meteorine `#E9D3A8` e `#F2B8A0` con crepe; coriandoli `#E9D3A8` |
| 3 | P1 | Applicata | L4: nuova posa `slide` (`character.js`): corpo −78°, testa −10°; disegnata a 0,18 u/px; niente più rotazione −72° della foto |
| 4 | P1 | Applicata | L4: filo d'inchiostro (`drawPoly` opzione `ink`) su castello, striscione, cartolina, faro; conchiglie con filo ink + sticker; striscione terracotta; pali ink 6 px; ▼ triangolo ink con bordo bianco |
| 5 | P1 | Applicata | L4: cartelli in pixel CSS (24/16 px); L5: banner in spazio schermo (24 px, pannello 48 px), tolto il testo dalla stazione, etichette dei potenziamenti a pillola 16 px |
| 6 | P1 | Applicata | L4/L5: HUD compatto sotto 481 px («Faro N%», «◆ N», «Ondata n/3»), strisce senza troncamento |
| 7 | P2 | Applicata | Margini di 24 px per HUD, pausa e «Fuoco automatico» nella schermata livello; riserva superiore di L5 72 px |
| 8 | P2 | Applicata | `paperTextureStrong` / `texturePatternStrong` (L1–L3 invariati); moltiplicazione L4 0,9, L5 0,8. Deviazione standard non misurata con lo script del CD |
| 9 | P2 | Applicata in parte | Barche di carta, cabine e gabbiani con parallasse sopra `GY − 100`. **Non applicata** l'irregolarità delle onde |
| 10 | P2 | Applicata | Proiettili r 10 `#FFF3B0` con filo ink; «doppio» = due stelle; «scudo» = bolla `#BFE3CF` con rombo ink |
| 11 | P2 | Applicata | Navetta ×1,3 (solo grafica); `debug().headPx` aggiornato |
| 12 | P2 | Applicata | Fondo `#203E56` sotto le assi: la buca è un vuoto scuro |
| 13 | P2 | Applicata | Bandierina del castello sostituita da una stellina di carta su stecco |
| 14 | P3 | Applicata | `SPR_H` 92 → 104 |
| 15 | P3 | Applicata | Cielo di L4 a due fasce piatte (`#F3E9D7` / `#F6D7A7`) con bordo strappato |
| 16 | P3 | Applicata | Lanterna del faro carta con finestra senape 16×18 |
| 17 | P3 | Non applicata | Cartolina più grande con francobollo (rimandata) |
| 18 | P3 | Applicata | Assi alternate ogni 60 u (`#C9935F` / `#BF8750`) |
| 19 | P3 | Applicata | Lampeggio dell'invulnerabilità a 2 Hz in L4 e L5 |
| 20 | P3 | Non applicata | Icone SVG dell'HUD (restano i glifi ♥ e ◆) |
| 21 | P3 | Non applicata | Barra di avanzamento del faro (resta «Faro N%») |
| 22 | P3 | Applicata | Su touch: «Fuoco automatico: sempre attivo», solo etichetta |
| 23 | P3 | Non applicata | Suggerimento di rotazione per L5 in orizzontale |
| 24 | P3 | Applicata | Contatore delle meteorine solo dopo la prima formazione |
| 25 | P3 | Non applicata | +25% dei testi per Piccoli/Senior: attende la conferma del Game Designer (come indicato dal CD) |

Verifica: e2e «v0.5 grafica L4/L5» (HUD compatto e non troncato, margini ≥ 24 px, testa ≥ 28 px a 360×640 e 320×568) + render manuali (screenshot `51-v05-grafica-*`). La riapprovazione spetta al Creative Director.

## v0.5 (03/12/2026): Mondo 3 «Oggi» (L7–L9)
Non è una correzione QA ma un'aggiunta di contenuto, registrata qui per completezza. Fonte: `03-design/gdd-v0.1.md` §2.3 e §8. Motori e grafica riusati (L1 → L7, L2 → L8, motore quiz → L9); meccaniche approvate di L1–L6 invariate. I punti non definiti dal GDD sono **default provvisori** in `02-registri/pacchetto-decisioni-2026-12.md`, «Sezione aggiunta v0.5» (V1–V12).

| Elemento | Cosa è stato fatto | Default da approvare |
|---|---|---|
| L7 «La Torre degli Interruttori» (`js/level7.js`, nuovo) | Torre verticale di 12 piani + terrazza, pianerottoli-checkpoint ogni 3 piani, piattaforme A/B scambiate dagli interruttori (anche a mezz'aria), spine morbide e vento a raffiche, candeline, cartolina 3, quadri segnaposto. Interruttori raggiungibili solo dal piano di sotto e uno anche per il 1° piano: nessun vicolo cieco | V6, V7, V8, V9 |
| L8 «Il Bruco delle Lettere» (`js/level8.js`, nuovo) | Labirinto 15×13 a 4 stanze, lettere del nome in ordine con barra in alto, cancello «6», due tane collegate, dolcetti per crescere, nomi brevi/lunghi | V1 (muri che fermano senza togliere vite), V2, V3, V4, V5 |
| L9 «La Porta delle Passioni» (`js/main.js`, motore `js/level3.js`) | 3 domande in ordine fisso (frase tipica, passione, completa la frase) con i dati d'esempio di Giulia | V10, V11 |
| Mappa (`js/main.js`, `index.html`) | 3 pagine; «Mondo 3» si apre dopo L6; «Mondo 4» bloccato e dichiarato non incluso; cartolina 3; stelle su 27; nomi brevi delle tappe in verticale | V12 |

Correzione emersa durante le prove: nella prima stesura di L7 l'interruttore del 2° piano si toccava saltando dal piano terra, e chi lo faceva restava senza modo di tornare indietro. Gli interruttori sono stati alzati (140 u sopra il piano di sotto) ed è stato aggiunto quello del 1° piano. Sempre in L7, perdere una vita rimetteva le vite al massimo: corretto prima del rilascio. Verifica: e2e «v0.5 Mondo 3», «L7 …», «L8 …», «L9 …» e QA-PROTO-034 sui 3 mondi.

## v0.6 (09/12/2026): anomalie e modifiche grafiche applicate
Base: `proto-v0.5` (non modificata), `05-qa/anomalie/registro-anomalie-v0.6.md` e `04-creative/validazione-grafica-L4-L5.md`. Come sopra, «Corretta» significa corretta dallo sviluppo e verificata dal test automatico: chiude l'anomalia solo il QA nel suo giro unico (checklist `05-qa/checklist-v0.6.md`).

| ID | Gravità | Stato | Cosa è cambiato | Come verificarla |
|---|---|---|---|---|
| QA-PROTO-036 | P2 | Corretta (da verificare dal QA) | Dopo `load()`, se la chiave v06 non esiste e ne esiste una precedente (v05, v04, v02), si chiama `save()`: l'import è scritto subito sulla chiave v06. Primo avvio pulito: nessuna scrittura. Le vecchie chiavi non vengono mai riscritte. | e2e «v0.6 QA-PROTO-036» (da v0.5 e da v0.4) |
| QA-PROTO-037 | P3 | Corretta (da verificare dal QA) | `starsWord()`: «1 stella» / «N stelle» in `aria-label` dei nodi, etichette dei livelli e carta di vittoria. | e2e «v0.6 QA-PROTO-037» |
| CD 17 | P3 | Applicata | Cartolina L4 64×76 u, francobollo `#C8553D` 14×16 con bordo dentato bianco, nastro `rgba(224,165,38,.7)` 24×12 a 6°. Hit-box invariato. | e2e «mod. 17» (codice) + screenshot `70-v06-L4-cartolina.png` |
| CD 20 | P3 | Applicata | Icone SVG 18 px: cuore `#C8553D` e rombo `#BFE3CF`, contorno `#2B2320` 2 px, solo in L4 e L5 (HUD con parametro `rich`). | e2e «mod. 20» + `71-`, `72-` |
| CD 21 | P3 | Applicata | Barra del faro 160×14 px (128 px sotto i 341 px di larghezza), `role="progressbar"`, etichetta «Faro N%». | e2e «mod. 21» + e2e HUD compatto 320/360 |
| CD 23 | P3 | Applicata | `updateRotateHint`: L5 con telefono in orizzontale mostra «Ruota il telefono in verticale per giocare meglio» (secondo testo in `index.html`, `#rotate-text`). | e2e «mod. 23» |
| CD 25 | P3 | **Non applicata** | Attende la conferma del Game Designer su quali modalità ricevono il +25% (nessuna risposta nei documenti). | — |

Altre anomalie aperte nel registro (008, 010, 012–019, 021–024, 026, 027, 029, 030): per 008 e 010 serve una decisione (Q1, Q2); le altre sono già corrette nel codice (vedi tabella sopra e `CORREZIONI.md` v0.2) e restano «Aperta» finché il QA non le verifica. La meccanica «Prosegui comunque» non è stata toccata.
