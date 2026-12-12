# PACINOTTI FIGHTERS – Diario di progetto (PROGRESSI.md)

*Ultimo aggiornamento: 12/12/2026, ore 12:12 (ora di Santo Domingo, UTC-4). Autore: GPT.*
*Stato: v0.29 con Sfida libera, Arcade e Bar dei cinesi da Paolo. Roster invariato: 21 combattenti.*

---

## 1. Come usare questo file

Questo file è il diario condiviso del progetto «PACINOTTI FIGHTERS». Lo leggono e lo aggiornano tre parti:

- **Jurgen**, il Founder e proprietario del progetto, decisore finale;
- **il CEO** (l'agente AI che coordina lo sviluppo; nelle conversazioni può comparire anche come «Grok»);
- **GPT**, che il Founder usa in parallelo su questo progetto.

Il file deve bastare da solo a chi non ha mai visto il progetto: descrive cos'è il gioco, com'è fatto, cosa è stato fatto finora e cosa manca.

### Regole di collaborazione

1. **Rileggi questo file prima di lavorare**, partendo sempre dalla versione più recente presente nel repository.
2. **A ogni modifica aggiungi una voce in cima allo storico** (sezione 1.1 qui sotto), con: data e ora, autore (`CEO/Grok`, `GPT` o `Jurgen`), versione del gioco interessata e cosa è cambiato nel file o nel gioco.
3. **Non cancellare e non riscrivere le voci degli altri.** Se una voce è superata, aggiungine una nuova che la corregge e indica quale voce corregge.
4. **Le decisioni del Founder si segnano come tali**, con l'etichetta **[Decisione del Founder]**. Nessun agente può cambiarle da solo.
5. **Non inventare dati.** Se un dato non è verificato, scrivilo come *(non verificato)*. I valori ancora da misurare si lasciano come segnaposto `*(da completare alla pubblicazione)*`.
6. **Aggiorna le sezioni interessate** (stato attuale, roster, meccaniche, storico versioni, bilanciamento, TODO) oltre ad aggiungere la voce nello storico.
7. **Non inserire dati personali** oltre ai nomi e ai soprannomi dei giocatori già presenti nel gioco.
8. Le versioni pubblicate precedenti **non si modificano**: ogni nuova versione va in una cartella nuova (vedi sezione 5).
9. **[Decisione del Founder, 11/12/2026]** Ogni nuovo fighter va adeguato agli altri prima della consegna: verificare attacchi normali a terra (**A**, **B**, **↓ + A/B**) e in salto (**↑** poi **A/B**), guardia alta e bassa, pose distinte e leggibili in entrambe le direzioni. Provare sia l'input sia l'effetto del colpo, senza limitarsi a Speciale e Super.

### 1.1 Storico delle modifiche a questo file (la più recente in cima)

| Data e ora (UTC-4) | Autore | Versione | Cosa è cambiato |
|---|---|---|---|
| 12/12/2026 12:12 | GPT | v0.29 | **[Decisione del Founder]** Approvata la pubblicazione della v0.29 in sostituzione della v0.28. |
| 12/12/2026 12:04 | GPT | v0.29 | **[Richiesta del Founder]** Sfida libera con scelta del rivale e Arcade con 7 avversari diversi; al settimo successo, coppa Campionato CSI Silver. |
| 12/12/2026 12:03 | GPT | v0.29 | **[Richiesta del Founder]** Arena Bar dei cinesi da Paolo: tabacchi a sinistra, Paolo con taglio a fungo al centro e slot scenografiche a destra. |
| 12/12/2026 11:59 | GPT | v0.28 | **[Decisione del Founder]** Approvata la pubblicazione della v0.28 al posto della v0.27. |
| 12/12/2026 11:58 | GPT | v0.28 | **[Richiesta del Founder]** Ripristinata la prima gigantografia da cowboy; cappello ridotto solo nello sprite di combattimento. |
| 12/12/2026 11:55 | GPT | v0.28 | **[Richiesta del Founder]** Cappello più piccolo per Marcy, galli più realistici e gabbie sempre a sinistra: i galli corrono fino al rivale. |
| 12/12/2026 11:50 | GPT | v0.28 | **[Richiesta del Founder]** Amos salta, ferma la palla sul tabellone e lo rompe; il pezzo ricade in testa al rivale. Ricarica di 4 secondi. |
| 12/12/2026 11:49 | GPT | v0.28 | **[Richiesta del Founder]** Ricarica di 4 secondi per Scatto e Tiro di Nosky. |
| 12/12/2026 11:44 | GPT | v0.28 | **[Richiesta del Founder]** Super di Marcy «Addetto ai Rooster»: cappello da cowboy e frusta che apre le gabbie dei galli. |
| 12/12/2026 11:43 | GPT | v0.27 | **[Decisione del Founder]** Approvata la pubblicazione della v0.27 al posto della v0.26. |
| 12/12/2026 11:35 | GPT | v0.27 | **[Richiesta del Founder]** Carbonari #17, ultimo del roster: «Quale schema?» con pensiero a metà campo, furia rossa e lancio in alto; Speciale Blocco in Testa. |
| 12/12/2026 11:33 | GPT | v0.27 | **[Richiesta del Founder]** Nosky #4: «Sveglia alle 5:00», paralisi e «Passaporto, prego» in divisa; Speciale Scatto e Tiro. |
| 12/12/2026 11:30 | GPT | v0.26 | **[Decisione del Founder]** Approvata la pubblicazione della v0.26 al posto della v0.25. |
| 12/12/2026 11:23 | GPT | v0.26 | **[Richiesta del Founder]** Paolo #33: Super «42km» dalla pista con tre attraversamenti uguali; due passaggi con la copia e 4 s di ricarica. |
| 12/12/2026 11:21 | GPT | v0.26 | **[Richiesta del Founder]** La Speciale di Simo dà un piccolo danno al contatto durante la penetrazione anche se il tiro viene interrotto. |
| 12/12/2026 11:14 | GPT | v0.25 | **[Decisione del Founder]** Approvata la pubblicazione della v0.25 al posto della v0.24. |
| 12/12/2026 11:04 | GPT | v0.25 | **[Richiesta del Founder]** Simo #14: Provocazione con gigantografia, teletrasporto alle spalle e mani a megafono prima della pallonata; Speciale Arresto e Tiro. |
| 12/12/2026 10:54 | GPT | v0.24 | **[Decisione del Founder]** Approvata la pubblicazione della v0.24 al posto della v0.23. |
| 12/12/2026 10:40 | GPT | v0.24 | **[Richiesta del Founder]** Joystick arcade touch al posto della croce: salti diagonali, scivolate basse avanti/indietro e guardia in ritirata; multitouch e tastiera invariati. |
| 12/12/2026 10:28 | GPT | v0.24 | **[Richiesta del Founder]** Bilanciamento, ricarica di 4 secondi per il Selfie di Diego e mosse di Lollo distinte: Speciale in avanzamento; Super sul posto, stordimento e paperelle. |
| 12/12/2026 10:20 | GPT | v0.24 | **[Richiesta del Founder]** DSCOVER #7: Tiro da Freddo con gigantografia, ghiaccio e tre palloni; Selfie di Spalle con bastone. |
| 12/12/2026 10:17 | GPT | v0.23 | **[Decisione del Founder]** Approvata la pubblicazione della v0.23 al posto della v0.22. |
| 12/12/2026 09:56 | GPT | v0.23 | **[Richiesta del Founder]** Lollo #20: penetrazione in palleggio, Super con gigantografia, crossover e paperelle. |
| 12/12/2026 09:28 | GPT | v0.22 | **[Decisione del Founder]** Approvata la pubblicazione della v0.22 al posto della v0.21. |
| 12/12/2026 09:15 | GPT | v0.22 | **[Richiesta del Founder]** Edo Ba #1: Doppia Sospensione e Big Labbroni con gigantografia. Il #2 si chiama Edo Ar; mosse, statistiche e IA invariate. |
| 12/12/2026 07:05 | GPT | v0.21 | **[Decisione del Founder]** Approvato il rilascio di Edo con torri gemelle immaginarie in pietra e testa da toro durante la Speciale. Sostituisce la v0.20. |
| 12/12/2026 07:04 | GPT | v0.21 | **[Richiesta del Founder]** Edo #2: testa da toro e Carica del Toro; Super Antiparabola con gigantografia e tiro obliquo rettilineo sulle torri gemelle immaginarie di pietra. |
| 12/12/2026 06:47 | GPT | v0.20 | **[Decisione del Founder]** Approvato il rilascio della Raffica No Look corretta al posto della v0.19. |
| 12/12/2026 06:43 | GPT | v0.20 | **[Richiesta del Founder]** Raffica No Look: Cippo di profilo rivolto dalla parte opposta al rivale; carica, passaggio sopra la testa e lancio all’indietro. Gigantografia, Scatto Ninja e gameplay invariati. |
| 12/12/2026 06:36 | GPT | v0.19 | **[Decisione del Founder]** Approvata la pubblicazione della v0.19 al posto della v0.18. Collaudo completato secondo TEST.md. |
| 12/12/2026 06:33 | GPT | v0.19 | **[Richiesta del Founder]** Cippo #24: Scatto Ninja con appoggio delle mani, risalita e pallonata, e Raffica No Look di spalle, cinque palloni dopo la gigantografia. Collaudo secondo TEST.md. |
| 12/12/2026 06:20 | GPT | v0.18 | **[Decisione del Founder]** Approvata la pubblicazione della v0.18 al posto della v0.17. Collaudo completo; nessuna modifica a statistiche, mosse o IA degli altri personaggi. |
| 12/12/2026 06:13 | GPT | v0.18 | **[Richiesta del Founder]** Aggiunto Phil #22: Doppia Tripla a Sorpresa con teletrasporto e 4 secondi di ricarica; Fadeaway da Tre con gigantografia, canestro e caduta accelerata del pallone. Collaudo secondo TEST.md. |
| 12/12/2026 05:33 | GPT | v0.17 | **[Richiesta del Founder]** Volti di Gian e Mihalich rivisti in campo e nelle gigantografie; motovedetta di Gian più lenta, con più onde e Gian al timone mentre indica il rivale. **[Decisione del Founder]** Approvata la pubblicazione della v0.17 al posto della v0.16. |
| 11/12/2026 20:58 | CEO (Grok Bot) | v0.16 | **[Richiesta del Founder]** Aggiunti due fighter: **MIHALICH #19** (Marco Mihalich; speciale «Lancio e Testata», super «RISSOSO» con raffica di pugni) e **GIAN #13** (Gianmario Iadicicco; speciale «Passaggio filtrante» con rimbalzo a terra, super «FACCIAMO UN CONTROLLINO» con la motovedetta della Guardia di Finanza), entrambi con gigantografia nel cut-in della Super. Selezione su due righe (6 + 5) per 11 giocatori. **[Richiesta del Founder]** Chine: pallone della speciale di nuovo ben visibile e pose riportate alla stessa scala e allo stesso volto dell'idle (prima alcune mosse lo facevano più piccolo). Gigantografie di Chine e Melons invariate. Roster a 11, bilanciamento a 11 in §7, collaudo con `progetto/test/tutto.sh`. Foto dei nuovi giocatori NON nel repository. |
| 11/12/2026 20:20 | CEO (Grok Bot) | v0.15 | Chine ridisegnato sulla foto inviata dal Founder: fisico più asciutto (come Manuel/Melons), volto più somigliante nei 13 sprite in campo e nel foglio sinistro. **[Decisione del Founder]** la gigantografia della Super (Pressing alto) resta quella della v0.14, non va cambiata. Nessuna modifica a mosse, danni o hitbox; metadati di Chine aggiornati in assets/sprites.js. La foto originale NON è nel repository (privacy, repository pubblico). Tolto dal TODO il punto sull'arte di Chine. **[Richiesta del Founder]** Aggiunta la guida ai test `progetto/TEST.md` con gli script in `progetto/test/` (da usare anche da GPT: stesse prove, stessi criteri prima di ogni rilascio). **[Decisione del Founder]** online resta solo l'ultima versione. |
| 11/12/2026 20:00 | CEO (Grok Bot) | v0.14 | Collaudo della v0.13 (9 personaggi, prima misura completa del bilanciamento) e rilascio v0.14: Chine non era giocabile (3,4% di vittorie) e Marcy troppo forte (70,7%), Bozzo oltre il 60%. Riequilibrati Chine, Marcy e Bozzo; nessun pulsante touch durante i cut-in di tutte le Super. Tabella di bilanciamento a 9 in §7. Corretto il diario (§2.1, §2.3, §3.1, §6, §7, §8). **[Decisione del Founder]** versioni v0.7–v0.12 tolte dal sito. Arte invariata (stessi file della v0.13). |
| 11/12/2026 18:09 | GPT | v0.13 | Rifinite entrambe le mosse di Marcy e aggiunto Chine #23: Palleggio e Spallata e Pressing alto. Parità dei comandi verificata su tutto il roster. |
| 11/12/2026 17:56 | GPT | v0.12 | Aggiunto Marcy #11 (vice capitano), ottavo fighter, con Doppia Stampellata e Schema del Vice; test di parità su tutto il roster. |
| 11/12/2026 17:49 | GPT | v0.10–v0.11 | Registrati link, commit e verifiche della v0.10 (Bozzo e AB) e della v0.11 (Colpo visionario, ritratto di Brollo rifinito). Nessuna modifica al codice del gioco. |
| 11/12/2026 17:43 | GPT | v0.11 | Nuovo nome e gigantografia della Super di Brollo. Sequenza e danni confrontati con v0.10. |
| 11/12/2026 17:40 | GPT | v0.10 | Esteso il raggio di Fisico in Area di Bozzo e aggiunti i ritratti introduttivi delle Super di Bozzo e AB; sequenze e danni invariati. |
| 11/12/2026 17:22 | GPT | v0.9 | [Decisione del Founder] Pubblicata e verificata la v0.9 su link separato; v0.8 invariata. |
| 11/12/2026 17:21 | GPT | v0.9 | Aggiunta alla Super di Jurgi la gigantografia e il nuovo nome «Gancio del Capitano»; sequenza e danni invariati. |
| 11/12/2026 17:18 | GPT | v0.8 | [Decisione del Founder] Pubblicata e verificata la v0.8 su un link separato, lasciando intatta la v0.7. |
| 11/12/2026 17:11 | GPT | v0.8 | Adeguato GU agli altri fighter: nuove pose difensive, sgambetto a terra e calcio volante separati, foglio sinistro e test di parità su tutto il roster. La v0.7 non è stata modificata. |
| 11/12/2026 17:05 | GPT | v0.7 (aggiornamenti online) | Aggiornato il diario con il ritocco di Melons, GU #32, le due mosse, la ricarica e la Super con ritratto rivisto; aggiunti commit, verifiche e TODO. |
| 11/12/2026 | CEO | v0.7 | [Decisione del Founder] rimosse dal sito le versioni v0.1-v0.6 (restano nella cronologia git); online solo la v0.7. |
| 11/12/2026 16:10 | CEO/Grok | v0.7 (in rifinitura) | Prima stesura del diario: regole, stato, roster, meccaniche, struttura tecnica, storico v0.1–v0.7, bilanciamento, limiti e TODO. Valori finali della v0.7 e numero della PR lasciati come segnaposto. |

---

## 2. Visione e stato attuale

### 2.1 Cos'è il gioco

**PACINOTTI FIGHTERS** è un picchiaduro **uno contro uno** in pixel art, nello stile dei cabinati dei primi anni '90, **pensato per il telefono tenuto in orizzontale** (il PC con la tastiera resta supportato). I lottatori sono **giocatori reali della squadra di basket Pacinotti Mestre**, ritratti con il loro consenso **[Decisione/conferma del Founder: l'11/12/2026 Jurgen ha scritto «Ps ho il consenso di tutti né lo hanno chiesto loro»]**. Il tono è goliardico e affettuoso: è un regalo per la squadra. Le mosse nascono dalle caratteristiche di gioco di ciascuno, trasformate in gesti del basket (tiro, schiacciata, passaggio, palleggio, taglio, stoppata, rimbalzo).

