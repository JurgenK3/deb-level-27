# PACINOTTI FIGHTERS – Guida completa ai test (TEST.md)

*Prima stesura: 11/12/2026, CEO (Grok Bot). Riferimento: versione **v0.14** (9 personaggi).*

Questo file spiega **come si collauda** PACINOTTI FIGHTERS: quali prove fare, in quale ordine, con quali comandi e con quali criteri decidere se una versione è pronta. È scritto perché **GPT** (e chiunque altro lavori al progetto) possa ripetere **le stesse prove, nello stesso modo** usate dal CEO.

Da leggere insieme a `progetto/PROGRESSI.md`, il diario del progetto: lì ci sono regole di collaborazione, decisioni del Founder, roster, meccaniche e storico. **Rileggi PROGRESSI.md prima di ogni lavoro.**

Gli script citati sono in `progetto/test/`. Sono indipendenti dalla versione: il gioco da provare si passa come argomento e il numero di personaggi viene letto dal gioco.

---

## Indice

1. Scopo e principi
2. Prerequisiti e installazione
3. Server locale e scelta del gioco da provare
4. Gli script di test
5. Checklist completa, in ordine
6. Controlli per personaggio
7. Meccaniche specifiche (con i numeri)
8. Audio e prestazioni
9. Controlli visivi
10. Protocollo di bilanciamento
11. Regressione rispetto alla versione precedente
12. Checklist per un nuovo personaggio
13. Checklist di rilascio
14. Come scrivere un report di collaudo
15. Privacy
16. Cosa non si può testare in automatico
17. Riferimenti misurati sulla v0.14

---

## 1. Scopo e principi

- Verificare che ogni versione sia **giocabile, corretta, equilibrata e fedele** a quanto chiesto e approvato dal Founder (Jurgen).
- Trovare i problemi **prima** della consegna al Founder, e descriverli con dati verificati.
- Regole di base:
  - **Non inventare risultati.** Riporta solo ciò che hai eseguito e visto. Se una prova non è stata fatta, scrivilo.
  - **Non modificare le versioni già pubblicate.** Ogni nuova versione va in una cartella nuova.
  - **Prima leggi, poi provi.** Leggi PROGRESSI.md (e questo file) prima di iniziare.
  - Un test automatico che passa **non basta**: gli screenshot vanno guardati (grafica, somiglianza, leggibilità).
  - I test girano in un browser che simula un telefono. **Nessun telefono reale** è mai stato usato finora.

---

## 2. Prerequisiti e installazione

Servono: `git`, `node` (versione 20 o superiore; provato con 24.22), `npm`, `python3` con **Pillow** e **numpy**, `curl`, e **Google Chrome o Chromium** installato.

`playwright-core` non scarica un browser: usa quello installato nel sistema. Lo script cerca da solo `/usr/bin/google-chrome`, `chromium`, `chromium-browser` ecc. Se il browser è altrove, imposta `PF_CHROME=/percorso/del/browser`.

```bash
# 1. copia del repository
git clone https://github.com/JurgenK3/deb-level-27.git
cd deb-level-27

# 2. dipendenze degli script di test
cd progetto/test
npm install            # installa playwright-core (da package.json / package-lock.json)
cd ../..

# 3. dipendenze Python per i controlli sugli sprite
python3 -c "import PIL, numpy" || pip install pillow numpy

# 4. browser
which google-chrome chromium chromium-browser || echo "installa Chrome/Chromium oppure npx playwright install chromium"
```

Se non c'è nessun Chrome di sistema ma è stato installato il Chromium di Playwright, gli script lo usano solo se `PF_CHROME` punta al suo eseguibile.

---

## 3. Server locale e scelta del gioco da provare

Gli script che usano il browser accettano il gioco in tre forme:

| Forma | Esempio | Note |
|---|---|---|
| versione | `v14` oppure `14` | cerca `pacinotti-fighters-v14/` nella radice del repo o nella cartella corrente |
| cartella locale | `./pacinotti-fighters-v14` | |
| URL | `http://127.0.0.1:8770/pacinotti-fighters-v14/` oppure `https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v14/` | per provare la versione online |

Con versione o cartella, lo script **avvia da solo** un piccolo server statico locale su una porta libera: non serve lanciare un server a parte.

Se vuoi comunque un server manuale (per aprire il gioco in un browser):

```bash
cd deb-level-27
python3 -m http.server 8770
# poi apri http://127.0.0.1:8770/pacinotti-fighters-v14/
```

Il gioco non va aperto con `file://`: i file degli sprite non si caricano correttamente.

