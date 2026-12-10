# Correzioni proto-v0.2 rispetto al registro anomalie QA

**Base:** `05-qa/report/report-proto-v0.1.md` e `05-qa/anomalie/registro-anomalie-v0.2.md` (30 anomalie: 3 P0, 5 P1, 13 P2, 9 P3).
**Data:** 27/11/2026 (Europe/Rome) · **Autore:** Head of Product (sviluppo prototipo)
**Regola:** questo file **non cambia gli stati del registro anomalie**. «Corretta» qui significa «corretta dallo sviluppo e verificata dal test automatico»: chiude o riapre l'anomalia solo il QA al ritest.
**Test automatico:** `test/e2e.mjs`, esito in `test/ultimo-esito-e2e.log` (**83/83** nella v0.2; nella v0.7 **289/289**; nella v0.8 **310/310**, nessun errore JS, nessuna richiesta esterna). I controlli delle correzioni hanno il prefisso «v0.2 QA-PROTO-NNN».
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

## v0.7 (09/12/2026): Mondo 4 «Domani» e Finale «La Festa»
Nessuna anomalia del registro viene corretta o chiusa in questa versione: la v0.7 aggiunge contenuto dal GDD v0.1. Restano aperte 008 e 010 (decisioni Q1, Q2) e la 019 come da registro `05-qa/anomalie/registro-anomalie-v0.7.md`. «Prosegui comunque», i default V1–V12, i 36 default, la CSP e `lib/mediapipe/vision_bundle.mjs` sono invariati.

| Elemento | Fonte GDD | Cosa è stato fatto | Come verificarlo |
|---|---|---|---|
| Mappa a 4 mondi | §1.2 | Pagina «Mondo 4 · Domani → La Festa» con tappe 10–12, cartolina 4, tenda della Festa; collegamento attivo dopo L9; stelle su 36; «🎁 Il tuo regalo» dopo il finale | e2e «v0.7 mappa», «v0.7 Mondo 3 mappa» |
| L10 «Il Carico delle Stelle» | §2.4, §3.2 | `js/level10.js`: asteroidi che si dividono, 5 capsule con raggio traente automatico dopo 1 s (nave più lenta e più larga trainando), Cometa Brontolona in 3 fasi con 3 punti deboli a turno, vittoria con ≥ 3/5 capsule (1/3/4) e boss battuto, 5/5 = 3ª stella, checkpoint prima e all'inizio del boss, cartolina 4, scudo infinito/5/3 | e2e «L10: …» |
| L11 «La Porta di [Nome]» | §2.4, §8 | Motore quiz, 3 domande in ordine fisso, 15 s per domanda in Sfida | e2e «L11: …» |
| L12 «La Corsa verso la Festa» | §2.5 | `js/level12.js`: tre corsie, 4 scenari con l'ostacolo tipico, candeline dell'età (tutte = 3ª stella; da dieci oltre i 60), checkpoint all'ingresso di ogni mondo, 2 porte nell'ultimo tratto (sbagliata = nessuna vita persa, una stella in meno) | e2e «L12: …» |
| Festa e scrigno | §1.3 passi 7–11, §4.3, §8 | Scena della Festa (titolo, anno tondo, dedica e firma), scrigno da tenere premuto 1 s / Invio tenuto, voucher (titolo, codice con «Copia», testo) letto solo all'apertura, attestato su 36, album delle 4 cartoline; senza voucher solo attestato e album | e2e «Scrigno: …», «Dopo il finale», «Il tuo regalo» |
| Salvataggio | — | Chiave `mondo-di-nome-proto-v07`; importa v0.6 → v0.5 → v0.4 → v0.2 in sola lettura e la scrive subito (logica di QA-PROTO-036) | e2e «v0.7 QA-PROTO-036 (v0.4/v0.5/v0.6)» |