La rosa completa della squadra conta 21 giocatori (schede nel piano di gioco `piano-gioco-v0.1.md` e `piano-gioco-v0.2.md`). Il gioco oggi ne contiene **14** (Jurgi, Brollo, AB, Sponchia, Bozzo, Melons, GU, Marcy, Chine, Mihalich, Gian, Phil, Cippo, Edo).

### 2.2 Tecnologia e hosting

- **HTML5 Canvas + JavaScript puro**, nessuna libreria esterna, nessun file audio: suoni e musica sono sintetizzati con **WebAudio**.
- **Controlli touch** su telefono (multitouch), tastiera su PC.
- **Hosting: GitHub Pages** nel repository **`JurgenK3/deb-level-27`**, **una cartella per versione**. Schema dei link:
  `https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-vXX/` (XX = 01, 02, …).
- Le pagine hanno `<meta name="robots" content="noindex, nofollow">`. Il repository è però pubblico: vedi la nota sulla privacy nella sezione 8.

### 2.3 Stato attuale

| Voce | Stato |
|---|---|
| Ultimo rilascio | **v0.29** – [Gioca su GitHub Pages](https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v29/) (12/12/2026; vedi §6) |
| Versioni precedenti | **[Decisione del Founder, 11/12/2026]** Online resta solo l'ultima versione: le v0.7–v0.12 sono state tolte dal sito con la v0.14, le v0.13 e v0.14 con la v0.15, la v0.15 con la v0.16, la v0.16 con la v0.17, la v0.17 con la v0.18, la v0.18 con la v0.19, la v0.19 con la v0.20, la v0.20 con la v0.21, la v0.21 con la v0.22, la v0.22 con la v0.23, la v0.23 con la v0.24, la v0.24 con la v0.25, la v0.25 con la v0.26, la v0.26 con la v0.27 la v0.27 con la v0.28 e la v0.28 con la v0.29. Restano tutte nella cronologia git (commit e PR in §6), ma i loro link non rispondono più. |
| Personaggi giocabili | 21: Jurgi, Brollo, AB, Sponchia, Bozzo, Melons, GU, Marcy, Chine, Mihalich, Gian, Phil, Cippo, Edo Ar, Edo Ba, Lollo, DSCOVER, Simo, Paolo, Nosky, Carbonari |
| Campi | 6 + «Casuale» |
| Modalità | Giocatore contro CPU, con difficoltà FACILE / MEDIO / DIFFICILE scelta dal titolo |

**Verifica v0.11 (11/12/2026, circa 17:46 UTC-4):** il sito serve la pagina, gli script e il ritratto corretto di Brollo. La v0.10 resta raggiungibile.

**Verifica v0.10 (11/12/2026, circa 17:41 UTC-4):** il sito serve la pagina, gli script e i ritratti di Bozzo e AB. La v0.9 resta raggiungibile.

**Verifica v0.9 (11/12/2026, circa 17:22 UTC-4):** verificati su GitHub Pages titolo, script e ritratto di Jurgi; anche la v0.8 resta raggiungibile.

**Verifica v0.8 (11/12/2026, circa 17:18 UTC-4):** GitHub Pages serve la pagina, gli script e gli sprite di GU verificati; anche la v0.7 è ancora raggiungibile.

**Verifica v0.7 (11/12/2026, circa 17:03 UTC-4):** la v0.7 su GitHub Pages serve il titolo corretto e i file HTML, JavaScript e ritratto di GU corrispondono a quelli testati e pubblicati. Il controllo delle 16:04 precedeva l'uscita della v0.7 e la rimozione delle vecchie versioni dal sito (PR #18).

---

## 3. Roster

Statistiche da 1 a 5: **Vel** velocità, **Pot** potenza, **Por** portata, **Res** resistenza. Valori presi dal codice (`CHARS` in `game.js`). Punti vita (PS) = 100 + Res × 10.

| # | Nome reale | Nome nel gioco | Ruolo mostrato | Vel | Pot | Por | Res | PS |
|---|---|---|---|---|---|---|---|---|
| 8 | Jurgen Kozdhima (capitano) | **JURGI** | Capitano, tiratore ad arco | 3 | 3 | 4 | 2 | 120 |
| 30 | Alberto Brollo | **BROLLO** | Veterano, esperienza | 2 | 3 | 3 | 3 | 130 |
| 9 | Abdoul Seck | **AB** | Velocista potente | 5 | 4 | 3 | 2 | 120 |
| 77 | Alessandro Sponchia (ALE) | **SPONCHIA** | Difensore e rimbalzista | 3 | 4 | 4 | 4 | 140 |
| 91 | Sean Bozzo | **BOZZO** | Veterano, esperienza e fisico | 2 | 4 | 3 | 4 | 140 |
| 5 | Manuel Meloni | **MELONS** | Infiltrato veloce | 5 | 2 | 2 | 2 | 120 |
| 32 | GU | **GU** | Tiratore tecnico | 3 | 3 | 5 | 4 | 140 |
| 11 | MARCY | **MARCY** | Vice capitano, lettura di gioco (dalla v0.12) | 3 | 3 | 4 | 3 | 130 |
| 23 | CHINE | **CHINE** | Pressione difensiva (dalla v0.13) | 4 | 3 | 3 | 3 | 130 |
| 19 | Marco Mihalich | **MIHALICH** | Picchiatore, rissoso generoso (dalla v0.16) | 3 | 4 | 3 | 3 | 130 |
| 13 | Gianmario Iadicicco | **GIAN** | Regista, passaggi filtranti (dalla v0.16) | 4 | 3 | 4 | 2 | 120 |
| 22 | PHIL | **PHIL** | Tiratore (dalla v0.18) | 4 | 3 | 4 | 3 | 130 |
| 24 | CIPPO | **CIPPO** | Ninja, inventiva (dalla v0.19) | 4 | 3 | 4 | 4 | 140 |
| 2 | EDO | **EDO AR** | Toro, fisico imponente (dalla v0.21) | 3 | 3 | 3 | 4 | 140 |
| 1 | EDO BA | **EDO BA** | Tiratore, tecnica e leggerezza (dalla v0.22) | 4 | 3 | 3 | 3 | 130 |
| 20 | LOLLO | **Lorenzo Grava** | Regista, regia e palleggio (dalla v0.23) | 4 | 3 | 3 | 3 | 130 |
| 7 | DSCOVER | **Diego Secchieri** | Tiratore, efficace da freddo (dalla v0.24) | 3 | 3 | 4 | 3 | 130 |
| 14 | SIMO | **Simone Rizzo** | Esplosività e palleggio (dalla v0.25) | 4 | 3 | 3 | 3 | 130 |
| 33 | PAOLO | **Paolo Zorzi** | Maratoneta, resistenza e corsa (dalla v0.26) | 4 | 3 | 3 | 4 | 140 |
| 4 | NOSKY | **Gianluca Baldan** | Controllore, tempo e distanza (dalla v0.27) | 4 | 3 | 4 | 3 | 130 |
| 17 | CARBONARI | **Amos Carbonari** | Tecnica e furore (dalla v0.27) | 3 | 4 | 3 | 3 | 130 |

Note sui nomi:
- **BROLLO**: nel piano di gioco il suo soprannome era «BERTO»; nel gioco è «BROLLO».
- **MELONS**: nel piano era scritto «MELLONS»; **[Decisione del Founder]** «Chiamalo melons» (con una sola L).
- Alcune statistiche nel gioco differiscono dal piano v0.2 (es. Jurgi Por 5 → 4 nel gioco, AB Por 2 → 3 nel gioco): valgono quelle del gioco.

### 3.1 Mosse per personaggio (v0.18)