Parametri URL utili per i test:
- `index.html?auto=1&speed=20&p1=0&p2=5&cpu=1&field=2`: CPU contro CPU (`p1`/`p2` = indici nel roster, `cpu` = livello 0 facile, 1 medio, 2 difficile, `field` = campo 0–5).

Ganci di test esposti dal gioco nell'oggetto `PF` (usati dagli script):
`PF.version`, `PF.CHARS` (roster), `PF.game` (stato: `screen`, `phase`, `fighters`, `cutin`, `superFreeze`, …), `PF.setup(a, b, distanza, latoDestro)`, `PF.step(n)` (avanza n fotogrammi a gioco fermo), `PF.paused`, `PF.pauseWhen`, `PF.dummy` (comanda l'avversario a mano), `PF.keyIn` / `PF.touchIn`, `PF.sim(p1, p2, n, livello)`, `PF.frameOf(lottatore)`, `PF.menuButtons()`, `PF.CTRL`, `PF.FIELDS`, `PF.FACES` (gigantografie), `PF.audioTest()`, `PF.errors`.

---

## 4. Gli script di test

Tutti in `progetto/test/`. Ogni file ha in cima un commento con uso e comandi.

| Script | Cosa fa | Comando (dalla radice del repo) |
|---|---|---|
| `tutto.sh` | esegue in ordine statico → arte → fumo → personaggi → regressione → bilanciamento e stampa un riepilogo | `bash progetto/test/tutto.sh v14 pacinotti-fighters-v13 out/v14` |
| `statico.py` | sintassi, file mancanti (404 locali), peso, etichetta di versione, sprite/_sx/gigantografie presenti, aloni magenta, checksum della gigantografia di Melons, foto reali, differenze con la versione precedente | `python3 progetto/test/statico.py v14 --prec pacinotti-fighters-v13` |
| `verifica-arte.sh` | confronta (SHA-256) ogni file grafico con la v0.14 (`arte-v14.sha256`) | `bash progetto/test/verifica-arte.sh v14` |
| `fumo.js` | prova di fumo su telefono simulato 844×390 con tocchi veri: flusso completo, selezione, pulsanti, ogni personaggio (sinistra/destra, speciale, super, cut-in), verticale 390×844, fps, audio, errori e 404 | `node progetto/test/fumo.js v14 out/fumo` |
| `personaggi.js` | parità dei personaggi: A, B, ↓+A, ↓+B, salto+A, salto+B, guardia alta/bassa, accovacciato, parate, speciale, super, **in entrambe le direzioni**; screenshot di ogni posa | `node progetto/test/personaggi.js v14 out/personaggi` (oppure `--solo chine,marcy`) |
| `regressione.js` | test di regressione completo (evoluzione di `test-v07.js`): super dei primi 6, Back-door di Melons, barra della speciale, campi, incontri CPU, audio, console | `node progetto/test/regressione.js v14 out/regressione` (`--veloce` salta screenshot delle sequenze e incontri con disegno) |
| `sim.js` | bilanciamento CPU contro CPU per un livello | `node progetto/test/sim.js v14 170 1 out/sim-medio.json` |
| `sim3.sh` | bilanciamento sui 3 livelli + tabella markdown | `bash progetto/test/sim3.sh v14 out/bilanciamento 170` |
| `diagnostica.js` | diagnosi: `danni`, `tempi`, `traccia`, `incontro`, `origine`, `lati` | `node progetto/test/diagnostica.js tempi v14` |
| `comune.js` | funzioni comuni (browser, server locale, lettura del bersaglio) | non si lancia da solo |

Gli script in JavaScript terminano con codice 1 se almeno un controllo fallisce; il risultato è un JSON con `ok` (numero di controlli superati), `ko` (elenco dei controlli falliti) e `info`.

Script storici da cui derivano: `sim.js`, `simq.sh`, `test-v07.js`, `ui.js`, `dmg.js`, `dmg2.js`, `frames.js`, `match.js`, `sel.js`, `side.js`, `trace.js`, `vs.js`, `who.js`. Differenze principali rispetto agli storici:
- niente percorsi fissi (`/workspace/pf-test/...`): `playwright-core` viene cercato in `progetto/test/node_modules`;
- niente versione fissa «v0.7» né «6 personaggi»: la versione si ricava dalla cartella e il roster dal gioco;
- controllo delle tessere rilassato: larghezza minima 44 px (prima 100 px, pensato per 6 personaggi); sotto i 60 px viene segnalato un avviso di leggibilità;
- il controllo «schermata VS» non dipende più da un istante fisso (la VS dura meno di 400 ms).

---

## 5. Checklist completa, in ordine

Esegui i passi **in quest'ordine**. Se un passo trova un errore grave (ALTA), correggilo prima di andare avanti.

### 5.1 Preparazione
1. `git pull` e lettura di `progetto/PROGRESSI.md` (ultime voci in cima allo storico, TODO, decisioni del Founder).
2. Individua la versione da provare (cartella `pacinotti-fighters-vXX`) e la precedente.
3. Controlla che l'installazione del `2 sia fatta.

### 5.2 Controlli statici (senza browser)
```bash
python3 progetto/test/statico.py vXX --prec pacinotti-fighters-vYY
bash progetto/test/verifica-arte.sh vXX
```
Criteri:
- sintassi corretta di `game.js`, `assets/sprites.js`, `assets/campi.js`; manifest JSON valido → altrimenti **ALTA**;
- nessun file referenziato mancante → altrimenti **ALTA**;
- nome cartella `pacinotti-fighters-vXX`, `VERSION` in `game.js` = `v0.XX`, `<title>` = `PACINOTTI FIGHTERS v0.XX` → altrimenti **MEDIA**;
- per ogni personaggio: `<id>.png`, `<id>_sx.png`, `<id>_faccia.png` presenti → mancanza di `.png` **ALTA**, degli altri **MEDIA**;
- nessun alone magenta → avviso, da verificare a occhio (**BASSA/MEDIA**);
- `melons_faccia.png` identico all'approvato → altrimenti **ALTA**;
- nessuna foto `.jpg/.jpeg/.heic` nella cartella del gioco → altrimenti **ALTA** (privacy);
- peso: la v0.14 pesa circa 7,6 MB; un aumento forte va spiegato.

### 5.3 Prova di fumo nel browser (telefono simulato 844×390, tocchi veri)
```bash
node progetto/test/fumo.js vXX out/fumo
```
Controlla:
- titolo → tocco su GIOCA → selezione → scelta del campo → VS → combattimento;
- versione mostrata coerente con la cartella;
- tutte le tessere dentro lo schermo, selezionabili con un tocco, senza sovrapposizioni;
- pulsanti **A, B, SPECIALE, SUPER** presenti e funzionanti al tocco;
- per ogni personaggio: combattimento a sinistra e specchiato a destra, speciale, super (barra consumata, danno > 0, nessun blocco, danno tra 20 e 32), cut-in con gigantografia caricata;
- telefono in verticale 390×844: compare **«RUOTA IL TELEFONO»**;
- almeno 55 fps (atteso ~60);
- audio: tutti gli effetti e la musica con segnale e senza NaN;
- zero errori in console, zero errori JavaScript, zero richieste fallite o 404.

Poi **guarda gli screenshot** in `out/fumo/` (vedi `9).

### 5.4 Controlli per personaggio
```bash
node progetto/test/personaggi.js vXX out/personaggi
```
Vedi `6.

### 5.5 Regressione
```bash
node progetto/test/regressione.js vXX out/regressione
```
Vedi `7 e `11. Tutti i controlli devono passare; ogni `ko` va spiegato nel report.

### 5.6 Bilanciamento
```bash
bash progetto/test/sim3.sh vXX out/bilanciamento 170
```
Vedi `10.

### 5.7 Tutto insieme
```bash
bash progetto/test/tutto.sh vXX pacinotti-fighters-vYY out/vXX
```
Durata misurata sulla v0.14: circa 5 minuti e mezzo.

### 5.8 Report
Scrivi il report come nel `14 e aggiorna PROGRESSI.md come nel `13.

---

## 6. Controlli per personaggio

**[Decisione del Founder]** Ogni nuovo fighter va adeguato agli altri **prima della consegna**: verificare attacchi normali a terra (**A**, **B**, **↓ + A/B**) e in salto (**↑** poi **A/B**), guardia alta e bassa, pose distinte e leggibili in entrambe le direzioni. Provare sia l'input sia l'effetto del colpo, senza limitarsi a Speciale e Super.

Per **ogni** personaggio, e per **entrambi i lati** (P1 a sinistra che guarda a destra, P1 a destra che guarda a sinistra = sprite specchiato):

| Controllo | Come si verifica | Criterio |
|---|---|---|
| Selezione | tocco sulla tessera | la tessera lo seleziona; nome, numero e ritratto giusti |
| A (pugno) | `personaggi.js` | parte, posa `attack`, colpisce; danno vicino alla mediana del roster |
| B (calcio) | `personaggi.js` | parte, posa `kick`, colpisce |
| ↓ + A / ↓ + B (sgambetto) | `personaggi.js` | posa `sweep`, colpisce basso |
| ↑ poi A / ↑ poi B (colpo volante) | `personaggi.js` | posa `jumpkick`, colpisce |
| Salto | ↑ | il personaggio si alza e ricade |
| Guardia alta | tenere indietro | posa `guard`; para il pugno avversario |
| Accovacciato / guardia bassa | ↓, ↓ + indietro | posa `crouch`; para lo sgambetto |
| Specchiatura | lato destro | stesse pose, stessi danni del lato sinistro; numero di maglia leggibile nel verso giusto |
| SPECIALE | `personaggi.js`, `fumo.js` | parte; regole della barra rispettate (`7.2) |
| SUPER | `fumo.js`, `regressione.js` | parte solo a barra piena, la consuma, colpisce (~25 danni) |
| Cut-in della super | screenshot `13-super-cutin-<id>.png` | gigantografia del personaggio, nome della mossa, **nessun pulsante touch visibile** |

`personaggi.js` confronta i danni normali con la **mediana del roster** e segnala differenze oltre il 40%. Nella v0.14 segnala solo Melons: è voluto (moltiplicatore ×2,2 deciso nella v0.7).

---

## 7. Meccaniche specifiche (con i numeri)

### 7.1 Barra della super
- Va da 0 a 100. Si riempie colpendo e venendo colpiti. La SUPER si usa solo a barra piena e la svuota.

### 7.2 Regola della SPECIALE (richiesta del Founder, v0.6)
- Speciale **a segno: +22%** di barra (lampo giallo).
- Speciale **a vuoto, parata, interrotta o respinta: −15%** (lampo rosso).
- La barra non scende sotto 0 e non supera 100.
- La SUPER **non** segue questa regola.
- L'ESPERIENZA di Brollo che contrattacca e il Muro di Sponchia che respinge contano come speciale a segno.
- Verificato da `regressione.js` (sezione «meter speciale»).

### 7.3 Melons – Back-door (speciale, dalla v0.7)
- Ricarica **240 frame = 4 s**; durante la ricarica premere SPECIALE non fa nulla e non cambia la barra; sul telefono il pulsante mostra la ricarica.
- Preavviso **21 frame ≈ 0,35 s** con fumo e segnale; durante il preavviso Melons **non** è invulnerabile.
- Ricompare **dietro** e resta vulnerabile **15 frame ≈ 0,25 s** prima del colpo.
- Colpo parabile se il difensore si gira verso di lui; se parata: nessun danno, −15% di barra, Melons scoperto per un attimo.
- Tenere la direzione verso la vecchia posizione di Melons **non** para.
- Vicino al muro: compare comunque dietro, oppure non si teletrasporta (mai davanti).
- Danni: colpi normali ×2,2; Back-door **30** a segno; super **BACK DOOR 25** contro tutti gli avversari.
- Verificato da `regressione.js`. Valori misurati sulla v0.14: ricarica 240, preavviso 21, vulnerabilità 15, Back-door 30, super 25 contro tutti e 8 gli avversari.

### 7.4 Super dei primi personaggi (regressione)
- **Jurgi – Gancio del Capitano**: di spalle, 3 palleggi (ritmo 14 frame), 2 spallate, giro, gancio; danno 25–40 (v0.14: 31).
- **Brollo – Colpo visionario**: cut-in, trasformazione invulnerabile, scatto, riappare dietro più distante (≥ 80 px), onda energetica (v0.14: 23).
- **AB – Schiacciata in Testa**: carica, salto, schiacciata dall'alto (v0.14: 26).
- **Bozzo – Stoppata**: l'avversario tira, Sean stoppa e ricaccia il pallone (v0.14: 25).
- **Sponchia – Sguardo Seducente**: posa, cut-in di circa 62 frame (~1 s), bacio volante con cuoricini (v0.14: 27).
- **Melons – BACK DOOR**: cut-in prima dei teletrasporti, 5 teletrasporti alternati, passaggio da fuori schermo, ricezione, tiro in testa, 25 danni.
- Tutte le super devono avere la **gigantografia** nel cut-in (richiesta del Founder per ogni personaggio).

### 7.5 GU
- Speciale Doppia Mini-tripla con ricarica di 240 frame; super Tripla Catapulta.

### 7.6 Pulsanti
- Telefono: croce a sinistra, 4 pulsanti a rombo a destra (A, B, SPECIALE, SUPER), diametro almeno 64 px, senza sovrapposizioni.
- PC: A = pugno, S = calcio, D = speciale, F = super, Invio conferma.

---

## 8. Audio e prestazioni

- Audio: `PF.audioTest()` renderizza ogni effetto e la musica e misura picco e NaN. Criterio: picco > 0,015 e 0 NaN per tutti, compresi `rage`, `cutin`, `kiss`, `heartHit`, `meterUp`, `meterDown`. Incluso in `fumo.js` e `regressione.js`.
- Prestazioni: fps misurati in 4 s di combattimento CPU contro CPU in tempo reale a 844×390. Criterio: almeno 55, atteso ~60. v0.14: 60,25.

---

## 9. Controlli visivi

Da fare **guardando** gli screenshot prodotti da `fumo.js`, `personaggi.js` e `regressione.js`:

1. **Aloni magenta**: bordi rosa/magenta attorno agli sprite (sfondo #E0007A non tolto). `statico.py` li cerca nei file; controlla anche a schermo.
2. **Taglio degli sprite**: pose tagliate, pezzi di altre pose, palloni o numeri estranei dentro lo sprite.
3. **Specchiatura**: sul lato sinistro il numero di maglia deve essere leggibile nel verso giusto; nessun dettaglio invertito in modo strano.
4. **Somiglianza**: confronta sprite in campo e gigantografia con le foto di riferimento e con l'arte approvata. Il giudizio finale sulla somiglianza spetta al **Founder**.
5. **Gigantografia di Melons (BACK DOOR)**: approvata dal Founder («andava bene non cambiarla»): deve restare identica byte per byte.
   - SHA-256 `f42a0172369d53b3d4fdea7d2a97689bccbac849f9871b9f36d5eb117687b970`
   - MD5 `f9deac1ff313a510c3314a032be71268`
6. **Cut-in**: gigantografia presente per ogni super, nessun pulsante touch visibile.
7. **Selezione**: tessere e scritte leggibili (nella v0.13/v0.14 le tessere sono strette, circa 83 px, e le scritte piccole si leggono male: problema BASSA noto).
8. **Campi**: sfondi caricati, piedi appoggiati al parquet.

Checksum SHA-256 dell'arte della v0.14 (riferimento usato da `verifica-arte.sh`, file `progetto/test/arte-v14.sha256`):

| File | SHA-256 |
|---|---|
| assets/sprites/melons_faccia.png | f42a0172369d53b3d4fdea7d2a97689bccbac849f9871b9f36d5eb117687b970 |
| assets/sprites/melons.png | 7c4b5b2f750f9a445c142ebc617c71d506c41caf64a7c837b7ecfb92793071c9 |
| assets/sprites/melons_sx.png | 241a467a4130bc082f43bdd4af07025e79b537f62affff2d2063b2dcadc058bf |
| assets/sprites/chine.png | 9311447f5572f98f513cb62e919c44c4a68c3a972619c5c1e4233ac2b27aea84 |
| assets/sprites/chine_sx.png | b778331df0e8dc5369d98346ea97354b95588a231a76cb12842f6cdfeff9c907 |
| assets/sprites/chine_faccia.png | 1e41e2b2386597b0812059173ea9d4edfe3a45463da2420576e461ad568077cd |

Gli altri checksum sono in `arte-v14.sha256`. Un file diverso dalla v0.14 non è per forza un errore (es. Chine verrà rifatto nella v0.15 su richiesta del Founder), ma va guardato e spiegato. Solo la gigantografia di Melons **non deve mai** cambiare, salvo nuova decisione del Founder.

Nota: le foto reali dei giocatori non sono nel repository (vedi `15); per la somiglianza si usano le foto fornite dal Founder, senza pubblicarle.

---

## 10. Protocollo di bilanciamento

```bash
bash progetto/test/sim3.sh vXX out/bilanciamento 170
# oppure un livello alla volta:
node progetto/test/sim.js vXX 170 1 out/sim-medio.json     # 0 facile, 1 medio, 2 difficile
```

- Partite **CPU contro CPU**, **170 incontri per ogni coppia ordinata** (A contro B e B contro A): con 9 personaggi sono 170 × 9 × 8 = **12.240 incontri** per livello.
- Si misurano **tutti e tre i livelli**; il riferimento è il **medio**.
- Per ogni personaggio: percentuale di vittorie su tutti i suoi incontri (50% = equilibrio).
- **Soglia a livello medio: ogni personaggio tra 42% e 58%.** Fuori fascia = problema da correggere prima della consegna (ALTA se sotto 30% o sopra 70%, MEDIA altrimenti).
- **Super: circa 25 danni** (intervallo accettato 20–32 nel fumo; Melons 24–27 nella regressione).
- **Variabilità**: la simulazione non è ripetibile in modo identico (usa numeri casuali). Due esecuzioni sulla stessa versione possono differire di circa **1–3 punti**. Non considerare significativa una differenza di 1–2 punti; se un valore è vicino alla soglia, ripeti la misura.
- Coppie singole molto sbilanciate (es. 75/25) sono normali in un picchiaduro se la media del personaggio è in fascia; segnalale solo se un personaggio perde quasi sempre contro tutti.
- Per capire la causa di uno squilibrio usa `diagnostica.js`:
  - `tempi`: velocità di partenza delle mosse (nella v0.13 la speciale di Chine partiva dopo 17 frame e veniva sempre parata);
  - `danni`: danni e portata;
  - `origine <gioco> <a> <b>`: da quali mosse arriva il danno;
  - `traccia`: i singoli colpi di una mossa;
  - `lati`: verifica che il lato di partenza non favorisca nessuno.

**Problemi noti (v0.14)** – facile e difficile sono sbilanciati:
- facile: Brollo ~20%, Melons ~75%, Chine ~36%;
- difficile: Melons ~87%, Brollo ~68%, Marcy ~26%, Sponchia ~39%.
Non sono regressioni della v0.14; sono in TODO nel diario. Vanno riportati, ma non bloccano una versione se il medio è in fascia, salvo richiesta del Founder.

---

## 11. Regressione rispetto alla versione precedente

1. `python3 progetto/test/statico.py vXX --prec pacinotti-fighters-vYY`: elenca file aggiunti, rimossi, modificati. Controlla che siano cambiati solo i file previsti.
2. `bash progetto/test/verifica-arte.sh vXX`: quali immagini sono cambiate.
3. Lancia `regressione.js`, `fumo.js`, `personaggi.js` sulla nuova versione **e**, se serve un confronto, sulla precedente con gli stessi comandi.
4. Confronta il bilanciamento con la tabella di riferimento (`17): un personaggio che si sposta di più di 3–4 punti senza motivo noto va indagato.
5. Se la nuova versione aggiunge personaggi, `regressione.js` aggiunge un incontro CPU con disegno per ogni personaggio oltre i primi 6.

---

## 12. Checklist per un nuovo personaggio

Da usare per ogni nuovo fighter (prossimi previsti: **Mihailich** e **Gian**, richiesti dal Founder).

- [ ] Consenso del giocatore e foto di riferimento fornite dal Founder (le foto non si pubblicano).
- [ ] Nome, numero e ruolo corretti nella selezione (Melons con una sola L, per decisione del Founder).
- [ ] Sprite in campo somigliante (volto e fisico), foglio destro e foglio sinistro `_sx`, numeri leggibili.
- [ ] **Parità con gli altri** (regola del Founder): A, B, ↓+A, ↓+B, salto+A, salto+B, guardia alta e bassa, accovacciato, parate; input ed effetto; in entrambe le direzioni → `personaggi.js --solo <id>`.
- [ ] Pose distinte e leggibili per ogni comando.
- [ ] SPECIALE come descritta dal Founder; regole della barra +22% / −15%.
- [ ] SUPER come descritta dal Founder, con **gigantografia** nel cut-in e nessun pulsante touch durante il cut-in.
- [ ] Danni delle super intorno a 25.
- [ ] Bilanciamento a livello medio con tutto il roster: tutti tra 42% e 58%.
- [ ] Nessuna regressione sugli altri personaggi.
- [ ] PROGRESSI.md aggiornato (roster, mosse, storico).

Mosse richieste dal Founder per i prossimi:
- **Mihailich**: super «Rissoso» (raffica di pugni); speciale: lancio della palla in testa e testata all'avversario; gigantografia nella super.
- **Gian**: super «Facciamo un controllino» (investe l'avversario con una barca della Guardia di Finanza); speciale: passaggio filtrante con rimbalzo a terra e colpo sull'avversario; gigantografia nella super.

---

## 13. Checklist di rilascio

- [ ] Tutti i test del `5 eseguiti sulla cartella da pubblicare; nessun problema ALTA aperto.
- [ ] Etichetta di versione aggiornata: `VERSION` in `game.js` e `<title>` in `index.html` = `v0.XX`.
- [ ] Cartella nominata `pacinotti-fighters-vXX` (XX a due cifre: v15 → `pacinotti-fighters-v15`, versione mostrata `v0.15`).
- [ ] **Online solo l'ultima versione**: dopo aver pubblicato la nuova, si tolgono dal sito le cartelle delle versioni precedenti (restano nella cronologia git). Decisione già applicata con la v0.14 per le v0.7–v0.12; la v0.13 va tolta quando esce la v0.15.
- [ ] Pubblicazione solo se autorizzata; chi pubblica apre una Pull Request e la unisce.
- [ ] Verifica online con curl:
  ```bash
  curl -s -o /dev/null -w "%{http_code}\n" https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-vXX/
  curl -s https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-vXX/ | grep -o "<title>[^<]*</title>"
  # le versioni precedenti devono rispondere 404
  curl -s -o /dev/null -w "%{http_code}\n" https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-vYY/
  ```
  Criterio: 200 e titolo `PACINOTTI FIGHTERS v0.XX`. GitHub Pages può impiegare qualche minuto ad aggiornarsi.
- [ ] **PROGRESSI.md aggiornato**:
  - nuova voce **in cima** allo storico (sezione 1.1) con data e ora (UTC-4), autore (`CEO/Grok`, `GPT` o `Jurgen`), versione e cosa è cambiato;
  - **non cancellare né riscrivere le voci degli altri**; se una voce è superata, aggiungine una nuova che la corregge;
  - decisioni del Founder marcate **[Decisione del Founder]**;
  - aggiornare stato attuale, roster, storico versioni, bilanciamento e TODO;
  - niente dati inventati: ciò che non è verificato si scrive *(non verificato)*.
- [ ] Privacy rispettata (`15).

---

## 14. Come scrivere un report di collaudo

Livelli di gravità:
- **ALTA**: il gioco non parte, errori, file mancanti, un personaggio non giocabile o fuori fascia a livello medio, meccanica approvata cambiata (es. gigantografia di Melons), problema di privacy. Blocca la consegna.
- **MEDIA**: difetto visibile o squilibrio non bloccante (es. super fuori scala, livelli facile/difficile molto sbilanciati, pulsanti visibili in un cut-in). Da correggere presto.
- **BASSA**: rifiniture (leggibilità, dettagli grafici minori).

Modello:

```markdown
# Collaudo PACINOTTI FIGHTERS v0.XX
Data e ora (UTC-4): …   Autore: …   Cartella provata: pacinotti-fighters-vXX   Confrontata con: v0.YY

## Esito sintetico
Una o due frasi: la versione è pronta? Qual è il problema principale?

## Prove eseguite
| Prova | Comando | Esito |
|---|---|---|
| Statici | python3 progetto/test/statico.py vXX --prec … | 0 errori, 0 avvisi |
| Arte | bash progetto/test/verifica-arte.sh vXX | Melons faccia UGUALE; … |
| Fumo | node progetto/test/fumo.js vXX … | 55 ok, 0 ko, 60 fps |
| Personaggi | node progetto/test/personaggi.js vXX … | 307 ok, 0 ko |
| Regressione | node progetto/test/regressione.js vXX … | 103 ok, 0 ko |
| Bilanciamento | bash progetto/test/sim3.sh vXX … 170 | medio tutti in fascia |

## Problemi trovati
| Gravità | Problema | Dati / prova | Proposta |
|---|---|---|---|
| ALTA | … | … | … |

## Bilanciamento (CPU contro CPU, 170 incontri per coppia ordinata)
| Versione | Partite | Jurgi | Brollo | AB | … |
|---|---|---|---|---|---|
| v0.XX medio | 12240 | … | … | … | … |
| v0.XX facile | 12240 | … | … | … | … |
| v0.XX difficile | 12240 | … | … | … | … |

## Controlli visivi
Cosa si vede negli screenshot (somiglianza, aloni, cut-in, selezione).

## Non verificato
Es. prova su telefono reale.
```

Formato della tabella di bilanciamento: una riga per versione e livello, numero di incontri, una colonna per personaggio nell'ordine del roster, percentuali con la virgola decimale (come in PROGRESSI.md `7).

---

## 15. Privacy

- Il repository `JurgenK3/deb-level-27` è **pubblico**.
- **Le foto reali dei giocatori non vanno mai inserite nel repository** (né nelle cartelle del gioco né in `progetto/`). Restano solo sui computer di lavoro.
- Nel repository ci sono solo il gioco finito con gli sprite già pronti e la documentazione.
- Non aggiungere dati personali oltre ai nomi e soprannomi già presenti nel gioco.
- `statico.py` segnala come errore eventuali `.jpg/.jpeg/.heic` nella cartella del gioco.

---

## 16. Cosa non si può testare in automatico

- **Telefoni reali** (Android e iPhone): prestazioni vere, multitouch, barre del browser, notch, audio su iOS (che parte solo dopo un tocco), rotazione. Tutti i test usano un browser simulato a 844×390.
- **Somiglianza** con le persone reali: gli script controllano solo che i file siano quelli attesi; il giudizio è visivo e finale del Founder.
- **Divertimento** e sensazione di gioco: le partite CPU contro CPU misurano solo il bilanciamento.
- **Qualità del suono**: si verifica che ci sia segnale senza errori, non come suona.
- Giudizio estetico su leggibilità e stile.

---

## 17. Riferimenti misurati sulla v0.14

### 17.1 Bilanciamento di riferimento (dal diario, 170 incontri per coppia ordinata)

| Versione | Partite | Jurgi | Brollo | AB | Sponchia | Bozzo | Melons | GU | Marcy | Chine |
|---|---|---|---|---|---|---|---|---|---|---|
| v0.13 medio | 12240 | 55,2 | 51,2 | 49,9 | 49,8 | 63,8 | 54,2 | 51,9 | 70,7 | 3,4 |
| v0.13 facile | 12240 | 56,5 | 22,2 | 43,1 | 49,3 | 66 | 72,8 | 59 | 64,3 | 16,7 |
| v0.13 difficile | 12240 | 48,1 | 65,7 | 49,2 | 41,3 | 58,3 | 86,6 | 51,9 | 48,7 | 0,3 |
| **v0.14 medio** | 12240 | 53,3 | 48,8 | 47,1 | 45,7 | 49,7 | 51,5 | 50,1 | 54,4 | 49,3 |
| v0.14 facile | 12240 | 56,8 | 20,8 | 44 | 48,2 | 54,3 | 75 | 58,9 | 55,8 | 36,1 |
| v0.14 difficile | 12240 | 44,8 | 68,1 | 49,9 | 39,2 | 45,3 | 87 | 49 | 25,1 | 41,6 |

Riesecuzione con i nuovi script (`sim3.sh v14`, 11/12/2026), per mostrare la variabilità:

| Versione | Partite | Jurgi | Brollo | AB | Sponchia | Bozzo | Melons | GU | Marcy | Chine |
|---|---|---|---|---|---|---|---|---|---|---|
| v0.14 facile | 12240 | 56,7 | 19,6 | 43,4 | 50,1 | 56,2 | 74,7 | 59,7 | 53,3 | 36,4 |
| v0.14 medio | 12240 | 52,9 | 50,2 | 46,8 | 46 | 48,3 | 50,4 | 51 | 55,3 | 49,1 |
| v0.14 difficile | 12240 | 44,5 | 67,6 | 48,2 | 39,4 | 45 | 87,3 | 49,4 | 26,7 | 42 |

### 17.2 Esiti dei nuovi script sulla v0.14 (clone pulito del repository, 11/12/2026)

| Prova | Esito |
|---|---|
| `statico.py v14 --prec pacinotti-fighters-v13` | 0 errori, 0 avvisi; 38 file referenziati, nessuno mancante; 7,62 MB; gigantografia Melons identica; rispetto alla v0.13 cambiano solo `game.js` e `index.html` |
| `verifica-arte.sh v14` | 34 file UGUALE |
| `fumo.js v14` | 55 ok, 0 ko; 9 personaggi; 60,25 fps; 0 errori, 0 richieste fallite; verticale: «RUOTA IL TELEFONO» visibile |
| `fumo.js` sul link online della v0.14 | 54 ok, 0 ko (il controllo sul codice dei pulsanti nei cut-in si fa solo sulla cartella locale) |
| `personaggi.js v14` | 307 ok, 0 ko; 6 avvisi, tutti su Melons (danni ×2,2, voluto) |
| `regressione.js v14` | 103 ok, 0 ko |
| `sim3.sh v14` | medio tutti in fascia; facile/difficile fuori fascia come noto |

### 17.3 Danni normali nella v0.14 (mediana del roster: A 7, B 10, ↓+A 5, ↓+B 8, salto+A 7, salto+B 9)

| Personaggio | A | B | ↓+A | ↓+B | salto+A | salto+B |
|---|---|---|---|---|---|---|
| Jurgi | 7 | 10 | 5 | 8 | 7 | 9 |
| Brollo | 7 | 11 | 5 | 8 | 7 | 9 |
| AB | 8 | 11 | 5 | 9 | 8 | 10 |
| Sponchia | 8 | 11 | 5 | 9 | 8 | 10 |
| Bozzo | 7 | 10 | 5 | 8 | 7 | 9 |
| Melons | 15 | 21 | 11 | 17 | 15 | 19 |
| GU | 7 | 10 | 5 | 8 | 7 | 9 |
| Marcy | 7 | 10 | 5 | 8 | 7 | 9 |
| Chine | 7 | 10 | 5 | 8 | 7 | 9 |

Danni delle super nella prova di fumo v0.14: Jurgi 31, Brollo 23, AB 26, Sponchia 27, Bozzo 25, Melons 25, GU 26, Marcy 25, Chine 25.