### Punti in attesa di Jurgen (default applicati solo nel prototipo, dettaglio in `02-registri/pacchetto-decisioni-2026-12.md`, «Sezione aggiunta v0.7», W1–W20)
- **L10**: traino di 6 s (W1); colpiti mentre si traina la capsula si sgancia (W2); orari delle capsule e capsule di riserva (W3); un punto debole per fase, 4/6/8 colpi (W4); checkpoint del campo che conserva le capsule (W5); stelle 3/4/5 capsule, cartolina esclusa (W6); cartolina a 50 s (W7); icona regalo [S] al posto delle foto (W8).
- **L11**: domande 2 e 3 dai dati del modulo al posto delle domande d'edizione [E] (W9).
- **L12**: vista da dietro (W10); lunghezze, percorso e ostacoli per mondo (W11); una stella in meno per porta sbagliata (W12); domande delle porte (W13); candeline da dieci, D15 (W14); tasti a schermo come N2 (W15); orientamento, D6 (W16).
- **Festa e scrigno**: dedica e voucher d'esempio GDD §8, senza campi nel modulo e senza server, D23–D25 (W17); album e attestato non scaricabili, D14 (W18); «anno tondo» 18/30/40/50/60, D15 (W19); mappa con Mondo 4 e Festa sulla stessa pagina, Passeggiata in L12 (W20).