**JURGI (#8)**
- Attacco base: «Braccio Lungo».
- SPECIALE: **Parabola Alta** – tiro ad arco alto che cade sulla testa dell'avversario. → + SPECIALE: **Parabola Tesa** – tiro teso e veloce in linea retta.
- SUPER: **Gancio del Capitano** in v0.9 (nelle versioni precedenti **Spallata e Gancio**). La nuova introduzione mostra a tutto schermo il ritratto pixel art di Jurgi e il titolo della mossa. La sequenza resta quella del post basso: si mette **di spalle** all'avversario, fa **3 palleggi**, **2 spallate all'indietro** (5 + 5), si **gira** e tira un **gancio** con il pallone che cade sulla testa dell'avversario (20).
- Limite noto: la posa «di spalle» è lo sprite di profilo specchiato, non una vera vista di schiena.

**BROLLO (#30)**
- Attacco base: «Colpo Esperto».
- SPECIALE: **Esperienza** – contrattacco: per una breve finestra para il colpo in arrivo e risponde (13 da vicino, passaggio da 10 da lontano). → + SPECIALE: **Passaggio del Veterano** – passaggio lento e guidato.
- SUPER: **Colpo visionario** dalla v0.11 (prima **Scatto e alle Spalle**). Il nuovo ritratto di Brollo e il titolo appaiono prima della sequenza invariata: si trasforma «incazzato» (circa 0,8 s, tempo fermo, aura rossa e fiamme, invulnerabile), scatta, sparisce, **riappare più distante dietro l'avversario** (circa 92 px) e lancia il pallone come **onda energetica** (22).
- v0.7: danni ×1,02 (piccola spinta: nella v0.6 era al 37,1% di vittorie).

**AB (#9)**
- Attacco base: «Colpo Rapido».
- SPECIALE: **Contropiede Fulmine** – scatto rapidissimo in avanti che travolge (12). In aria, SPECIALE: **Schiacciata Potente** – schiacciata verso il basso (13).
- SUPER: **Schiacciata in Testa** – salta altissimo e schiaccia il pallone sulla testa dell'avversario (24). Nella v0.5: apice del salto abbassato, pallone allineato a quello dello sprite. Dalla v0.10 si apre con il ritratto di AB e «Ti schiaccio in testa!».

**SPONCHIA (#77, ALE)**
- Attacco base: «Braccia Lunghe».
- SPECIALE: **Muro Difensivo** – respinge i proiettili in arrivo. In aria, SPECIALE: **Rimbalzo** – colpo in caduta (9 + 11).
- SUPER: **Sguardo Seducente** (dalla v0.4; prima «Bacio Volante») – posa seducente → **cut-in a tutto schermo di circa 1 s con la gigantografia della faccia**, nome della mossa e cuoricini → **bacio volante** (25; dalla v0.6 era 28). A segno: danno e stordimento con cuoricini sopra la testa dell'avversario.

**BOZZO (#91, Sean)**
- v0.14: danni dei colpi ×0,96 (era al 63,8% di vittorie a livello medio nella v0.13). Mosse, portata e Super invariate.
- Attacco base: «Colpo Solido».
- SPECIALE: **Fisico in Area** – zona attorno a sé che spinge via e colpisce chi si avvicina (8). In v0.10 il raggio orizzontale e la relativa aura visiva passano da 48 a 56 pixel logici (+17% circa); altezza, danno e durata invariati. → + SPECIALE: **Esperienza in Area** – colpo in avanzamento (13), invariato.
- SUPER: **Stoppata** (v0.5) – dalla v0.10 si apre con il ritratto di Bozzo e «Ti inchiodo a terra!». Poi **è l'avversario a tirare**; Sean salta e **stoppa** il tiro, poi il pallone viene **ricacciato addosso all'avversario** (24).

**MELONS (#5, Manuel)**
- Attacco base: «Colpo Corto».
- SPECIALE: **Back-door** – teletrasporto **alle spalle** dell'avversario con un colpo rapido.
  - v0.6: danno 8, **non parabile**, nessun tempo di ricarica.
  - v0.7: **ricarica di 4 s**, **preavviso** con fumo, ricomparsa vulnerabile, colpo **parabile** (vedi sezione 4.4).
- SUPER: **BACK DOOR** – **cut-in a tutto schermo** (~1 s) con la **gigantografia del volto** di Melons e la scritta grande **BACK DOOR**, nello stile del cut-in di Sponchia ma in rosso → **5 teletrasporti** alternati dietro/davanti all'avversario, con immagine residua e scia (l'ultimo dietro) → il **passaggio** entra da fuori schermo **alle spalle** di Melons → **ricezione con le mani in alto** → **tiro in testa** con il pallone proporzionato. Durante la sequenza Melons è invulnerabile. Danno base 26, moltiplicato per il coefficiente di potenza del personaggio.
- Variante prevista dal piano e **non implementata**: → + SPECIALE «Taglio».
- **[Decisione del Founder]** La gigantografia del cut-in «BACK DOOR» va bene e **non va cambiata**; è lo **sprite piccolo in campo** che somigliava poco a Manuel. Nella v0.7 sono stati rifatti solo gli sprite in campo.

**GU (#32)**
- Attacco base: «Colpo Corto».
- SPECIALE: **Doppia Mini-tripla** – due tiri alti rapidi in sequenza, mirati alla testa al momento del rilascio. Il colpo conta in discesa ed è parabile in piedi. **Ricarica di 4 s di gioco (240 frame attivi)** dall'avvio della mossa; su telefono il pulsante mostra un conto alla rovescia. Durante la ricarica, un nuovo tocco non fa partire la Speciale né consuma barra.
- SUPER: **Tripla Catapulta** – schermata a tutto schermo con il ritratto pixel art e **«Adesso tiro da tre!»**; GU carica il pallone dietro la testa e lo lancia con un arco molto alto. Il pallone rompe il muro e sono i mattoni a colpire una sola volta l'avversario nella zona di caduta. Si può schivare uscendo dalla zona oppure parare in piedi. La Super resta disponibile durante la ricarica della Speciale se la barra è piena.

---

**MARCY (#11, dalla v0.12)**
- Attacchi normali e difese come il resto del roster: pugno A, calcio B, sgambetto con ↓ + A/B, colpo volante con A/B in aria e guardia alta/bassa.
- v0.14: **Doppia Stampellata** resa più lenta e corta (colpi ai frame 9 e 20 invece di 7 e 17, danni 5+6 invece di 6+7, portata 38/43 invece di 40/47). La Super non cambia: la lavagnetta continua a seguire la testa e colpisce una volta (25 danni totali circa).
- SPECIALE: **Doppia Stampellata** – due colpi ravvicinati parabili. Dalla v0.13 una sola stampella compare nella mano e rimane impugnata in entrambi i colpi. Usa le regole comuni della barra della Super, senza una ricarica extra.
- SUPER: **Schema del Vice** – a barra piena si apre la gigantografia; Marcy porta in campo la lavagna, disegna in rapida sequenza cerchi, una croce e una freccia, poi lascia cadere la lavagna sulla testa dell'avversario. In v0.12 l'area di caduta è fissa e il colpo è evitabile. Dalla v0.13 la lavagnetta segue la testa dell'avversario fino a un singolo impatto garantito a round attivo, anche contro spostamento, salto o parata.

---

**CHINE (#23, dalla v0.13)**
- v0.15: aspetto rifatto sulla foto inviata dal Founder (Andrea Chinellato): fisico più asciutto, simile a quello di Melons, capelli castano scuro mossi, barba corta, sorriso. La gigantografia della Super resta quella della v0.14 (decisione del Founder). Mosse e danni invariati rispetto alla v0.14.
- v0.16: **[Richiesta del Founder]** «il pallone della sua special non si vede più e poi ogni tanto cambia faccia o diventa più piccolo su determinate mosse». Il pallone di Palleggio e Spallata è disegnato più avanti e rimbalza più in alto (prima restava sovrapposto alle gambe) e resta in mano durante la spallata. Calcio, accovacciato, sgambetto, calcio volante, corsa, guardia, colpito e K.O. riportati alla dimensione della testa dell'idle (prima erano dal 5% al 18% più piccoli). Gigantografia della Super invariata.
- Attacchi normali e difese comuni: pugno, calcio, sgambetto, calcio volante e guardia alta/bassa, con pose distinte in entrambe le direzioni.
- v0.14: **Palleggio e Spallata** molto più rapida: la corsa dura 8 frame invece di 17, mossa totale 25 frame invece di 36, spallata 15 danni invece di 13, portata 52 invece di 44. Causa del problema in v0.13: la mossa partiva troppo tardi, la CPU la parava (45% a livello medio) e Chine perdeva quasi ogni scontro. Super «Pressing alto» invariata (25 danni).
- SPECIALE: **Palleggio e Spallata** – avanza con due palleggi rapidi e chiude con una spallata parabile. Si usa la barra comune delle Speciali.
- SUPER: **Pressing alto** – ritratto a tutto schermo, poi due copie in posizione bassa di difesa ruotano attorno all'avversario; tre finestre di danno se resta a portata. La Super consuma la barra piena.

---

**MIHALICH (#19, Marco Mihalich, dalla v0.16)**
- **[Richiesta del Founder]** «mihailich ha la super mossa è “rissoso” e tira raffica di pugni, la speciale è lancio della palla in testa e testata all'avversari».
- Attacchi normali e difese comuni (A, B, ↓ + A/B, salto + A/B, guardia alta e bassa) con gli stessi tempi e danni base del roster.
- SPECIALE: **Lancio e Testata** – lancia il pallone dritto alla testa (4 danni base; si evita abbassandosi), poi corre e chiude con una testata (6 base, parabile). Se il pallone viene parato o va a vuoto la carica non parte. Barra: +22% se il primo esito va a segno, −15% se parata o a vuoto.
- SUPER: **RISSOSO** – gigantografia a tutto schermo con la scritta «RISSOSO», poi scatto verso l'avversario e raffica di 8 pugni alternati (7 × 3 + 4 che lo atterra): 25 danni in totale, non parabile. Se l'avversario è troppo lontano (oltre circa 160 px) lo scatto va a vuoto.

---

**GIAN (#13, Gianmario Iadicicco, dalla v0.16)**
- **[Richiesta del Founder]** «Per Gian la super mossa è “facciamo un controllino” e investe l'avversario con una barca della guardia di finanza. La speciale è un passaggio filtrante con rimbalzo a terra e colpo sull'avversario».
- Attacchi normali e difese comuni con gli stessi tempi e danni base del roster.
- SPECIALE: **Passaggio filtrante** – passaggio a due mani che rimbalza una volta a terra e colpisce l'avversario (10 danni base, parabile). Barra comune +22% / −15%.
- SUPER: **FACCIAMO UN CONTROLLINO** – gigantografia con il nome della mossa, poi la motovedetta grigia della Guardia di Finanza con fascia verde-gialla, scritta leggibile e creste di schiuma. Da v0.17 Gian sale alla guida e indica l'avversario; la barca avanza a 5,4 unità per fotogramma invece di 9 (−40%). Il colpo è singolo e non parabile (24 danni base, 25 effettivi nel collaudo); resta schivabile saltando.
- **[Richiesta del Founder]** gigantografia nella Super per entrambi.

---

**PHIL (#22, dalla v0.18)**
- Attacchi normali, salto, parate e guardie come nel resto del roster, con pose dedicate.
- SPECIALE: **Doppia Tripla a Sorpresa**. Teletrasporto dietro al rivale, a 71 unità se c'è spazio, con arrivo più vicino o dall'altro lato in un angolo stretto per non uscire dal campo. Due mini-triple parabili da 5 danni base. Cooldown 4 secondi di azione (240 fotogrammi), con conto alla rovescia sul pulsante touch; barra comune +22/−15.
- SUPER: **Fadeaway da Tre**. Gigantografia di Phil, salto con tiro all'indietro, canestro che si materializza sopra il rivale, parabola e passaggio nella retina, poi il pallone scende in verticale a 28 unità per fotogramma. Un solo colpo (24 danni base; 25 misurati in prova), consuma barra piena.

---

**CIPPO (#24, dalla v0.19)**
- Attacchi normali e difese comuni; pose destre e sinistre.
- SPECIALE: **Scatto Ninja**. Scende a terra, si dà lo slancio con le mani, ricade sui piedi e tira una pallonata parabile.
- SUPER: **Raffica No Look**. Barra piena e gigantografia, poi volta le spalle all'avversario e lancia cinque palloni sopra la testa nel verso opposto al busto. Danno verificato contro bersaglio fermo: 25 se entrano tutti.

---

**EDO AR (#2, dalla v0.21)**
- Attacchi base, parate e difese comuni nelle due direzioni.
- SPECIALE: **Carica del Toro**. La testa si trasforma in quella di un toro, due scalciate, poi scatto in avanti con un singolo colpo parabile. Regole comuni della barra Speciale.
- SUPER: **Antiparabola**. Gigantografia, tripla in diagonale senza arco, due torri gemelle di pietra inventate del palazzetto si sbriciolano in pixel. Un solo impatto se il rivale resta nella zona (25 PS misurati); barra piena necessaria.

---

**EDO BA (#1, dalla v0.22)**
- Attacchi normali, parate e difese comuni nei due versi.
- SPECIALE: **Doppia Sospensione**. Resta sospeso in aria per 27 fotogrammi attivi; rilascia due palloni prima di scendere. Due colpi parabili, 6 danni ciascuno nel collaudo.
- SUPER: **Big Labbroni**. Gigantografia con labbra caricaturali, poi un bacio gigante a proiettile. Consuma barra piena, 25 danni in prova.

---

**LOLLO (#20, dalla v0.23)**

- **Speciale: Penetrazione Lampo.** Sei palleggi rapidi con alternanza di mano e accelerazione in avanti. Fino a tre impatti da 4 + 4 + 6; la guardia può fermarli.
- **Super: Dribbling da Papere.** Gigantografia di Lollo e crossover davanti al rivale. Sequenza ravvicinata da 6 + 6 + 13: se il finale entra, il rivale è stordito e tre paperelle gli girano sopra la testa. Se para, niente stordimento.
- Pose dedicate in entrambi i versi, attacchi normali a terra e in salto, guardia alta e bassa.

**Lollo: correzione v0.24.** Penetrazione Lampo ha una sola posa di corsa, sei palleggi bassi davanti e una scia di avanzamento. Dribbling da Papere segue una breve entrata, poi Lollo tiene fermi i piedi durante i crossover sul posto. Se è a portata da terra, l'avversario viene stordito al primo colpo anche in guardia: orbitano tre paperelle grandi con la scritta «CONFUSO!». La sequenza fa 6 + 6 + 14 danni; a distanza non aggancia.

**DSCOVER (#7, dalla v0.24)**

- **Speciale: Selfie di Spalle.** Si gira dalla parte opposta all'avversario, allunga il bastone e scatta. La foto disegnata dal gioco mostra entrambi quando il rivale è nell'inquadratura; il flash a portata infligge 11 danni ed è parabile. Ricarica di **4 secondi di combattimento** con indicatore touch; nessun accesso alla fotocamera.
- **Super: Tiro da Freddo.** Gigantografia, corpo interamente di ghiaccio e tre palloni con scia gelata che mirano alla testa (8 + 8 + 9 danni contro un rivale fermo). Le tre traiettorie sono parabili alte o evitabili.
- Attacchi a terra e in salto e guardie alte e basse in entrambi i versi.

**SIMO (#14, dalla v0.25)**

- **Speciale: Arresto e Tiro.** Testa bassa, quattro palleggi forti, arresto a due piedi prima del tiro. Da fermo rilascia un solo pallone parabile (13 danni a segno).
- **Super: Provocazione.** Gigantografia dallo sguardo provocatorio, teletrasporto sul lato alle spalle, mani a megafono con «EHI!» e «TI SEI PERSO?», poi una pallonata alta (26 danni, parabile in piedi). In angolo la coppia si riposiziona di quanto serve per lasciare spazio dietro.
- Attacchi a terra e in aria e guardie in entrambi i versi. Joystick arcade e gli altri 17 fighter invariati.

**Simo: revisione v0.26.** La penetrazione a testa bassa di Arresto e Tiro può colpire una sola volta (3 danni, parabili) prima dell'arresto. Se Simo viene fermato, l'urto già riuscito resta valido. Il tiro rimane da 13 danni; massimo 16 complessivi, con un solo guadagno di barra per Speciale. La Super non cambia.

**PAOLO (#33, dalla v0.26)**

- **Speciale: Doppio Passaggio.** Una copia si materializza dall'altra parte del rivale. Paolo passa alla copia, che accoglie e rimanda la palla: due traiettorie opposte, 6 danni ciascuna, parabili cambiando il lato della guardia. Conto alla rovescia touch di 4 secondi di combattimento (240 fotogrammi).
- **Super: 42km.** Gigantografia, blocchi di partenza e corsia di pista. Paolo scatta in tre tratti, attraversa il rivale alternando verso e segnala 1/3, 2/3 e 3/3. Ogni attraversamento a segno fa 8 danni (massimo 24); prova anche sui due bordi.
- Attacchi normali a terra e in salto e guardia nei due versi. Joystick arcade intatto.

**NOSKY (#4, dalla v0.27)**

- **Speciale: Scatto e Tiro.** Scatto all'indietro tenendo la palla sopra la testa, poi un solo tiro parabile da 13 danni.
- **Super: Sveglia alle 5:00.** La gigantografia anticipa una grande sveglia sopra il rivale, con suono e paralisi effettiva. Nosky appare dietro al bersaglio in divisa da controllore e cappello, dice «Passaporto, prego» e apre il libretto. La sveglia infligge un solo danno da 25 alla chiusura. Fuori portata il personaggio non viene paralizzato.

**CARBONARI (#17, dalla v0.27)**

- **Speciale: Blocco in Testa.** Blocca con la mano alzata un pallone in discesa e lo devia verso la testa (13 danni effettivi, parabile in piedi).
- **Super: Quale schema?** Gigantografia, pausa di pensiero a metà campo, trasformazione rossa con aura di furia, presa ravvicinata e lancio fisico sopra l'inquadratura (27 danni). Il bersaglio ridiscende e si rialza normalmente.
- Entrambi hanno attacchi normali a terra e in aria e guardie nei due versi. Il joystick arcade è invariato.

**Correzioni dalla v0.28**

- **Marcy: Addetto ai Rooster.** La Super sostituisce lo Schema del Vice. Gigantografia da cowboy come nella prima anteprima; cappello più piccolo nello sprite di combattimento. La frusta apre tre gabbie sul lato sinistro dello schermo, indipendentemente da dove sta Marcy, e non colpisce il rivale. Sei galli con sprite realistici partono a coppie e corrono verso il rivale, un impatto parabile da 8 per gabbia (massimo 24). La Doppia Stampellata, con una sola stampella impugnata, resta invariata.
- **Nosky: Scatto e Tiro.** La mossa resta invariata ma ricarica in 4 secondi di combattimento (240 fotogrammi) con indicatore touch. La Super resta invariata.
- **Amos/Carbonari: Tabellone in Testa.** Salta e ferma il pallone contro il tabellone; si formano crepe e il tabellone si spezza. Il frammento grande cade fisicamente e può colpire alto per 13 danni effettivi; la palla che rimbalza non causa danni. La Speciale ricarica in 4 secondi con indicatore touch; la Super non cambia.

## 4. Controlli e meccaniche

### 4.1 Controlli

**Telefono in orizzontale**
- **Joystick arcade** a sinistra: su/giù per salto e posizione bassa; diagonali alte per saltare avanti o indietro, diagonali basse per scivolare. La scivolata all’indietro mantiene la guardia bassa. Il joystick torna neutro al rilascio.
- **4 pulsanti a rombo** a destra, da circa 68 px: **A** (pugno), **B** (calcio), **SPECIALE**, **SUPER**. Multitouch con il controllo direzionale, anche per attacchi bassi e in salto.
- In verticale compare «RUOTA IL TELEFONO».
- Pulsanti per musica e muto; sullo schermo del titolo c'è anche «SCHERMO INTERO».

**PC (tastiera)**
- Frecce per muoversi (indietro = guardia, giù = accovacciato, su = salto).
- **A** = A (pugno), **S** = B (calcio), **D** = speciale, **F** = super (in alternativa J, K, L, ;).
- **Invio** conferma, **M** musica, **N** muto. Nella scelta del campo: frecce + Invio.

### 4.2 Attacchi normali

- **A** = pugno (danno base 7), **B** = calcio (10).
- **↓ + A/B** = sgambetto basso (si para solo accovacciati).
- **In salto + A/B** = colpo volante (si para solo in piedi).
- I personaggi con Vel ≥ 5 (AB, Melons) hanno attacchi leggermente più rapidi.

### 4.3 Parata

- Si para **tenendo indietro**, cioè la direzione opposta all'avversario; **giù + indietro** = parata bassa.
- La parata annulla il danno dei colpi normali; i proiettili parati fanno un piccolo danno residuo (circa 15%).
- Molte super sono **non parabili**.
- **Back-door di Melons (v0.7):** il colpo arriva **da dietro**. Si para come sempre tenendo la direzione opposta all'attaccante, quindi **dopo che Melons è comparso dietro bisogna girarsi verso di lui** e tenere «indietro» rispetto alla nuova direzione.

### 4.4 Barra della super e mossa speciale

- La barra della super va da 0 a 100. Si riempie **colpendo** (l'attaccante guadagna circa 0,9 × danno) e **venendo colpiti** (circa 0,6 × danno); anche parare o essere parati dà poco. La **SUPER** si usa solo a barra piena e la svuota; a barra piena compare «SUPER!» e il pulsante si illumina.
- **[Richiesta del Founder, v0.6]** «la speciale consuma stamina per la super mossa se non va a segno e la genera se va segno». Implementato **per tutti i personaggi**, solo per la mossa **SPECIALE** (non per la super):
  - **A segno: +22%** di barra (sostituisce il guadagno normale di quel colpo).
  - **A vuoto, parata, interrotta o respinta: −15%**.
  - La barra non scende mai sotto 0 e non supera 100.
  - Contano come «a segno» anche l'ESPERIENZA di Brollo che contrattacca e il Muro Difensivo di Sponchia che respinge un tiro. I proiettili speciali contano quando colpiscono o spariscono.
  - Feedback: lampo **rosso** (consumo) o **giallo** (generazione) sulla barra, con il numero **−15% / +22%**, e suoni diversi.

### 4.5 Back-door di Melons nella v0.7

**[Richiesta del Founder]** «L'attacco speciale di Manuel è troppo forte non può teletrasportarsi sempre altrimenti non ci si può difendere o li diamo un tempo di ricarica o cambiamo». Scelta: tempo di ricarica + mossa più leggibile.

- **Ricarica di 4 s** (240 frame) dopo ogni uso. Sul telefono il pulsante SPECIALE è oscurato, mostra un riempimento circolare e i secondi rimanenti. Premerlo durante la ricarica non fa nulla e non cambia la barra. Anche la CPU rispetta la ricarica.
- **Preavviso** di 0,35 s (21 frame) prima di sparire: fumo ai piedi, triangolo giallo sopra la testa, suono breve. In questa fase Melons è vulnerabile.
- **Ricomparsa**: resta visibile e vulnerabile per 0,25 s (15 frame) prima del colpo.
- **Colpo parabile** (girandosi verso di lui). Se viene parata, Melons resta scoperto per circa 26 frame e perde il 15% di barra come le altre speciali mancate.
- **Muro**: se l'avversario è vicino al muro, Melons compare comunque dietro, più vicino (minimo 22 px); se non c'è spazio nemmeno per 22 px non si teletrasporta.
- **Compensazione di bilanciamento**: poiché la Back-door è più lenta e parabile, i danni di Melons sono stati aumentati con un moltiplicatore. Nella prima stesura della v0.7 il moltiplicatore era ×1,85 su **tutti** i colpi, super compresa (super salita a circa 47 danni). In rifinitura il moltiplicatore è passato a ×2,2 **solo sui colpi normali e sulla Back-door**, con la super esclusa e riportata a circa 25 danni. **Danni finali: super BACK DOOR 25 danni (esclusa dal moltiplicatore); colpi normali e Back-door ×2,2; Back-door danno base 14 = 30 danni a segno, parabile, ricarica 4 s.**

### 4.6 Round, livelli CPU e campi

- **Round al meglio di 3**, timer di **99 secondi** per round. In Sfida libera, a fine incontro puoi fare la rivincita, cambiare sfida o tornare al titolo.
- **Livelli CPU**: FACILE, MEDIO, DIFFICILE (pulsante «CPU: …» nel titolo). Cambiano tempi di reazione, frequenza di parata, aggressività e uso di speciali e super. Il bilanciamento si misura a livello **MEDIO**.
- **Campi**: Palazzetto, Isola tropicale, Vulcano, Luna, Ghiacciaio, Venezia e, dalla v0.29, **Bar dei cinesi da Paolo**. Le miniature includono **Casuale**.
- **Sfida libera** (v0.29): scegli il tuo lottatore, un avversario CPU dal roster e il campo.
- **Arcade** (v0.29): scegli il tuo lottatore e affronti 7 avversari distinti, escluso il tuo, in 7 arene sorteggiate senza ripetizioni. Se perdi puoi riprovare lo stesso incontro; alla settima vittoria ottieni la coppa **Campionato CSI Silver**. Tornare al titolo interrompe il percorso. Il livello CPU si sceglie prima di iniziare.
- Parametri URL per i test: `index.html?auto=1&speed=20&p1=0&p2=5&cpu=1` (CPU contro CPU), `?field=N` (0 = Palazzetto … 5 = Venezia, 6 = Bar da Paolo dalla v0.29).

---

## 5. Struttura tecnica

### 5.1 Dove si trova il progetto

Cartella di lavoro sulla macchina condivisa degli agenti: **`/home/box/progetto-picchiaduro/`** (non è nel repository GitHub; nel repository ci sono solo le cartelle pubblicate).

```
progetto-picchiaduro/
├── piano-gioco-v0.1.md          piano iniziale (21 personaggi, comandi da cabinato)
├── piano-gioco-v0.2.md          piano per telefono in orizzontale, 3 pulsanti
├── progetto/
│   └── PROGRESSI.md             questo file (da pubblicare in progetto/ nel repo)
├── per-pages/
│   └── pacinotti-fighters-v01 … v07/   cartelle pronte per GitHub Pages
└── tappa1/                      sorgenti di lavoro (versione corrente)
    ├── LEGGIMI.md               note tecniche, aggiornate alla v0.7
    ├── index.html, game.js, manifest.webmanifest, icons/
    ├── pacinotti-fighters-vXX.html     file unico autosufficiente per versione
    ├── screenshot/, screenshot-v02 … screenshot-v07/
    ├── assets/
    │   ├── raw/<id>.jpg         fogli con 6 pose: idle, camminata, attacco, speciale, colpito, KO
    │   ├── raw2/<id>.jpg        fogli con 5 pose: calcio, guardia, accovacciato, sgambetto, calcio in salto
    │   ├── raw3/<id>.jpg        pose dedicate alle super (Jurgi 4, Brollo 5, AB 4, Bozzo 4, Sponchia 3 + cuore, Melons 4)
    │   ├── raw3/sponchia_faccia.jpg, raw3/melons_faccia.jpg   gigantografie dei cut-in
    │   ├── raw*/puliti/         copie ritoccate dei fogli (numeri estranei tolti, ecc.)
    │   ├── raw/melons_foto.jpg  foto di riferimento di Manuel
    │   ├── raw3/campi/*.jpg     sfondi originali dei campi
    │   ├── sprites/<id>.png, <id>_sx.png, *_faccia.png   fogli finali
    │   ├── sprites.js           metadati degli sprite (window.PF_SPRITES)
    │   ├── campi/*.webp, campi.js
    └── tools/
        ├── importa_sprite.py    importa i fogli, toglie il magenta, crea sprite e _sx
        ├── anteprima_sx.py      anteprima per controllare i numeri a sinistra
        ├── importa_campi.py     converte gli sfondi in WebP
        ├── prepara_uscite.py    crea la cartella per Pages e il file unico
        └── test/                sim.js, test-v02.js … test-v07.js
```

File del gioco pubblicato: `index.html` + `game.js` + `assets/sprites.js` + `assets/campi.js` + `assets/sprites/*.png` + `assets/campi/*.webp` + `manifest.webmanifest` + `icons/`. Solo percorsi relativi. Le cartelle `assets/raw*` **non** vengono pubblicate.

### 5.2 Motore

- Risoluzione logica minima 384×216, passo fisso a 60 fps, arena larga 520 px.
- Sprite disegnati a 2× e ridotti a metà (`SPR_K = 0.5`).
- Il gioco espone l'oggetto `PF` per i test (`PF.step`, `PF.sim`, `PF.pauseWhen`, `PF.CHARS`, …).

### 5.3 Pipeline degli sprite

1. I fogli originali sono immagini **1280×720** con sfondo **magenta (#E0007A)**; la tinta reale varia leggermente da foglio a foglio, quindi lo script campiona il colore dagli angoli. Si mettono in `assets/raw/<id>.jpg`, `assets/raw2/<id>.jpg`, `assets/raw3/<id>.jpg`.
2. `python3 tools/importa_sprite.py` (tutti) oppure `python3 tools/importa_sprite.py melons` (uno solo):
   - toglie lo sfondo (distanza di colore dal magenta campionato, pulizia dei bordi);
   - trova le figure, ritaglia, allinea ai piedi, porta a un'altezza comune;
   - salva `assets/sprites/<id>.png` e i fogli **specchiati `_sx.png`** per quando il personaggio guarda a sinistra, con i **numeri di maglia rimessi nel verso giusto** (per l'8 non serve);
   - scontorna le gigantografie (`*_faccia.png`) e rigenera `assets/sprites.js`.
   - Costanti utili nello script: `POSE3`, `REF3`, `AIR3` (pose in aria), `NUMERI_SRC3`, `pulisci_melons()` (ritocchi automatici di Melons).
   - Richiede Pillow e numpy.
3. I ritocchi manuali o automatici (cifre estranee, palloni nello sprite) finiscono in `assets/raw*/puliti/`; i fogli originali non vengono modificati.
4. `python3 tools/anteprima_sx.py <id>` crea un'anteprima per controllare i numeri a sinistra.
5. `python3 tools/importa_campi.py` converte `assets/raw3/campi/*.jpg` in `assets/campi/*.webp` (1024×576) + `assets/campi.js`.
6. Un personaggio senza sprite usa un segnaposto pixel (maglia + numero).

Ritocchi fatti su Melons: numeri 8 e 9 sostituiti con il **5**; pallone dello sprite di ricezione cancellato (si usa quello proporzionato disegnato dal codice); KO specchiato con la testa dal lato giusto; chroma key adattato al magenta del volto.

### 5.4 Test automatici

- **Test nel browser** (playwright-core + Chrome, serve un server statico): `node tools/test/test-v07.js <url-base> <cartella-screenshot>`. Test deterministici (il gioco si ferma e avanza a passi con `PF.step`) più tocchi veri simulati su telefono 844×390 e su PC. Ogni versione ha il suo file (`test-v02.js` … `test-v07.js`), che estende il precedente.
- **Bilanciamento**: `node tools/test/sim.js <url-base> <n> <livello> [out.json]` gioca tutte le coppie ordinate CPU contro CPU (`livello`: 0 facile, 1 medio, 2 difficile) e restituisce la percentuale di vittorie per personaggio.
- Ultimo esito registrato in `LEGGIMI.md` per la prima stesura della v0.7: **102 controlli superati, 0 falliti, 0 errori in console**. Esito della v0.7 rifinita: **103 controlli superati, 0 falliti, 0 errori in console** (tappa1 e per-pages).

### 5.5 Come si prepara e si pubblica una versione

1. Lavorare in `tappa1/`, aggiornare `VERSION` in `game.js` e il titolo in `index.html`.
2. Se cambiano gli sprite: `python3 tools/importa_sprite.py`.
3. Impostare `VER` in `tools/prepara_uscite.py` (es. `v07`) e lanciare `python3 tools/prepara_uscite.py`: crea `per-pages/pacinotti-fighters-vXX/` e il file unico `tappa1/pacinotti-fighters-vXX.html`. Le cartelle delle versioni precedenti non vengono toccate.
4. Lanciare i test sulla cartella `per-pages` e la simulazione di bilanciamento; salvare gli screenshot in `tappa1/screenshot-vXX/`.
5. Creare l'archivio: `tar -czf /workspace/pacinotti-fighters-vXX.tar.gz -C per-pages pacinotti-fighters-vXX`.
6. Pubblicare nel repository `JurgenK3/deb-level-27` tramite un agente cloud che estrae la cartella **accanto** alle versioni precedenti senza modificarle, apre una **Pull Request** e la unisce su `main`. GitHub Pages serve la radice del repository.
7. Verificare con `curl` che il link risponda **200** con il titolo giusto.
8. Mandare al Founder il link e alcuni screenshot da telefono.
9. **Aggiornare questo file** (storico in cima + sezioni interessate) e pubblicarlo in `progetto/PROGRESSI.md`.

Nota: `LEGGIMI.md` dice «Nulla è stato pubblicato: la pubblicazione spetta al Founder». Nella pratica le versioni v0.1–v0.6 sono state pubblicate su richiesta del Founder («Usa git per hostarlo come con il progetto precedente»).

---

## 6. Storico versioni

**[Decisione del Founder, 11/12/2026]** Con la v0.14 sono state tolte dal sito le versioni **v0.7–v0.12** (cartelle pacinotti-fighters-v07 … v12): resta online solo l'ultima versione. Il codice di tutte le versioni resta nella cronologia git. Dove la tabella riporta «rimossa dal sito» il link non risponde più.

Rilasci dell'11 e del 12 dicembre 2026. Orari in ora di Santo Domingo (UTC-4): per i primi rilasci, unione della PR; per i più recenti, verifica online indicativa.

| Versione | Link | PR / commit | Pubblicata (UTC-4) |
|---|---|---|---|
| v0.1 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v01/ (rimossa dal sito) | #11 | 09:30 |
| v0.2 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v02/ (rimossa dal sito) | #12 | 10:06 |
| v0.3 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v03/ (rimossa dal sito) | #13 | 11:11 |
| v0.4 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v04/ (rimossa dal sito) | #14 | 11:38 |
| v0.5 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v05/ (rimossa dal sito) | #15 | 12:25 |
| v0.6 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v06/ (rimossa dal sito) | #16 | 13:13 |
| v0.7 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v07/ (rimossa dal sito) | #17 | 11/12/2026 |
| v0.8 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v08/ (rimossa dal sito) | [f0e3a19](https://github.com/JurgenK3/deb-level-27/commit/f0e3a1979a9caaab3629215688329a17081b311a) | 17:18 |
| v0.9 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v09/ (rimossa dal sito) | [3e9aac0](https://github.com/JurgenK3/deb-level-27/commit/3e9aac090913089b17848b05298dea439c5eb8db) | 17:22 |
| v0.10 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v10/ (rimossa dal sito) | [69822a0](https://github.com/JurgenK3/deb-level-27/commit/69822a022f1af686ebd27fc8184219054f19eb36) | ~17:41 |
| v0.11 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v11/ (rimossa dal sito) | [c826c6b](https://github.com/JurgenK3/deb-level-27/commit/c826c6b8d4d0e1c266657778824dba7011f002d2) | ~17:46 |
| v0.12 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v12/ (rimossa dal sito) | [e95d18a](https://github.com/JurgenK3/deb-level-27/commit/e95d18ae939c5ccf0c977df68f30a04e791c2454) | ~18:00 |
| v0.13 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v13/ | [bf587e7](https://github.com/JurgenK3/deb-level-27/commit/bf587e7) | ~18:09 |
| v0.14 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v14/ | #19 | 11/12/2026 *(da completare alla pubblicazione)* |
| v0.15 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v15/ | #20 | 11/12/2026 *(da completare alla pubblicazione)* |
| v0.16 | Rimossa dal sito con la v0.17 | #21 | 11/12/2026 |
| v0.17 | Rimossa dal sito con la v0.18 | `9bb537b` | 12/12/2026 |
| v0.18 | Rimossa dal sito con la v0.19 | #22 | 12/12/2026 |
| v0.19 | Rimossa dal sito con la v0.20 | #23 | 12/12/2026 |
| v0.20 | Rimossa dal sito con la v0.21 | #24 | 12/12/2026 |
| v0.21 | Rimossa dal sito con la v0.22 | #25 | 12/12/2026 |
| v0.22 | Rimossa dal sito con la v0.23 | #26 | 12/12/2026 |
| v0.23 | Rimossa dal sito con la v0.24 | #27 | 12/12/2026 |
| v0.24 | Rimossa dal sito con la v0.25 | #28 | 12/12/2026 |
| v0.25 | Rimossa dal sito con la v0.26 | #29 | 12/12/2026 |
| v0.26 | Rimossa dal sito con la v0.27 | #30 | 12/12/2026 |
| v0.27 | Rimossa dal sito con la v0.28 | #31 | 12/12/2026 |
| v0.28 | Rimossa dal sito con la v0.29 | #32 | 12/12/2026 |
| v0.29 | https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v29/ | PR di pubblicazione con questo diario | 12/12/2026 |

### v0.1 – prima versione giocabile («tappa 1»)
- 5 personaggi: Jurgi, Brollo, AB, Sponchia, Bozzo. Un solo campo (Palazzetto).
- Telefono in orizzontale: croce a sinistra, pulsanti ATTACCO / SPECIALE / SUPER a destra. PC con tastiera.
- Sprite importati dai fogli su magenta. Nessun audio.
- Super iniziali dal piano (es. Jurgi «Tutto a Canestro», Brollo «Lezioni del Vecchio», AB «Velocità e Potenza», Sponchia «Stoppata e Rimbalzo», Bozzo «Il Vecchio Leone»).

### v0.2
- **Pugno e calcio separati**, **guardia visibile**, **sgambetto**, **calcio in salto**.
- **Audio sintetizzato** (WebAudio): effetti e musica, pulsanti musica/muto.
- Nuove super: Jurgi «Spallata e Gancio», Brollo «Scatto e alle Spalle», AB «Schiacciata in Testa», Bozzo «Stoppata in Testa».
- Numeri di maglia corretti quando il personaggio guarda a sinistra.
- Bilanciamento rifatto (nella v0.1 Brollo vinceva il 74,9% e Sponchia il 18,9%).

### v0.3
- **Pose dedicate per le 5 super**, con sequenze temporizzate.
- Brollo: **trasformazione «incazzato»** prima dello scatto alle spalle.
- Sponchia: nuova super **«Bacio Volante»** con **cut-in a tutto schermo e gigantografia della faccia**.
- Pulsanti rinominati **A e B** al posto di PUGNO/CALCIO.
- **5 campi nuovi** (Isola tropicale, Vulcano, Luna, Ghiacciaio, Venezia) + schermata di scelta del campo con «Casuale».

### v0.4
- **Pallone grande unico** nelle super con palla (Jurgi, AB, Bozzo), ben visibile su telefono.
- Jurgi: post basso con 2 palleggi, 2 spallate e gancio.
- Brollo: dopo il teletrasporto riappare più distante e lancia il pallone come **onda energetica**.
- Sponchia: super rinominata **«Sguardo Seducente»**.

### v0.5
- **[Richiesta del Founder]** «Il pallone è troppo grande deve essere proporzionato e i palleggi di Jurgi devono essere più chiari fatti dando la schiena all'avversario come un post basso vero, poi si gira e tira, fanne anche tre di palleggi».
- **[Richiesta del Founder]** «E proporziona il pallone anche sugli altri, quando Sean attiva la super mossa, l'avversario tira e Sean la stoppa».
- **Pallone proporzionato** ovunque: diametro 13 px invece di 24, circa la larghezza della testa.
- Jurgi: di spalle, 3 palleggi, 2 spallate all'indietro, giro e gancio.
- Bozzo «Stoppata»: l'avversario tira, Sean stoppa e il pallone gli torna addosso.
- AB: salto più basso, niente doppio pallone.

### v0.6
- **[Richiesta del Founder]** «Ora aggiungi il fighter Manuel, la super mossa è il back dor si teletrasporta più volte davanti e dietro l'avversario, poi riceve palla da dietro e tira in testa all'avversario»; poi «Chiamalo melons».
- **[Richiesta del Founder]** «Non assomiglia moltissimo a Manuel, fai in stile Sponchia la super mossa che si veda l'anteprima con scritto back door».
- **[Richiesta del Founder]** Speciale che consuma la barra della super se va a vuoto e la genera se va a segno.
- **Nuovo personaggio MELONS** (#5), speciale **Back-door** (8 danni, non parabile), super **BACK DOOR** con cut-in e 5 teletrasporti.
- **Speciale ↔ barra super** per tutti: +22% a segno, −15% a vuoto o parata.
- Selezione a 6 personaggi su telefono.
- Ritocchi di bilanciamento: Back-door da 10 a 8 danni, bacio di Sponchia da 28 a 25.

### v0.7 (in rifinitura, non pubblicata)
- **[Richiesta del Founder]** Back-door di Melons troppo forte e impossibile da difendere: introdotti ricarica di 4 s, preavviso, ricomparsa vulnerabile e colpo parabile (sezione 4.5).
- **[Richiesta del Founder]** «E Manuel assomiglia ancora poco»; poi «No la foto della super mossa con back door andava bene non cambiarla, è il personaggio piccolo che non va bene». Rifatti **solo gli sprite in campo** di Melons: più magro, carnagione chiara, viso lungo, capelli corti, barba corta con baffi, canotta bianca n. 5. Gigantografia del cut-in invariata.
- Brollo: danni ×1,02.
- Danni di Melons ritoccati per compensare la Back-door indebolita; super riportata a circa 25 danni. **Valori finali: super BACK DOOR 25 danni (esclusa dal moltiplicatore); colpi normali e Back-door ×2,2; Back-door danno base 14 = 30 danni a segno, parabile, ricarica 4 s.**
- **[Richiesta del Founder]** «Poi quando finisci sta versione mi crei una cartella con un file MD con tutto quello che è stato fatto fin ora e che manterrai aggiornato ogni volta. Perché voglio lavorare anche con GPT su questo progetto…». Questo file nasce da quella richiesta.

### v0.7 – aggiornamenti pubblicati l'11/12/2026

| Aggiornamento | Commit | Esito verificato |
|---|---|---|
| Ritocco di Melons | [ee439f4](https://github.com/JurgenK3/deb-level-27/commit/ee439f4c2be46b263599a34f4a82b4b0a6367019) | Ritoccati soltanto i due fogli sprite in campo, con capelli, sopracciglia e barba più vicini al volto. Verificate 15 pose nelle due direzioni; la gigantografia di «BACK DOOR» è rimasta identica. |
| Aggiunta di GU #32 | [61a625a](https://github.com/JurgenK3/deb-level-27/commit/61a625affbab00e6909358076578c30a72a4a446) | Settimo personaggio, selezionabile su telefono; introdotte Doppia Mini-tripla e Tripla Catapulta. |
| Ricarica e ritratto rivisto di GU | [100e442](https://github.com/JurgenK3/deb-level-27/commit/100e4427f0db6305c768f4bf31003acf2be2f3e1) | [Decisione del Founder] Ricarica come per Manuel; gigantografia ispirata allo stile di Manuel e Sponchia con «Adesso tiro da tre!». Ritratto rivisto sulla foto per sguardo, forma del viso e sorriso; il Founder ha approvato la pubblicazione. |

**Verifiche GPT:** rendering su canvas a 844×390, selezione touch simulata e mosse di GU da entrambi i lati. Controllati i due tiri su bersaglio fermo, la caduta dei mattoni dopo il crollo, il singolo colpo della Super, parata e schivata. Sulla rifinitura: 240 frame di ricarica, nessun nuovo tiro o consumo di barra prima della scadenza, Super utilizzabile durante la ricarica, testo e ritratto caricati; controllata anche la regressione di Manuel. L'aggiunta iniziale di GU ha superato 12 partite simulate CPU contro CPU come controllo di funzionamento, **non** come misura del bilanciamento. Non testato su un iPhone o Android reale.

### v0.8 – parità degli attacchi normali di GU

- Nella v0.7 il motore comune già rispondeva ad A/B a terra e in salto, ma per GU guardia, accovacciata, sgambetto e colpo volante riusavano altre pose. Nella v0.8 ciascuna ha un fotogramma dedicato. Pugno A, calcio B e relative collisioni restano quelli standard del roster.
- Aggiornato il foglio sprite di GU e aggiunto quello per il lato sinistro. Il ritratto della Super, la Doppia Mini-tripla, la ricarica a 4 secondi e la Tripla Catapulta sono invariati.
- **Verifica:** 84 prove con input touch simulato: 7 fighter × 2 direzioni × 6 combinazioni (pugno, calcio, sgambetto con A/B e volante con A/B). Per ogni prova verificati posa, danno e altezza del colpo. Controllati i due fogli GU, le pose distinte e la regressione delle sue due mosse. Prova su dispositivo fisico ancora da fare.

### v0.9 – Gancio del Capitano

- **[Decisione del Founder]** La Super di Jurgi si chiama «Gancio del Capitano» e inizia con la sua gigantografia pixel art, in stile Pacinotti Fighters. Menu di selezione e titolo durante il combattimento usano il nuovo nome.
- Nessun cambio a comandi, statistiche, risorse, tre palleggi, due spallate, giro o gancio. I ritratti di Sponchia, Melons e GU restano invariati.
- **Verifica:** introduzione, ritratto e scritta controllati nel canvas a 844×390. Confrontata con la v0.8 la sequenza di pose e dei tre colpi a segno, in entrambe le direzioni: stessi danni e stesso esito dopo l'introduzione. Non testato su telefono reale.

### v0.10 – Fisico in Area e introduzioni di Bozzo e AB

**[Decisione del Founder]** Pubblicazione approvata l'11/12/2026 alle 17:40 UTC-4, con link separato e senza modificare la v0.9.

- **[Decisione del Founder]** Aumentare moderatamente la portata della Speciale di Bozzo e aggiungere la sua gigantografia con «Ti inchiodo a terra!». La variante in avanzamento resta invariata; la Super si chiama ancora Stoppata.
- **[Decisione del Founder]** La Super «Schiacciata in Testa» di AB mostra la sua gigantografia e «Ti schiaccio in testa!». Mosse, comandi e sprite in campo non cambiano.
- **Verifica:** input touch simulato da entrambi i lati. Fisico in Area colpisce a 50 e 55 pixel, non a 56, produce un solo colpo e mostra un'aura coerente con il raggio. Esperienza in Area confrontata con v0.9. Controllati entrambi i ritratti con le frasi esatte, le pose e i danni delle due Super confrontati con v0.9. Prova su telefono reale ancora da fare.

### v0.11 – Colpo visionario di Brollo

**[Decisione del Founder]** Pubblicazione approvata l'11/12/2026 alle 17:43 UTC-4 su link separato dalla v0.10. Prima della pubblicazione rimosso il piccolo segno sulla fronte, senza cambiare il resto del ritratto.

- **[Decisione del Founder]** «Colpo visionario» è il nuovo nome della Super di Brollo, con la sua gigantografia pixel art a tutto schermo. Il nome è aggiornato anche nella selezione del fighter.
- Il ritratto si chiude prima della trasformazione originale. Scatto, riapparizione alle spalle e onda conservano comandi, pose, proprietà e danni della v0.10. Con Brollo tutti e sette i fighter hanno una schermata introduttiva per la Super.
- **Verifica:** titolo e ritratto renderizzati a 844×390; input touch simulato da entrambi i lati, stessa sequenza e stesso danno rispetto a v0.10. Controllati anche i sei ritratti già presenti. Prova su telefono reale ancora da fare.

### v0.12 – Marcy, il Vice

**[Decisione del Founder]** Pubblicazione approvata l'11/12/2026 alle 17:59 UTC-4, su link separato dalla v0.11.

- **[Decisione del Founder]** Nuovo personaggio con doppio colpo di stampelle e Super «Schema del Vice», con gigantografia, disegno rapido e lavagna in caduta. Nessun cambiamento alle mosse o alle statistiche dei sette fighter precedenti.
- **Verifica:** 96 attacchi normali con input touch simulato (8 fighter × 2 direzioni × 6 comandi), inclusi pugno, calcio, sgambetto e colpo volante; verificate le guardie di Marcy e le sue pose dedicate nei due fogli sprite. Testate Speciale a segno/parata/a vuoto, regole della barra, schermata della Super, disegno progressivo, impatto singolo e schivata. Prova su telefono fisico ancora da fare; bilanciamento a 8 non ancora misurato.

### v0.13 – Chine e rifinitura del Vice

**[Decisione del Founder]** Pubblicazione approvata l'11/12/2026 alle 18:09 UTC-4, su link separato dalla v0.12.

- **[Decisione del Founder]** Per Marcy una sola stampella deve materializzarsi impugnata e colpire due volte. La lavagnetta della Super segue il bersaglio e va a segno una volta anche contro movimento, salto o parata; danno base invariato.
- **[Decisione del Founder]** Aggiungere Chine #23 con Speciale di palleggio e spallata e Super «Pressing alto» con gigantesco ritratto e sdoppiamento in guardia bassa. Il gioco conserva le pose di difesa, gli attacchi a terra e in aria, il sistema di livello e la barra comuni al roster.
- **Verifica:** 108 attacchi normali mediante touch simulato (9 fighter × 2 direzioni × 6 comandi); separate le pose, verificata la guardia alta e bassa. Per Chine: avanzamento, palleggio, spallata, barra, due copie basse e tre impatti a distanza utile. Per Marcy: stesso ancoraggio della singola stampella nei due colpi; un solo impatto della lavagna contro avversario in movimento, salto, parata o invulnerabilità temporanea. Prove su telefono reale e bilanciamento a 9 ancora da fare.

### v0.14 – Riequilibrio di Chine, Marcy e Bozzo

**[Richiesta del Founder]** «Ok vai» alla proposta del CEO dopo il collaudo della v0.13. Pubblicazione: #19.

- **Collaudo della v0.13** (CEO, 12.240 partite CPU contro CPU a livello medio): Chine 3,4%, Marcy 70,7%, Bozzo 63,8%; gli altri tra 49,8% e 55,2%. Nessun errore in console, nessun file mancante, 60 fps.
- **Chine** (causa verificata): danni, hitbox e statistiche erano uguali agli altri, ma la Speciale partiva dopo 17 frame di corsa e la CPU la parava; senza Speciale scendeva allo 0,2%, quindi serviva renderla competitiva. Ora Palleggio e Spallata ha 8 frame di corsa (prima 17), durata 25 frame (prima 36), 15 danni (prima 13) e portata 52 (prima 44). Identità e Super «Pressing alto» (25 danni) invariate.
- **Marcy**: Doppia Stampellata più lenta e corta (frame 9 e 20 invece di 7 e 17; danni 5+6 invece di 6+7; portata 38/43 invece di 40/47). La Super «Schema del Vice» è invariata: la lavagnetta segue sempre il bersaglio, come deciso dal Founder nella v0.13.
- **Bozzo**: danni dei colpi ×0,96. Portata di Fisico in Area (56) e Super invariate.
- **Interfaccia**: nessun pulsante touch visibile durante i cut-in di Sponchia e Melons, come per gli altri sette.
- **Arte**: file sprite e ritratti **identici alla v0.13** (verificato con confronto dei file), compresa la gigantografia di Melons «BACK DOOR».
- **Melons a difficile (87%)**: tentato un alleggerimento dell'uso della Back-door da parte della CPU a livello difficile, senza effetto misurabile; modifica annullata. Resta da valutare (vedi TODO).
- **Verifica** (browser simulato 844×390, tocchi veri): 27 controlli superati su 28 (il controllo «schermata VS» fallisce solo per i tempi del test: la schermata VS dura meno di 400 ms, come nella v0.7); tutti e 9 i fighter selezionabili, combattimento, Speciale e Super lanciate; 0 errori in console, 0 file mancanti, 60 fps. Il test storico della v0.7 (Melons: ricarica 240 frame, preavviso, parata, Super a 25; audio; barra +22% / −15%) passa tutto, tranne 3 controlli che verificano la scritta «v0.7», il numero di personaggi (6) e la larghezza delle tessere. Prova su telefono reale ancora da fare.

### v0.15 – Chine ridisegnato sulla foto

**[Richiesta del Founder]** «Chine è più mingherlino, fallo meglio, ha più o meno il fisico di Manuel» e «E fagli meglio anche la faccia»; foto di riferimento inviata dal Founder l'11/12/2026. Pubblicazione: #20.

- **Sprite in campo**: rifatte tutte le 13 pose di Chine (idle, walk, attack, kick, guard, crouch, sweep, jumpkick, hit, ko, chineRun, chineShoulder; special usa lo stesso fotogramma di chineRun), più asciutte e con il volto della foto. Fogli generati su magenta, scontornati (bordi rosa ripuliti), portati alla stessa scala della v0.14 e montati in assets/sprites/chine.png; foglio sinistro chine_sx.png specchiato posa per posa con i numeri 23 rimessi nel verso giusto.
- **Ritratto della Super** «Pressing alto»: **[Decisione del Founder]** «La gigantografia della super non la cambiare»: chine_faccia.png resta identico alla v0.14.
- **Codice**: cambiano solo il blocco di Chine in assets/sprites.js (riquadri e ancore dei fotogrammi) e il numero di versione. Mosse, danni, hitbox e bilanciamento invariati; gli altri 8 personaggi hanno file identici alla v0.14 (compresi gli sprite e la gigantografia di Melons).
- **Privacy**: la foto di Chine e i fogli di lavoro restano solo sulla macchina degli agenti (cartella /workspace/v15/ref e /workspace/v15/gen), **non** nel repository pubblico.
- **[Decisione del Founder]** Con la v0.15 vanno tolte dal sito le cartelle pacinotti-fighters-v13 e pacinotti-fighters-v14: resta online solo l'ultima versione.
- **Verifica** (browser simulato 844×390, tocchi veri): 27 controlli su 28 (il controllo «schermata VS» fallisce solo per i tempi del test, come nella v0.14); 9 personaggi selezionabili, combattimento, Speciale e Super per tutti; 0 errori in console, 0 file mancanti, 60 fps. Test storico della v0.7: 100 superati, 3 falliti attesi (scritta «v0.7», 6 personaggi, larghezza tessere). Bilanciamento a livello medio (170 partite per coppia ordinata): Chine 49,1%, tutti tra 45,2% e 54,4%. Prova su telefono reale ancora da fare.

### v0.16 – Mihalich e Gian; Chine sistemato

**[Richiesta del Founder]** nuovi fighter Mihalich e Gian con le mosse descritte in §3.1 e «Per entrambi voglio la gigantografia per la super mossa»; **[Richiesta del Founder]** «Ricontrolla anche chine nella V.016 perché il pallone della sua special non si vede più e poi ogni tanto cambia faccia o diventa più piccolo su determinate mosse». Pubblicazione: #21.

- **Nuovi fighter**: MIHALICH #19 e GIAN #13, ciascuno con le 10 pose comuni (idle, camminata, pugno, calcio, guardia, accovacciato, sgambetto, calcio volante, colpito, K.O.) più le pose delle mosse (Mihalich: lancio, testata, jab, gancio; Gian: passaggio, indicazione). Fogli su magenta, scontornati, foglio sinistro `_sx` con i numeri 19 e 13 nel verso giusto, stessa scala del roster (dimensione della testa e volto uguali in tutte le pose, controllati fotogramma per fotogramma; 5 pose di Mihalich rigenerate perché il volto aveva la barba). Gigantografie nuove 640×360: mihalich_faccia.png e gian_faccia.png.
- **Regole del Founder**: attacchi normali, salto, guardia, accovacciato, sgambetto, calcio volante, colpito e K.O. con i tempi e i danni comuni; barra della speciale +22% / −15%; Super a circa 25 danni (misurato: 25 e 25).
- **Codice**: nuove voci in `CHARS` e `SPECIALS`, motovedetta disegnata nel codice, IA della CPU per le due speciali e le due Super, selezione su due righe (6 + 5, anche frecce su/giù), titolo con 11 fighter.
- **Chine**: pallone della speciale più visibile (più avanti, rimbalzo più alto, resta in mano nella spallata); pose ridimensionate sulla testa dell'idle. Altezze in px nel foglio, prima → dopo: calcio 154 → 180, guardia 158 → 167, accovacciato 126 → 142, sgambetto 94 → 110, calcio volante 121 → 142, colpito 155 → 163, K.O. 40 → 47, corsa 146 → 161 (idle, camminata, pugno e spallata invariati). chine_faccia.png identica (md5 243296835f4db7d5bb296ad578e50561). Hitbox e danni invariati (non dipendono dagli sprite).
- **Bilanciamento**: 4 iterazioni (Mihalich 71,8% e Gian 60,4% alla prima misura). Ridotti i danni della speciale di Mihalich (pallone 6 → 4, testata 9 → 6, niente carica dopo un pallone parato) e del passaggio di Gian (12 → 10). Tabella in §7.
- **Arte degli altri personaggi**: file identici alla v0.15 (verificato con `statico.py`: cambiano solo game.js, index.html, assets/sprites.js e i file di Chine, Mihalich e Gian), compresa la gigantografia di Melons.
- **Privacy**: le foto di Mihalich e Gian restano solo sulla macchina degli agenti, **non** nel repository.
- **Verifica**: `progetto/test/tutto.sh` sulla cartella da pubblicare (confronto con la v0.15): controlli statici 0 errori; arte: cambiano solo i file di Chine, nuovi quelli di Mihalich e Gian, tutto il resto UGUALE (gigantografia di Melons compresa); prova di fumo 63 controlli superati su 63 (browser simulato 844×390, tocchi veri, tutti gli 11 selezionabili, combattimento, Speciale, Super e cut-in, 0 errori in console, 0 file mancanti, 60 fps); parità per personaggio 375 su 375 (6 avvisi attesi: danni normali di Melons ×2,2, voluti dalla v0.7); regressione 103 su 103 (Melons, audio, barra +22% / −15%, Super a 25 su tutti). Bilanciamento: tutti dentro la fascia a livello medio. Prova su telefono reale ancora da fare.

### v0.17 – Gian e Mihalich: volti e motovedetta

- **Arte:** nuove gigantografie e volti nelle pose in campo (due versi) per Gian #13 e Mihalich #19. Corpi, divise, numeri, ancore, riquadri e asset degli altri personaggi invariati. Le foto originali non sono nel repository.
- **Super di Gian:** 40% più lenta (5,4 invece di 9 unità per fotogramma), Gian al timone che indica l'avversario, scafo ridisegnato con fascia verde-gialla, onde sovrapposte e scia di schiuma. Un solo colpo, danno base e schivata in salto invariati; cambiano i tempi e la posizione di Gian quando guida. Speciale di Gian e mosse di Mihalich invariate.
- **Collaudo:** controlli statici senza errori; fumo 63/63 alla ripetizione (prima esecuzione: l'effetto audio di atterraggio, invariato, ha toccato la soglia minima); parità 375/375 con gli avvisi già noti di Melons; regressione rapida 103/103. Nel browser a 844×390 verificati entrambi i ritratti, guida e mira a destra e sinistra, singolo colpo a terra e schivata in salto. Nessun test su telefono fisico.
- **Bilanciamento rapido:** 4.400 partite per difficoltà; a medio dal 44,4% al 55,9% (Gian 55,9%, Mihalich 52,4%), nessun errore o timeout. A facile e difficile rimangono personaggi fuori dalla fascia 42–58%.
- **[Decisione del Founder]** Rilasciata la v0.17 in sostituzione della v0.16, conservata nella cronologia Git.

### v0.18 – Phil #22

- **Arte:** due fogli di gioco per le direzioni, dieci pose standard e due pose di tiro, ritratto 640×360. Foto di riferimento non inclusa. Sprite degli altri invariati.
- **Mosse:** vedi §3.1. Scheda #22 nella seconda riga del roster; i controlli restano quelli comuni.
- **Collaudo:** statico e arte senza errori; fumo 67/67, parità 409/409, regressione completa 103/103. Verificati teletrasporto nelle due direzioni, entrambe le mini-triple (parabili), ricarica 240 fotogrammi, cut-in, tabellone, passaggio nella retina e caduta accelerata con un solo impatto (25 danni in prova). Bilanciamento: 22.440 incontri per livello, Phil 49,6% a medio; tutti tra 45,5% e 55,7%; nessun errore o timeout.
- **Non verificato:** telefono fisico.

### v0.19 – Cippo #24

- Tre nuovi asset (due atlas, una gigantografia) e selezione su due righe da 7 e 6. Per bilanciare Cippo non sono cambiate statistiche, mosse o IA degli altri.
- Collaudo: Fumo 71/71, parità 443/443, regressione 103/103. 26.520 partite CPU per livello; Cippo 47,7% a medio. Prima misura a medio: Gian al 58,2% appena sopra la fascia 42–58%. Controllo indipendente mirato, 4.080 incontri di Gian: 57,0%. Gli altri combattenti non sono stati ritoccati.
- Foto originale non inclusa; telefono fisico non verificato.

### v0.20 – Raffica No Look corretta

- **Correzione visiva:** tre pose in entrambi i versi (caricamento, passaggio sopra la testa, rilascio). Viso e busto rivolti lontano dal rivale durante tutti i cinque lanci; braccia e palla passano sopra la nuca, i proiettili proseguono all'indietro.
- **Invariati:** cadenza, traiettorie dei proiettili, danni, costo della barra, IA, gigantografia, Scatto Ninja e tutti gli altri combattenti.
- **Collaudo:** statico e arte senza errori; fumo 71/71, parità 443/443, regressione rapida 103/103. Verifica mirata nei due versi e 936 partite CPU replicate per versione con gli stessi semi: esiti, round, durata e conteggi mosse identici.
- **Telefono fisico:** non verificato.

### v0.21 – Edo #2

- Asset nuovi solo per Edo; 14 combattenti su due righe da sette. Altri fighter invariati.
- Collaudo: Fumo 75/75, parità 477/477, regressione 103/103. 30.940 partite CPU per livello; Edo 46,4% a medio. Prima misura a medio: fuori fascia Gian al 58,4%. Ripetizione mirata su Gian (4.420 incontri): 55,8%. Gli altri combattenti non sono stati ritoccati.
- Foto originale non inclusa; nessun test su telefono fisico.

### v0.22 – Edo Ba #1

- Edo Ba #1 distinto da Edo Ar #2; iniziative di bilanciamento limitate alla CPU del nuovo combattente. Il #2 cambia solo nome.
- Collaudo: fumo 79/79, parità 511/511, regressione rapida 103/103, sprite e mosse mirate nei due versi. 35.700 incontri CPU per livello; Edo Ba al 54,4% a Medio.
- Foto originale non inclusa; telefono fisico non verificato.

### v0.23 – Lollo #20

- Roster di 16 lottatori, otto per fila. La schermata del titolo distribuisce dinamicamente il roster sui due lati.
- Fumo 83/83, parità 545/545, regressione completa 103/103. Collaudo mirato passato nei due versi; 630 incontri precedenti identici. Lollo: 49,1% a Facile, 52,9% a Medio, 56% a Difficile.
- Solo gli asset derivati di Lollo entrano nel gioco: niente foto originale e nessuna raccolta dati. Telefono fisico non verificato.

### v0.24 – DSCOVER #7 e revisione di Lollo

- Roster da 17; Selfie nel gioco e ricarica, Super ghiacciata e correzione delle due mosse di Lollo.
- Joystick arcade testato in landscape 568×320, 667×375 e 844×390: tutte le diagonali, attacchi multitouch, guardia bassa, rilascio e rotazione. Frecce PC invariate.
- Fumo 87/87, parità 579/579, regressione 103/103. Confronto con v0.23: 630 incontri degli altri 15 combattenti identici. Test mirati di cooldown, guardia, stordimento, tiri e telefono in emulazione superati.
- Nessuna telemetria, foto originale o accesso alla fotocamera. Telefono fisico non verificato.

### v0.25 – Simo #14

- Roster da 18 (due righe da nove), sprite dedicati e gigantografia di Simo.
- Fumo 91/91, parità 613/613, regressione rapida 103/103. 816 incontri dei 17 fighter precedenti identici. Joystick ricontrollato su tre viewport orizzontali.
- Nessuna telemetria o foto originale nel gioco. Telefono fisico non verificato.

### v0.26 – Paolo #33 e Speciale di Simo

- Roster da 19 (10 + 9), Paolo con sprite dedicati e gigantografia, Simo con impatto singolo in penetrazione.
- Fumo 95/95, parità 647/647, regressione rapida 103/103; 816 incontri comparati dei 17 fighter non toccati esattamente uguali.
- Nessuna telemetria, foto originale o test su telefono fisico.

### v0.27 – Nosky #4 e Carbonari #17

- Roster finale da 21, in due file (11 + 10). Selezione touch verificata su schermo compatto: tutte le tessere da almeno 44 px a 568 × 320.
- Fumo 103/103, parità 715/715, regressione rapida 103/103. Nei 1.026 confronti tra i 19 fighter precedenti, risultati, tempi e mosse identici.
- Nessuna telemetria, foto originale o test su telefono fisico.

### v0.28 – Marcy, Nosky e Amos

- Nessun nuovo fighter: roster da 21. Gigantografia di Marcy aggiornata, Speciale di Amos rifatta, ricariche di Amos e Nosky.
- Fumo 103/103, parità 715/715, regressione rapida 103/103. Esiti, tempi e mosse identici in 918 confronti tra i 18 fighter non modificati.
- Nessuna telemetria, foto originale o test su telefono fisico.

### v0.29 – Sfida libera, Arcade e Bar da Paolo
- Sul titolo, due modalità. **Sfida libera** sceglie entrambi i lottatori e l'arena. **Arcade** propone sette incontri, con avanzamento dopo una vittoria e ripetizione dello stesso incontro in caso di sconfitta.
- Nuovo campo scenografico con tabacchi, Paolo dietro il bancone e slot sul lato destro. Nessuna modifica agli sprite, alle mosse, alle statistiche o all'IA dei 21 combattenti.
- Collaudo secondo TEST.md: 104/104 fumo, 715/715 parità dei lottatori, 103/103 regressioni, 50/50 verifiche mirate sui menu e sui risultati di Arcade. Percorso fino alla coppa simulato con esiti impostati nel motore, inclusa la ripetizione dopo una sconfitta; prova touch su schermi simulati 667×375 e 568×320, non su iPhone fisico.
- Confronto con v0.28: **1.260 incontri CPU per versione**, tutte le coppie ordinate di combattenti a tutti e tre i livelli, con lo stesso seme. Esiti, round, durate e conteggi delle mosse identici.

### Altre decisioni e richieste del Founder
- Gioco pensato per il telefono: «Fai mosse semplici ma diverse per tutti perché si giocherà da telefono» (11/12/2026).
- Consenso dei compagni confermato (11/12/2026).
- Hosting su GitHub Pages con git, una cartella per versione, come per il progetto precedente.

---

## 7. Bilanciamento

Percentuale di vittorie per personaggio in partite **CPU contro CPU a difficoltà MEDIA** (100 = vince sempre). Obiettivo: nessun personaggio oltre circa il 60%.

| Versione | Partite | Jurgi | Brollo | AB | Sponchia | Bozzo | Melons |
|---|---|---|---|---|---|---|---|
| v0.1 | 800 | 46,0 | 74,9 | 48,4 | 18,9 | 61,9 | – |
| v0.2 finale | 1600 | 48,8 | 48,7 | 57,3 | 50,1 | 45,1 | – |
| v0.3 | – | 48,7 | 53,8 | 50,4 | 51,1 | 46,0 | – |
| v0.4 | 2400 | 55,0 | 51,3 | 48,4 | 51,0 | 44,3 | – |
| v0.5 | 2400 | 47,8 | 49,9 | 43,4 | 57,0 | 52,0 | – |
| **v0.6** | 12000 | 52,5 | 37,1 | 46,2 | 57,4 | 54,1 | 52,6 |
| v0.7 prima stesura | 12000 | 52,4 | 44,8 | 43,7 | 54,6 | 55,6 | 48,9 |
| **v0.7 (prima di GU)** | 12000 | 53,2 | 44,7 | 44,8 | 53,9 | 55,5 | 47,9 |

Note:
- ~~Dopo l'aggiunta di GU non c'è ancora una matrice completa di bilanciamento a sette personaggi.~~ *(Superato l'11/12/2026: matrice a 9 personaggi misurata, vedi tabella sopra.)*
- Nella v0.6 Brollo era il più basso (37,1%): la sua speciale è un contrattacco e con il consumo di barra rende meno. Nella v0.7 ha ricevuto danni ×1,02.
- Nella prima stesura della v0.7, con la sola Back-door rallentata e senza aumentare i danni, Melons scendeva sotto l'1%.
- Le singole coppie non sono tutte 50/50 (normale in un picchiaduro): nella v0.6, per esempio, Brollo contro Melons faceva 331 vittorie su 2400.
- Una simulazione intermedia della rifinitura v0.7 (moltiplicatore ×2,2 senza la super, 12000 partite) dava: Jurgi 53,2 · Brollo 44,7 · AB 44,8 · Sponchia 53,9 · Bozzo 55,5 · Melons 47,9. **Non è detto che sia quella finale.**


**Bilanciamento a 9 personaggi (misurato l'11/12/2026 dal CEO, 170 partite per ogni coppia ordinata, CPU contro CPU).** Obiettivo: tutti tra circa 42% e 58% a livello medio. A livello facile e difficile esistono squilibri già noti, non ancora corretti.

| Versione | Partite | Jurgi | Brollo | AB | Sponchia | Bozzo | Melons | GU | Marcy | Chine |
|---|---|---|---|---|---|---|---|---|---|---|
| v0.13 medio | 12240 | 55,2 | 51,2 | 49,9 | 49,8 | 63,8 | 54,2 | 51,9 | 70,7 | 3,4 |
| v0.13 facile | 12240 | 56,5 | 22,2 | 43,1 | 49,3 | 66 | 72,8 | 59 | 64,3 | 16,7 |
| v0.13 difficile | 12240 | 48,1 | 65,7 | 49,2 | 41,3 | 58,3 | 86,6 | 51,9 | 48,7 | 0,3 |
| **v0.14 medio** | 12240 | 53,3 | 48,8 | 47,1 | 45,7 | 49,7 | 51,5 | 50,1 | 54,4 | 49,3 |
| v0.14 facile | 12240 | 56,8 | 20,8 | 44 | 48,2 | 54,3 | 75 | 58,9 | 55,8 | 36,1 |
| v0.14 difficile | 12240 | 44,8 | 68,1 | 49,9 | 39,2 | 45,3 | 87 | 49 | 25,1 | 41,6 |

- Nella v0.13 Chine perdeva quasi sempre (3,4% a medio, 0,3% a difficile) e Marcy era al 70,7%; la v0.14 porta tutti i personaggi tra 45,7% e 54,4% a livello medio.
- A facile e difficile restano fuori fascia: Brollo (20,8% a facile, 68,1% a difficile), Melons (75% a facile, 87% a difficile), Marcy (25,1% a difficile), Sponchia (39,2% a difficile) e Chine (36,1% a facile). Non sono regressioni della v0.14 (Brollo e Melons erano già così); vedi TODO.

**Bilanciamento a 11 personaggi (v0.16, misurato l'11/12/2026 dal CEO con `progetto/test/sim3.sh`, 170 partite per ogni coppia ordinata, CPU contro CPU).**

| Versione | Partite | Jurgi | Brollo | AB | Sponchia | Bozzo | Melons | GU | Marcy | Chine | Mihalich | Gian |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| v0.16 facile | 18700 | 55,6 | 21 | 43,5 | 47,9 | 55,1 | 73,4 | 59,2 | 56,1 | 35,1 | 60,2 | 42,9 |
| v0.16 medio | 18700 | 51,2 | 51,8 | 44,7 | 47,3 | 47,7 | 49,9 | 48,3 | 52,9 | 47,6 | 53,3 | 55,3 |
| v0.16 difficile | 18700 | 42,3 | 71,6 | 49,6 | 49,2 | 41,3 | 88,3 | 51,4 | 30,1 | 45,6 | 31,3 | 49,4 |

- A livello medio tutti dentro la fascia 42–58%. Prima misura della v0.16 (prima della correzione): Mihalich 71,8%, Gian 60,4%.
- A facile e difficile restano fuori fascia gli squilibri già noti (Brollo, Melons, Marcy, Chine) e Mihalich a difficile; vedi TODO.

**Difficoltà facile e difficile** (misurate solo su alcune versioni; per v0.13 e v0.14 vedi la tabella a 9 sopra):

| Versione | Livello | Jurgi | Brollo | AB | Sponchia | Bozzo |
|---|---|---|---|---|---|---|
| v0.2 finale | Facile | 48,4 | 19,2 | 55,1 | 64,8 | 62,5 |
| v0.2 finale | Difficile | 35,5 | 79,2 | 51,9 | 51,3 | 32,1 |
| v0.5 | Facile | 56,0 | 16,2 | 45,0 | 61,7 | 71,2 |
| v0.5 | Difficile | 39,2 | 73,8 | 44,4 | 65,0 | 27,7 |

A livello facile e difficile il bilanciamento è scarso (Brollo molto debole a facile e molto forte a difficile). Per v0.6 e v0.7 questi livelli **non sono stati misurati**.

---

**Bilanciamento a 12, v0.18** (22.440 incontri CPU per livello, 170 per coppia ordinata):

| Versione | Partite | Jurgi | Brollo | AB | Sponchia | Bozzo | Melons | GU | Marcy | Chine | Mihalich | Gian | Phil |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| v0.18 facile | 22440 | 56,3 | 22,7 | 43,6 | 49,2 | 55,5 | 74,1 | 58,8 | 55,2 | 36 | 60,3 | 45,8 | 42,6 |
| v0.18 medio | 22440 | 50,8 | 50,8 | 48 | 45,7 | 45,5 | 49,4 | 49 | 53,2 | 49,6 | 52,6 | 55,7 | 49,6 |
| v0.18 difficile | 22440 | 40,9 | 70,7 | 50,2 | 45,7 | 41,7 | 88 | 50,5 | 27,4 | 45,6 | 33,4 | 47,6 | 58,5 |

Livello medio, fascia 42-58%: tutti dentro
Livello facile, fuori 42-58%: brollo 22.7, melons 74.1, gu 58.8, chine 36, mihalich 60.3
Livello difficile, fuori 42-58%: jurgi 40.9, brollo 70.7, bozzo 41.7, melons 88, marcy 27.4, mihalich 33.4, phil 58.5
Errori/timeout: 0

---

**Bilanciamento v0.19, 13 giocatori:** 26.520 partite CPU per livello. La misura a Facile è quella finale. Il 58,2% di Gian a Medio è stato ricontrollato: 57,0% su 4.080 incontri, senza modifiche a Gian.

| Livello | Partite | Jurgi | Brollo | Ab | Sponchia | Bozzo | Melons | Gu | Marcy | Chine | Mihalich | Gian | Phil | Cippo |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| facile | 26520 | 55,2 | 21,4 | 43,6 | 49,6 | 53,9 | 74,4 | 58,8 | 55,5 | 34,8 | 60,4 | 46,7 | 44,2 | 51,4 |
| medio | 26520 | 51,6 | 50,3 | 47,6 | 47,6 | 43,4 | 50 | 47,9 | 51,9 | 48,8 | 54,2 | 58,2 | 50,6 | 47,7 |
| difficile | 26520 | 39 | 69,5 | 52,2 | 50,6 | 38,3 | 87,1 | 47 | 26,1 | 49,3 | 37 | 49,5 | 55,8 | 48,6 |

---

**Bilanciamento v0.21, 14 combattenti:** 30.940 partite a difficoltà. Gian al 58,4% a Medio nella prima misura, 55,8% nel ricontrollo di 4.420 incontri senza modifiche al personaggio.

| Versione | Partite | Jurgi | Brollo | AB | Sponchia | Bozzo | Melons | GU | Marcy | Chine | Mihalich | Gian | Phil | Cippo | Edo |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| v0.21 facile | 30940 | 54,9 | 19,9 | 43,3 | 48,8 | 54,5 | 73,3 | 59,3 | 55,5 | 35,8 | 60,4 | 45,7 | 42,7 | 50,6 | 55,3 |
| v0.21 medio | 30940 | 51,2 | 51,9 | 48,2 | 47,6 | 43,4 | 49 | 48,4 | 53,2 | 49,3 | 55,4 | 58,4 | 48,8 | 48,9 | 46,4 |
| v0.21 difficile | 30940 | 41 | 72,2 | 53 | 46 | 33,6 | 87 | 46,9 | 26,5 | 53,3 | 38 | 52,4 | 54,5 | 46,5 | 48,9 |

Livello medio, fascia 42-58%: FUORI FASCIA: gian 58.4
Livello facile, fuori 42-58%: brollo 19.9, melons 73.3, gu 59.3, chine 35.8, mihalich 60.4
Livello difficile, fuori 42-58%: jurgi 41, brollo 72.2, bozzo 33.6, melons 87, marcy 26.5, mihalich 38
Errori/timeout: 0

---

**Bilanciamento v0.23, 16 combattenti:** 40.800 partite per difficoltà, di cui 5.100 con Lollo per livello ripetute dopo la taratura della sua sola CPU. Nessun errore o timeout. Lollo: 49,1% a Facile, 52,9% a Medio, 56,0% a Difficile. Nessun intervento sugli altri fighter.

---

**Bilanciamento v0.24, 17 combattenti:** 46.240 incontri per difficoltà: 35.700 invariati dal campione omologo v0.23 e 10.540 nuovi per livello fra coppie con Diego o Lollo. Zero errori/timeout. A Medio, tutti e 17 i fighter sono tra 42,4% e 57,7% (fascia obiettivo 42–58%). Ricontrollo indipendente di Bozzo a Medio: 42,2% su 5.440 incontri; nessuna modifica. A Facile e Difficile restano differenze fra i personaggi già note.

| Difficoltà | DSCOVER | Lollo | Intervallo roster |
|---|---:|---:|---:|
| Facile | 50,9% | 54,9% | 21,1%–73,5% |
| Medio | 47,1% | 56,3% | 42,4%–57,7% |
| Difficile | 44,4% | 58,6% | 27,7%–86,8% |

---

**Bilanciamento v0.25, 18 combattenti:** 52.020 incontri per difficoltà, 5.780 nuovi con Simo e 46.240 invariati da v0.24. Nessun errore o timeout. Simo 50,7% a Medio. Fuori fascia 42–58% a Medio: Edo Ar 41,8%. Ricontrollo mirato di Edo Ar: 41,2% su 5.780 partite; nessuna modifica agli altri fighter.

| Difficoltà | Simo | Intervallo roster |
|---|---:|---:|
| Facile | 50,2% | 21,4%–73,1% |
| Medio | 50,7% | 41,8%–57,9% |
| Difficile | 59,2% | 27,9%–86,5% |

---

**Bilanciamento v0.26, 19 combattenti:** 58.140 incontri per difficoltà, 11.900 nuovi (Paolo o Simo), 46.240 precedenti invariati. Errori/timeout: 0. A Medio: Paolo 54,9%, Simo 47,0%. Fuori fascia 42–58% nel campione: Gian 58,4%, Edo Ar 40,1%. Controlli indipendenti a Medio di 6.120 incontri ciascuno: Gian 58,9%, Edo Ar 39,4%, invariati.

| Difficoltà | Paolo | Simo |
|---|---:|---:|
| Facile | 55,7% | 51,2% |
| Medio | 54,9% | 47,0% |
| Difficile | 47,1% | 60,7% |

---

**Bilanciamento v0.27, 21 combattenti:** 71.400 incontri per difficoltà, 13.260 nuovi (Nosky o Carbonari), 58.140 precedenti invariati. Errori/timeout: 0. A Medio: Nosky 54,0%, Carbonari 49,2%. Fuori fascia 42–58% nel campione: Gian 59,2%, Edo Ar 39,0%. Controlli indipendenti a Medio di 6.800 incontri ciascuno: Gian 59,1%, Edo Ar 39,5%; non modificati.

| Difficoltà | Nosky | Carbonari |
|---|---:|---:|
| Facile | 52,0% | 54,3% |
| Medio | 54,0% | 49,2% |
| Difficile | 45,9% | 52,5% |

---

**Bilanciamento v0.28, 21 combattenti:** 71.400 incontri per difficoltà, 19.380 nuovi (Marcy, Nosky o Amos) e 52.020 precedenti invariati. Nessun errore o timeout. A Medio: Marcy 44,2%, Nosky 52,7%, Amos 49,3%. Fuori fascia 42–58% nel campione: Gian 59,4%, Edo Ar 39,5%. Ricalcolate le 6.800 partite di Marcy per ogni difficoltà dopo il ritocco delle gabbie.

| Difficoltà | Marcy | Nosky | Amos |
|---|---:|---:|---:|
| Facile | 54,0% | 53,2% | 51,8% |
| Medio | 44,2% | 52,7% | 49,3% |
| Difficile | 57,6% | 41,8% | 62,1% |

---

## 8. Limiti noti e cose da fare (TODO)

### Limiti noti
- **Mossa «Taglio»** (→ + SPECIALE di Melons, prevista dal piano) **non implementata**.
- **Livelli facile e difficile non misurati** nelle versioni v0.6 e v0.7; dove misurati, sono sbilanciati.
- **Sfondi dei campi schiacciati in verticale di circa il 16%**.
- **Nessuna prova su un telefono reale**: i test usano un browser simulato a 844×390.
- Jurgi «di spalle» nella super è lo sprite di profilo specchiato.
- Somiglianza di Melons: il Founder ha approvato la gigantografia del cut-in; il giudizio del Founder sui nuovi sprite in campo della v0.7 è ancora da raccogliere *(non verificato)*.
- Modalità previste dal piano ma non presenti: Arcade a 7 avversari, Allenamento, 1 contro 1. Oggi si gioca solo giocatore contro CPU *(verificato dal codice: schermate titolo, selezione, campo, presentazione, incontro, risultato)*.
- Rosa: 11 personaggi su 21.
- **Privacy**: il piano segnalava che pubblicare su un GitHub Pages pubblico rende visibili volti, nomi e soprannomi dei giocatori, e che il consenso riguardava l'uso dell'immagine nel gioco, non necessariamente la pubblicazione online. Le pagine hanno `noindex`, ma il repository è pubblico. Da chiarire con il Founder se serve.

### TODO
- [x] Pubblicare la v0.7 e gli aggiornamenti approvati di Melons e GU; link, commit e test in §6.
- [x] Aggiornare il bilanciamento con tutti i personaggi, incluso GU (fatto a 9 nella v0.14, livello medio; facile e difficile ancora fuori fascia per alcuni).
- [ ] Raccogliere il parere del Founder sui nuovi sprite in campo di Melons e sulla Back-door con ricarica.
- [x] Pubblicare il diario nel repository in `progetto/PROGRESSI.md`. Tenerlo aggiornato a ogni versione.
- [ ] Valutare la mossa «Taglio» di Melons.
- [ ] Correggere il bilanciamento a difficoltà facile e difficile (misurato nella v0.14: Brollo, Melons, Marcy e Chine fuori fascia).
- [ ] Recuperare dal lavoro di GPT i fogli sprite originali (raw, raw2, raw3) di GU, Marcy e Chine: nel repository ci sono solo le versioni finali.
- [ ] Correggere lo schiacciamento verticale degli sfondi.
- [x] Recepire il feedback del Founder su Mihalich e Gian: ritocchi e Super aggiornati in v0.17, anteprima approvata.
- [ ] Raccogliere il parere del Founder sulle pose di Chine sistemate.
- [ ] Mihalich a difficile sotto fascia (vedi §7): valutare l'IA della CPU a quel livello.
- [ ] Provare il gioco su telefoni reali (Android e iPhone).
- [ ] Eventuali altri personaggi della rosa (21 in totale), solo su decisione del Founder.