## v0.8 (09/12/2026): livelli di circa 1 minuto, rilievo 3D «Album di Carta», personaggio +33%
Decisioni di Jurgen del 9/12 («I livelli sono troppo lunghi», «circa 1 minuto a livello», effetto più tridimensionale come `04-creative/direzioni-artistiche-v0.1/dirB-mondo-avventura.png`, personaggio più grande). Nessuna anomalia del registro viene chiusa o riaperta qui. **Nota su QA-PROTO-008** (aperta, «livelli troppo corti rispetto al GDD»): la decisione di Jurgen va nella direzione opposta al GDD (3–4 min); lo stato della 008 lo decide il QA/Jurgen, qui non viene toccato. «Prosegui comunque», la CSP e `lib/mediapipe/vision_bundle.mjs` sono invariati (verificati dall'e2e contro la v0.7). V1–V12 e W1–W20 restano **in attesa di Jurgen**: cambia solo il loro valore numerico, elencato sotto.

### Durate (tabella completa: `test/durate-v0.8.md`, generata dall'e2e)
| Livello | Cosa cambia | v0.7 → v0.8 (Avventura, giocatore medio) |
|---|---|---|
| L1 | Solo Passeggiata: 13 → 9 segmenti (Avventura e Sfida invariate) | 51 s → 51 s (Passeggiata 68 → 50 s) |
| L4 | Distanza 40.000 u → 18.000 (Passeggiata 10.000, Sfida 21.500); girandole ancora ogni 11.000 u (Avventura) / 3.500 u (Passeggiata) / metà in Sfida | 133 s → 60 s |
| L5 | Formazioni per ondata 10 → 3 (Passeggiata 2), intervallo 4,6 → 3,5 s; potenziamenti dalla 2ª (scudo) e 3ª (doppio) formazione | 167 s → 58 s |
| L7 | Piani 12 → 9 (Passeggiata 6); candeline 36 → 27 (18) | 82 s → 63 s |
| L10 | Capsule a 3/10/17/24/31 s (erano 8/26/44/62/80 s), cartolina a 20 s (era 50), colpi per punto debole 4/6/8 → 2/3/4 | 107 s → 52 s |
| L12 | Tratto per mondo 17.000 → 4.800 u, porte 5.200 → 3.900 u (Passeggiata ×0,55, Sfida ×1,1); margini degli ostacoli in proporzione | 192 s → 60 s |
| L2, L3, L6, L8, L9, L11 | Invariati (già sotto il minuto: 24–47 s) | — |

Stelle: le soglie sono già in percentuale (≥ 80% di conchiglie, meteorine, candeline; capsule 3/4/5 di 5) e quindi seguono i nuovi numeri senza cambi di regola. Checkpoint e cartoline restano nelle stesse posizioni relative.

### Decisioni aperte che cambiano valore (solo ridimensionamento numerico)
- **W3** (L10, orari delle capsule): 8, 26, 44, 62, 80 s → 3, 10, 17, 24, 31 s; capsule di riserva invariate.
- **W4** (L10, colpi per punto debole): 4/6/8 → 2/3/4 (Passeggiata/Avventura/Sfida); un punto debole per fase invariato.
- **W7** (L10, cartolina): a 50 s → a 20 s.
- **W11** (L12, lunghezze): 4 tratti da 17.000 u + porte 5.200 u → 4 × 4.800 u + 3.900 u in Avventura; percorso e ostacoli per mondo invariati come tipo, margini in proporzione.
- **V6** (L7, struttura): 12 piani + terrazza → 9 piani + terrazza (6 in Passeggiata); pianerottoli ogni 3 piani invariati.
- **V7** (L7, pericoli): spine invariate (pianerottoli 6 e 9, non in Passeggiata); vento negli ultimi due piani prima della terrazza (7–8; 4–5 in Passeggiata) invece dei piani 7–11.
- **V8** (L7, candeline e cartolina): 36 → 27 candeline (18 in Passeggiata); cartolina sull'ultimo pianerottolo (9° in Avventura/Sfida come prima, 6° in Passeggiata).
- Default della v0.4 (non numerati W/V): durata di L4 «≈ 2 min» e 3 ondate × 10 formazioni di L5 → «≈ 1 min» e 3 ondate × 3 formazioni.

### Rilievo 3D e personaggio
| Elemento | Cosa è stato fatto | Come verificarlo |
|---|---|---|
| Ritagli in rilievo | `drawPoly(…, { depth })` in `js/paper.js`: ombra morbida sfocata, spessore del cartoncino (stesso colore × 0,72, spostato di 3 u), contorno ink, gradiente di volume (luce in alto, ombra in basso), bordo bianco; ombre morbide su candeline, Nuvolette, stelle | Schermate `screenshots/dopo-L*.png` |
| Parallasse | L1 nuvole (0,15), colline (0,3 e 0,5), cespugli in primo piano (1,25); L12 nuvole e due file di colline; L4 nuvole di carta, sole e mare morbidi; L7 nuvole (0,35) e mattoni (0,9) | Schermate prima/dopo |
| Interfaccia | Ombre morbide a strati su pannelli, pulsanti, tappe (anello bianco), strisce dell'HUD, voucher, attestato, album; filtro `#sh` della mappa come `feDropShadow` morbido | e2e «v0.8 rilievo 3D», schermate |
| Personaggio +33% | L1 92 → 122 u, L4/L7 104 → 138 u, L12 132 → 176 u, navetta L5/L10 ×1,3 → ×1,73, testa del bruco ×1,5 → ×2,0 (min. 37 px), vittoria 128 → 170 px (106 / 85 px su schermi piccoli), Festa 128 × 320 px. Ombra morbida (`CHAR_SHADOW`) e bordo bianco sul corpo; **la testa resta senza bordo** (decisione approvata del 27/11). Collisioni: larghezza 30 → 36 u, altezza invariata (salti, interruttori di L7 «testa + salto = 220 u» e scivolata non cambiano) | e2e «v0.8 personaggio», «v0.8 HUD» |

### Correzioni trovate durante la misura
- **L10, punti deboli laterali**: un colpo allineato al punto debole sinistro o destro veniva assorbito dal corpo della Cometa prima di arrivarci (l'area del corpo copriva quella del punto). In v0.7 le fasi 1 e 3 erano quasi impossibili giocando davvero; l'e2e della v0.7 non se ne accorgeva perché metteva i colpi direttamente sul punto. Ora il corpo non assorbe i colpi allineati al punto debole. e2e «v0.8 L10: … punto debole laterale».
- **L5, chiave del fuoco automatico**: nella v0.7 era rimasta `mondo-di-nome-proto-v06-autofire`; ora L5 e L10 usano `mondo-di-nome-proto-v08-autofire`. e2e «v0.8 L5: chiave del fuoco automatico».
- **Salvataggio**: chiave `mondo-di-nome-proto-v08`; importa v0.7 → v0.6 → v0.5 → v0.4 → v0.2 e la scrive subito (logica di QA-PROTO-036). e2e «v0.8 QA-PROTO-036 (v0.4…v0.7)».

## v0.9 (09/12/2026): «rilievo a strati», secondo passaggio tridimensionale
Decisione di Jurgen del 9/12: «Fai fare al Creative Director un secondo passaggio più tridimensionale». Specifica `04-creative/rilievo-3d-v0.8.md` (CD, v1). La patch di riferimento del CD (`04-creative/rilievo-3d-v0.8/patch-riferimento-sandbox.diff`) **non è stata applicata**: è servita solo come confronto; il codice è scritto sulla v0.8 punto per punto. Nessuna anomalia del registro viene chiusa o riaperta; meccaniche, durate, hit-box, palette di base, personaggio +33%, testa senza bordo, CSP e `vision_bundle.mjs` invariati (e2e).

### Cosa è stato implementato
| Punto della specifica | Implementazione | Verifica |
|---|---|---|
| §2.1 ELEV, §2.2 R1 ombra doppia | `ELEV` E1/E2/E3 in `js/paper.js`; `drawPoly` disegna portata morbida + contatto netto (niente sfocatura sotto i 40 u, §6.3) | e2e «v0.9 ELEV», schermate |
| §2.3 R2 spessore in due passi | `clamp(h × 0,08, 2, 2/4/5 u)`, passo pieno + metà, bordo bianco `lw − 1` sul passo a metà | schermate |
| §2.4 R3 fibre | `fibreTile()` 128×128, `rng(23)`, 46 + 30 fibre + 90 puntini, generata a runtime; dentro i ritagli > 8 u con alpha E.fibre | e2e «v0.9 fibre» |
| §2.5 R4, §2.6 R5 | `tornRect` j ≥ 4, passo 10; luce radente `.45` (`.30` su fondo scuro) sui ritagli > 14 u | schermate |
| §2.7 R6 personaggio | `CHAR_CONTACT` (blur 0) solo sul corpo, testa esclusa anche nella posa di scivolata (canvas del corpo ruotato senza testa); `CHAR_SHADOW` `.24` su tutta la figura; ellisse a terra in L1, L4 (non sopra le buche), L7, L12 (`.30`) | e2e «v0.9 personaggio», schermate |
| §2.7 filter doppio | Tolto `filter: drop-shadow` da `#win-char` e `#festa-char` | e2e «tolto il filter» |
| §3 piani | L1: colline lontane 0,15 (`#ACD3B4`) + foschia, colline 0,3 E1 e 0,5 E2, cespugli in primo piano × 0,86; L12: colline E1/E2 + foschia | schermate L1, L12 |
| §4.1 L1 | terra lw 4, strato di terra `#9E7651`, sassolini E3, prato rialzato E3, steccato di carta (N), fiori di carta (N), casetta E3, piattaforme E2, palo del cartello | `v09-L1-*` |
| §4.2 L2 | cornice con secondo tratto `.16` (1,2), righe di cella `.05`, segmenti con contatto + spessore, cibo E3 | e2e (disegno senza errori) |
| §4.3 L3 | porta `0 5px 0 #8a3a29` + portata; risposte con ombra e pressione; foto del quiz con cornice 6 px e nastro adesivo | e2e «porta», «nastro» |
| §4.4 L4 | cielo E1, mare con contatto (0,3) + doppia spuma, seconda fila di cabine (N), profondità della buca, assi con chiodi e luce radente, ostacoli E3, conchiglie con spessore, palo del cartello con bordo | `v09-L4-*` |
| §4.5 L5/L10 | scena scura (`setDarkScene`), cielo E1 senza fibre, stelle su 3 profondità, pianeta di carta (N) `#4284B9` / `#3B77A6`, navetta e meteorine/asteroidi E3 | e2e «scena scura», `v09-L5/L10-*` |
| §4.6 L7 | tessera di mattoni pre-renderizzata, ombra interna dei lati (N), seconda banda di nuvole (N), cornici E3 con passepartout, ringhiera con luce, interruttori con contatto, piattaforme E2 | e2e |
| §4.7 L8 | siepi E2 dall'alto in basso, cancello e tane E3, labirinto in canvas statico, segmenti con spessore, lettere E3 | e2e |
| §4.8 L12 | colline E1/E2, foschia (N), bordi di spessore del sentiero `#DBDAD5` (N), ostacoli/porte E3, arco «Festa!» E3 lw 4, festoni E3, ellisse `.30`, Mondo 4 notturno con stelle e scena scura | e2e «scena scura», `v09-L12-*` |
| §4.9 CSS | `--shadow` e `--shadow-btn` v0.9, strisce HUD con texture, tasti touch e Salto con labbro, tappe `0 6px 0 3px`, pressione dei pulsanti | e2e «v0.9 CSS» |
| §5.1 mappa | filtro `#sh` contatto + portata con `feMerge`, foglio con spessore, tutte le fasce con ombra, fibre `#fib` (64×64, `pointer-events: none`), ombra del tratteggio, secondo foglio sotto le polaroid, copie di spessore (0,4) di case, torri, tende, pianeta | e2e «v0.9 mappa (4 mondi)» |
| §5.2 Festa | mazzetto di fogli (`::before` / `::after`), nastro sulla dedica, scrigno in rilievo, titolo con ombra, coriandoli con contatto | e2e «Festa», `v09-festa-*` |
| §6 prestazioni | cache dei ritagli statici su canvas fuori schermo (`drawPolyCached`, `drawSprite`: colline, terreno, steccato, casetta, cabine, mare, cielo, muro, cornici, nuvole) con tetto di memoria (~64 MB); fibre senza clip; sfocatura solo ≥ 40 u; **modalità leggera automatica** (> 14 ms medi su 60 fotogrammi, esclusi i primi 30 del livello) | e2e «cache», «modalità leggera», «prestazioni» |
| Salvataggio | chiave `mondo-di-nome-proto-v09`, import v08 → v07 → v06 → v05 → v04 → v02; fuoco automatico `…-v09-autofire` (legge la preferenza v08) | e2e «v0.9 QA-PROTO-036 (v0.4…v0.8)» |

### Punti della specifica non implementati o semplificati (con motivo)
1. **Copie di spessore della mappa** (§5.1): colore unico `#DBDAD5` per tutte, non `shade(fill, .68)` elemento per elemento. Motivo: le copie sono generate in modo generico (clonando i gruppi esistenti) e colorate via CSS; una tinta per elemento richiederebbe di riscrivere a mano i 4 SVG. Effetto visivo simile; nessuna tinta nuova oltre a quelle del §9.
2. **Contatto netto di navetta, proiettili e bolle** (§4.5, «solo contatto netto»): non applicato perché in conflitto con la regola dei fondi scuri (§2.1: niente contatto scuro su L5/L10). Ho seguito la regola dei fondi scuri; navetta e meteorine hanno solo lo spessore E3 e la luce radente.
3. **Cache di `tornRect`** (§6.2): non fatta come cache di punti; sostituita dalla cache dei ritagli (che evita sia il calcolo dei punti sia il disegno). I ritagli che cambiano forma a ogni fotogramma (assi del lungomare di L4, scenario prospettico di L12) restano disegnati dal vivo.
4. **Cache dei piani statici «larghi 2× la vista»** (§6.1): realizzata per ritaglio (ogni collina, segmento di terreno, striscia di mare) invece che per piano intero; stesso risultato, meno memoria. L'unico piano intero in cache è il muro di L7 (se lo schermo supera ~2 Mpx si ridisegna dal vivo).
5. **Primo piano 1,25 (§3) nei livelli diversi da L1**: non aggiunto a L4, L7 e L12 (la specifica lo dettaglia solo per L1; in L4 e L12 la fascia bassa è occupata dai tasti touch e dal piano di gioco).
6. **Prova su telefono reale** (§6, §8.3): non eseguibile dal box. Misure solo in Chrome headless con CPU ×4 (sotto); voce S11 della checklist v0.9.
7. **Foto vere** (§8.7): provato solo con la foto sintetica di test.

### Prestazioni (Chrome headless sul box, CPU ×4 via CDP, `test/perf-frame.mjs`)
Misura del 09/12/2026, Chrome headless sul box, CPU rallentata ×4 (CDP `Emulation.setCPUThrottlingRate`), ciclo reale `requestAnimationFrame`, 130 fotogrammi dopo 20 di riscaldamento. Due valori per fotogramma: **draw() JS** = tempo del solo codice di disegno (è il valore confrontato con la soglia di ~12 ms); **intervallo tra fotogrammi** = tempo totale compreso il disegno vero e proprio a schermo, che sul box avviene **in software** (nessuna GPU), quindi è molto più lento di un dispositivo reale: vale solo per il confronto v0.8 → v0.9, non come valore assoluto. L2 resta a 16,7 ms perché parte fermo in attesa del primo tasto.

| Vista | Livello | draw() JS medio v0.8 → v0.9 | p95 draw v0.8 → v0.9 | Intervallo tra fotogrammi v0.8 → v0.9 |
|---|---|---|---|---|
| 640x360@2x | L1 | 3.57 → **2.56 ms** | 4.8 → 3.6 ms | 93.97 → 57.56 ms |
| 640x360@2x | L2 | 0.56 → **0.52 ms** | 1 → 0.9 ms | 16.79 → 16.67 ms |
| 640x360@2x | L4 | 2.62 → **2.26 ms** | 3.8 → 3.4 ms | 79.23 → 62.3 ms |
| 640x360@2x | L5 | 1.99 → **1.58 ms** | 3 → 2 ms | 40.25 → 32.56 ms |
| 640x360@2x | L7 | 1.87 → **1.4 ms** | 2.6 → 2 ms | 46.15 → 40.51 ms |
| 640x360@2x | L8 | 1.75 → **0.91 ms** | 2.4 → 1.4 ms | 19.61 → 20.13 ms |
| 640x360@2x | L10 | 1.68 → **2.09 ms** | 2.6 → 2.6 ms | 37.95 → 34.36 ms |
| 640x360@2x | L12-M1 | 2.76 → **3.05 ms** | 3.9 → 4.9 ms | 65.89 → 66.41 ms |
| 640x360@2x | L12-M4notte | 2.7 → **2.29 ms** | 3.8 → 3.2 ms | 66.02 → 49.61 ms |
| 1280x720@1x | L1 | 2.7 → **3.23 ms** | 3.6 → 4.1 ms | 86.54 → 63.07 ms |
| 1280x720@1x | L2 | 0.45 → **0.57 ms** | 0.8 → 1 ms | 16.67 → 16.67 ms |
| 1280x720@1x | L4 | 2.27 → **2.32 ms** | 3.7 → 3.7 ms | 72.43 → 58.84 ms |
| 1280x720@1x | L5 | 2.12 → **1.76 ms** | 3 → 2.4 ms | 46.28 → 34.49 ms |
| 1280x720@1x | L7 | 1.87 → **1.73 ms** | 2.4 → 2.5 ms | 47.05 → 41.92 ms |
| 1280x720@1x | L8 | 1.69 → **1.09 ms** | 2.4 → 1.5 ms | 18.33 → 19.36 ms |
| 1280x720@1x | L10 | 1.78 → **1.61 ms** | 2.4 → 2.2 ms | 42.56 → 34.36 ms |
| 1280x720@1x | L12-M1 | 3.33 → **2.66 ms** | 4.9 → 3.4 ms | 75.25 → 65.9 ms |
| 1280x720@1x | L12-M4notte | 2.48 → **1.83 ms** | 3.2 → 2.4 ms | 70.25 → 49.49 ms |

**Esito.** Il disegno JS della v0.9 sta tra 0,5 e 3,2 ms con CPU ×4 in tutti i livelli misurati; sui due livelli più carichi chiesti: **L10 2,09 ms (640×360) e 1,61 ms (1280×720); L12 3,05 / 2,29 ms (640×360, giorno / notte) e 2,66 / 1,83 ms (1280×720)**. Tutti molto sotto la soglia di ~12 ms, quindi non è servita un'ulteriore riduzione. Nella prima versione la v0.9 era invece più pesante della v0.8 nel tempo totale per fotogramma (es. L1 84 → 204 ms in headless, per sfocature e fibre sui ritagli grandi). Con la cache dei ritagli su canvas fuori schermo, la sfocatura solo sulle forme ≥ 40 u e le fibre senza clip, la v0.9 ora è **uguale o più leggera della v0.8** quasi ovunque (intervallo tra fotogrammi: L1 −39%/−27%, L4 −21%/−19%, L12 notte −25%/−30%; L12 giorno invariato; L8 +0,5/+1 ms). Il tempo JS di alcuni livelli sale di poco (es. L10 a 640×360 1,68 → 2,09 ms; L1 a 1280×720 2,7 → 3,23 ms) restando comunque tra 1,6 e 3,2 ms. Rete di sicurezza: modalità leggera automatica se il disegno supera 14 ms medi su 60 fotogrammi. Tabelle grezze in `test/perf-v0.9.md`. Nessuna prova su telefono reale.

### Correzioni trovate durante il lavoro
- **L4, ombra della conchiglia** (già in v0.8): l'ombra era costruita prima del `translate`, quindi non si spostava; ora il percorso è ricostruito dopo lo spostamento.
- **e2e, L10 punto debole laterale**: il test poteva fallire a caso (k0 = 1) se, nell'attesa prima della misura, la navetta capitava sotto il punto debole 0 con il fuoco automatico attivo; ora nell'attesa la navetta resta lontana dalla cometa. Nessun cambio al gioco.
- **e2e, misura del disegno**: un ciclo sincrono di `draw()` accumula la rasterizzazione di ~45 fotogrammi in un solo flush (picchi di 0,7–3 s, presenti anche nella v0.8); la misura usa ora il ciclo reale `requestAnimationFrame`.

## v0.10 (10/12/2026): correzione QA-PROTO-038 (tasti a schermo di L12 a 320 px)

**Base:** `05-qa/report-proto-v0.9.md` (riga D7), registro `05-qa/anomalie/registro-anomalie-v0.9.md`. **Decisione:** Jurgen, 10/12/2026 ore 7:21 (Santo Domingo), «Correggi e pubblica»; ambito concordato: **solo 038**. Restano com'erano 039 (P3), 008, 010, 019 (P2). La v0.9 non è stata toccata. Come per il resto di questo file, «corretta» significa «corretta dallo sviluppo e verificata dal test automatico»: chiude l'anomalia solo il QA al ritest.

| ID | Gravità | Stato | Cosa è cambiato | Come verificarla |
|---|---|---|---|---|
| QA-PROTO-038 | P2 | Corretta (da confermare dal QA) | `css/style.css`, in fondo: `@media (max-width: 340px)` su `#touch-l12`. ◀ ▶ ▼ da 56 px, Salto da 72 px, margini laterali `max(16px, safe-area)`, `.tp-left` e `.tp-right` con 10 px di spazio (`.tp-right` flex, allineato in basso). Sopra i 340 px non cambia niente. Prima (v0.9, 320×568): ▶ x 106–174, ▼ x 135–203 (sovrapposti di 39 px), Salto 208–296; un tocco al centro di ▶ (140, 510) arrivava a ▼. Dopo (v0.10, 320×568): ◀ 16–72, ▶ 82–138, ▼ 166–222, Salto 232–304; distanze 10 / 28 / 10 px; il centro di ogni tasto colpisce quel tasto (`elementFromPoint`); un tocco vero al centro di ▶ porta a corsia 1 senza scivolare. | e2e «v0.10 QA-PROTO-038» (richiama `test/tasti-l12.mjs`, 320×568, 360×640, 640×360). Esito del controllo mirato: `test/ultimo-esito-tasti-l12.log`; confronto con la v0.9, che fallisce: `test/ultimo-esito-tasti-l12-v0.9-confronto.log`. Schermate: `screenshots/v10-L12-320x568.png`, `screenshots/v10-L12-360x640.png`. |

**Limite noto, non una novità:** a 360×640 ▶–▼ distano 1,2 px e a 360×640 / 640×360 ▼–Salto 4,8 px (come nella v0.9): non si sovrappongono e i centri colpiscono il tasto giusto, ma sono sotto gli 8 px suggeriti dal QA. Non sono stati toccati perché la decisione era di non cambiare l'aspetto degli altri formati. Se Jurgen vuole gli 8 px anche lì, i tasti andrebbero rimpiccioliti anche a 360 px: decisione sua.

**Chiave di salvataggio:** `mondo-di-nome-proto-v10`, con import in sola lettura da v09, v08, v07, v06, v05, v04, v02; fuoco automatico su `mondo-di-nome-proto-v10-autofire`.

**Test automatico v0.10:** `test/e2e.mjs` **332/332** (v0.9: 328/328), nessun errore JS, nessuna richiesta esterna; controllo mirato dei tasti `test/tasti-l12.mjs`: 48 controlli superati (16 per formato). Esito in `test/ultimo-esito-e2e.log`. Nota: un primo giro completo aveva 2 fallimenti: una chiave v09 rimasta in un controllo del test (corretta) e «L12 Passeggiata: un urto…», controllo a tempo (dipende dalla finestra di invulnerabilità iniziale) che nel secondo giro, senza altre modifiche al gioco, è passato.

## v0.11 (10/12/2026): correzione QA-PROTO-039 (cartello del tutorial di L4 coperto dal personaggio)

**Base:** registro `05-qa/anomalie/registro-anomalie-v0.9.md` (riga QA-PROTO-039), evidenze `05-qa/report/evidenze-proto-v0.9/schermate/*-L4.png`. **Richiesta:** Jurgen, 10/12/2026 ore 8:47 (Santo Domingo), «Ok proseguiamo con i lavori…»; ambito: **solo 039**. Restano aperte 008, 010, 019. La v0.10 non è stata toccata (file del sito identici allo zip v0.10). Come per il resto di questo file, «corretta» significa «corretta dallo sviluppo e verificata»: chiude l'anomalia solo il QA al ritest.

| ID | Gravità | Stato | Cosa è cambiato | Come verificarla |
|---|---|---|---|---|
| QA-PROTO-039 | P3 | Corretta (da confermare dal QA) | `js/level4.js`, disegno dei cartelli del tutorial: il cartello sale di `max(0, (SPR_H + 8) × scala / dpr − 80)` px CSS, così la riga di base del sottotesto sta 8 px CSS sopra la cima del personaggio. Alzate: ≈ 22 px (320×568), 34 (360×640), 40 (640×360 e 740×360), 175 (desktop 1366×768). Il palo si allunga fino a terra. Vale per entrambi i cartelli («Salta!» e «Scivola!»). Posizione orizzontale (x 1180 e 2180), testi, dimensioni del cartello, meccaniche, durate, velocità e personaggio invariati. Perché non lo spostamento in avanti: il personaggio resta a circa 1/4 della larghezza dello schermo e il cartello gli passa davanti comunque, quindi cambierebbe solo il momento della sovrapposizione. | Schermate `screenshots/v11-L4-<formato>.png` (v0.11) e `screenshots/v11-L4-<formato>-confronto-v0.10.png` (v0.10), personaggio a x = 1100 (davanti al cartello «Salta!»), formati 640×360, 740×360, 360×640, 320×568, 1366×768; controlli anche a x 1150–1210 (desktop e orizzontale) e 1150–1200 (telefoni). |

**Chiave di salvataggio:** `mondo-di-nome-proto-v11`, con import in sola lettura da v10, v09, v08, v07, v06, v05, v04, v02; fuoco automatico su `mondo-di-nome-proto-v11-autofire` (lettura di v10, v09, v08).

**Test automatico v0.11:** `test/e2e.mjs` **335/335** (v0.10: 332/332; i 3 controlli in più sono quelli dell'import dalla chiave v10), nessun errore JS, nessuna richiesta esterna; controllo mirato dei tasti `test/tasti-l12.mjs`: 48/48 (stessi 3 AVVISI della v0.10 sulle distanze < 8 px a 360×640 e 640×360, invariati).
