/*
 * fumo.js – prova di fumo nel browser simulato, telefono 844x390 con tocchi veri (evoluzione di ui.js).
 *
 * Uso:  node fumo.js <URL | cartella | versione> [cartella-screenshot]
 * Es.:  node fumo.js v14 out/fumo
 *
 * Controlla, con il numero di personaggi letto dal gioco:
 *   - titolo -> selezione -> scelta campo -> VS -> combattimento, solo con tocchi;
 *   - ogni tessera della selezione è dentro lo schermo, larga almeno 44 px e selezionabile con un tocco;
 *   - pulsanti A, B, SPECIALE, SUPER presenti e funzionanti al tocco;
 *   - per ogni personaggio: combattimento a sinistra e a destra (specchiato), speciale, super
 *     (barra consumata, danno > 0, nessun blocco), con screenshot di inizio, specchiato, speciale,
 *     cut-in della super e azione della super;
 *   - cut-in di ogni super: annota se è comparso e se in quel momento si vedono i pulsanti touch
 *     (controllo sul codice: i pulsanti si disegnano solo se non c'è un cut-in; va comunque guardato lo screenshot);
 *   - telefono in verticale 390x844: deve comparire l'avviso «RUOTA IL TELEFONO»;
 *   - prestazioni: fotogrammi al secondo in 4 s di CPU contro CPU in tempo reale (atteso ~60);
 *   - errori in console, errori JavaScript, richieste fallite o 404.
 * Esito: JSON con ok, ko, info. Codice di uscita 1 se ci sono ko.
 */
'use strict';
const C = require('./comune');
const fs = require('fs');
const path = require('path');
const argv = process.argv.slice(2);
const SHOT = path.resolve(argv[1] || 'out/fumo');
fs.mkdirSync(SHOT, { recursive: true });
const R = { ok: [], ko: [], info: {} };
const check = (n, c, x) => { (c ? R.ok : R.ko).push(n + (x !== undefined ? ' -> ' + JSON.stringify(x) : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const T = await C.resolveTarget(argv[0]); const BASE = T.base;
  const b = await C.launch();
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage(); const errs = [], bad = [], reqs = new Set();
  pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  pg.on('pageerror', e => errs.push('pageerror: ' + e.message));
  pg.on('requestfailed', r => bad.push('FAILED ' + r.url()));
  pg.on('response', r => { reqs.add(r.url()); if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
  await pg.goto(BASE + 'index.html'); await pg.waitForTimeout(1500);
  const ver = await pg.evaluate(() => ({ v: PF.version, t: document.title }));
  R.info.version = ver;
  const EXP = C.versionLabel(T.version);
  check('versione: PF.version nel titolo' + (EXP ? ' e uguale a ' + EXP : ''), !!ver.v && ver.t.includes(ver.v) && (!EXP || ver.v === EXP), ver);
  await pg.screenshot({ path: SHOT + '/01-titolo.png' });
  await pg.touchscreen.tap(422, 231); await pg.waitForTimeout(500);
  check('tap GIOCA -> select', await pg.evaluate(() => PF.game.screen) === 'select');
  const tiles = await pg.evaluate(() => PF.menuButtons().slice(0, PF.CHARS.length));
  const chars = await pg.evaluate(() => PF.CHARS.map(c => ({ id: c.id, name: c.name, num: c.num, tag: c.tag, spc: c.mv.spc, sup: c.mv.sup, hp: c.hp })));
  R.info.chars = chars;
  const N = chars.length;
  R.info.numeroPersonaggi = N;
  check('roster non vuoto e una tessera per personaggio', N > 0 && tiles.length === N, { personaggi: N, tessere: tiles.length });
  check('tessere dentro lo schermo, larghe >= 44 px', tiles.every(t => t.x - t.w / 2 >= 0 && t.x + t.w / 2 <= 844 && t.y + t.h / 2 <= 390 && t.w >= 44), tiles.map(t => [Math.round(t.x), Math.round(t.y), Math.round(t.w), Math.round(t.h)]));
  let ov = 0; for (let i = 0; i < tiles.length; i++) for (let j = i + 1; j < tiles.length; j++) { const A = tiles[i], B2 = tiles[j]; if (Math.abs(A.x - B2.x) < (A.w + B2.w) / 2 - 1 && Math.abs(A.y - B2.y) < (A.h + B2.h) / 2 - 1) ov++; }
  check('nessuna sovrapposizione tra le tessere', ov === 0, ov);
  if (tiles.some(t => t.w < 60)) R.info.avvisoTessere = 'tessere piu strette di 60 px: guardare la leggibilita delle scritte negli screenshot (BASSA)';
  for (let i = 1; i < N; i++) {   // la tessera 0 e' gia' selezionata: toccarla la confermerebbe
    await pg.touchscreen.tap(tiles[i].x, tiles[i].y); await pg.waitForTimeout(250);
    const sel = await pg.evaluate(() => PF.game.sel); check('tap tessera ' + chars[i].name + ' la seleziona', sel === i, sel);
    await pg.screenshot({ path: SHOT + '/02-selezione-' + chars[i].id + '.png' });
  }
  await pg.evaluate(() => { PF.game.sel = 0; }); await pg.waitForTimeout(200);
  await pg.screenshot({ path: SHOT + '/02-selezione-' + chars[0].id + '.png' });
  // flusso completo con tocchi: ultimo personaggio del roster -> campo -> VS -> combattimento
  const last = N - 1;
  // il ciclo precedente ha gia' selezionato l'ultimo personaggio: basta un secondo tocco per confermarlo
  if (await pg.evaluate(() => PF.game.sel) !== last) { await pg.touchscreen.tap(tiles[last].x, tiles[last].y); await pg.waitForTimeout(250); }
  await pg.touchscreen.tap(tiles[last].x, tiles[last].y); await pg.waitForTimeout(400);
  if (await pg.evaluate(() => PF.game.screen) === 'opponent') {
    const opp = await pg.evaluate(() => PF.menuButtons()[0]);
    await pg.touchscreen.tap(opp.x, opp.y); await pg.waitForTimeout(150);
    await pg.touchscreen.tap(opp.x, opp.y); await pg.waitForTimeout(300);
    check('sfida libera: scelta del rivale con il tocco', await pg.evaluate(() => PF.game.p2) === 0);
  }
  check('scelta campo dopo personaggio', await pg.evaluate(() => PF.game.screen) === 'field');
  await pg.waitForFunction(() => PF.FIELDS.slice(1).every(f => f.ready), null, { timeout: 10000 }).catch(() => check('campi caricati', false));
  await pg.screenshot({ path: SHOT + '/03-scelta-campo.png' });
  const mb = await pg.evaluate(() => PF.menuButtons());
  await pg.touchscreen.tap(mb[0].x, mb[0].y - 5); await pg.waitForTimeout(250); await pg.touchscreen.tap(mb[0].x, mb[0].y - 5);
  // la schermata VS dura poco: si registra ogni cambio di schermata invece di controllarla in un istante fisso
  const seen = new Set();
  for (let i = 0; i < 80; i++) { seen.add(await pg.evaluate(() => PF.game.screen)); if (i === 3) await pg.screenshot({ path: SHOT + '/04-vs.png' });
    if (await pg.evaluate(() => PF.game.screen === 'fight' && PF.game.phase === 'fight')) break; await pg.waitForTimeout(50); }
  check('schermata VS attraversata', seen.has('vs') || seen.has('fight'), [...seen]);
  const inFight = await pg.evaluate(() => PF.game.screen === 'fight' && PF.game.phase === 'fight');
  check('combattimento avviato dopo il VS', inFight, [...seen]);
  check('il personaggio scelto col tocco e quello in campo', await pg.evaluate(() => PF.game.p1) === last, await pg.evaluate(() => PF.game.p1));
  await pg.screenshot({ path: SHOT + '/05-combattimento-touch.png' });
  // controlli touch
  const btn = await pg.evaluate(() => PF.CTRL.btn.map(b => ({ id: b.id, label: b.label, x: b.x, y: b.y, r: b.r })));
  check('pulsanti A,B,SPECIALE,SUPER', JSON.stringify(btn.map(x => x.label)) === JSON.stringify(['A', 'B', 'SPECIALE', 'SUPER']), btn.map(x => x.label + ':' + x.r * 2));
  const cdp = await ctx.newCDPSession(pg);
  const touch = pts => cdp.send('Input.dispatchTouchEvent', { type: pts.length ? 'touchStart' : 'touchEnd', touchPoints: pts.map((p, i) => ({ x: p.x, y: p.y, id: i + 1 })) });
  for (const id of ['pun', 'kck', 'spc']) { const B = btn.find(x => x.id === id); await pg.evaluate(l => PF.setup(l, (l + 1) % PF.CHARS.length, 46, false), last); await touch([{ x: B.x, y: B.y }]); await sleep(90);
    const r = await pg.evaluate(k => ({ inp: PF.touchIn[k], pose: PF.game.fighters[0].mv && PF.game.fighters[0].mv.pose }), id); await touch([]); await sleep(700); check('touch ' + id + ' attiva comando', r.inp === 1, r); }

  // per ogni personaggio
  const cutinInfo = {};
  for (let a = 0; a < N; a++) {
    const id = chars[a].id, o = (a + 1) % N;
    await pg.evaluate(([a, o]) => { PF.paused = true; PF.setup(a, o, 90, false); PF.dummy = {}; }, [a, o]);
    await sleep(150); await pg.screenshot({ path: SHOT + '/10-fight-' + id + '-start.png' });
    await pg.evaluate(([a, o]) => { PF.setup(a, o, 90, true); PF.dummy = {}; }, [a, o]);
    await sleep(150); await pg.screenshot({ path: SHOT + '/11-fight-' + id + '-specchiato.png' });
    // speciale
    await pg.evaluate(([a, o]) => { PF.paused = true; PF.setup(a, o, 60, false); const F = PF.game.fighters; F[1].hp = 999; PF.dummy = {}; F[0].meter = 50; PF.keyIn.spc = 1; PF.step(1); PF.keyIn.spc = 0; for (let i = 0; i < 12; i++) PF.step(1); }, [a, o]);
    await sleep(150); await pg.screenshot({ path: SHOT + '/12-speciale-' + id + '.png' });
    const spR = await pg.evaluate(() => { const F = PF.game.fighters; const started = !!(F[0].mv); for (let i = 0; i < 120; i++) PF.step(1); return { meter: Math.round(F[0].meter), dmg: 999 - F[1].hp, errors: PF.errors.length }; });
    R.info['speciale-' + id] = spR;
    // super: cut-in
    const ci = await pg.evaluate(([a, o]) => { PF.paused = true; PF.setup(a, o, 90, false); const F = PF.game.fighters; F[1].hp = 999; PF.dummy = {}; F[0].meter = 100; PF.keyIn.sup = 1; PF.step(1); PF.keyIn.sup = 0;
      let cut = null, at = -1; for (let i = 0; i < 90; i++) { PF.step(1); if (PF.game.cutin) { cut = PF.game.cutin.id; at = i; break; } }
      // avanza fino a meta' cut-in (gigantografia completamente entrata) cosi' lo screenshot la mostra
      for (let k = 0; k < 80 && PF.game.cutin && PF.game.superFreeze > 34; k++) PF.step(1);
      return { cut, at, freeze: PF.game.superFreeze, face: !!(cut && PF.FACES && PF.FACES[cut]) }; }, [a, o]);
    await sleep(200); await pg.screenshot({ path: SHOT + '/13-super-cutin-' + id + '.png' });
    cutinInfo[id] = ci;
    check('super ' + id + ': cut-in con gigantografia caricata', !!ci.cut && ci.face, ci);
    const supR = await pg.evaluate(() => { const F = PF.game.fighters; for (let i = 0; i < 500; i++) PF.step(1); return { meter: Math.round(F[0].meter * 10) / 10, dmg: 999 - F[1].hp, state: F[0].state, cut: !!PF.game.cutin, errors: PF.errors.length }; });
    R.info['super-' + id] = supR;
    check('super ' + id + ': barra consumata, danno > 0, nessun blocco', supR.meter < 100 && supR.dmg > 0 && supR.state !== 'move', supR);
    check('super ' + id + ': danno intorno a 25 (20-32)', supR.dmg >= 20 && supR.dmg <= 32, supR.dmg);
    await pg.evaluate(([a, o]) => { PF.paused = true; PF.setup(a, o, 90, false); const F = PF.game.fighters; F[1].hp = 999; PF.dummy = {}; F[0].meter = 100; PF.keyIn.sup = 1; PF.step(1); PF.keyIn.sup = 0; for (let i = 0; i < 110; i++) PF.step(1); }, [a, o]);
    await sleep(150); await pg.screenshot({ path: SHOT + '/14-super-azione-' + id + '.png' });
  }
  R.info.cutin = cutinInfo;
  // controllo statico: i pulsanti touch non vengono disegnati durante un cut-in
  if (T.dir) { const src = fs.readFileSync(path.join(T.dir, 'game.js'), 'utf8');
    check('codice: pulsanti touch nascosti durante i cut-in (if (!game.cutin) drawTouchControls())', /if\s*\(\s*!game\.cutin\s*\)\s*drawTouchControls\(\)/.test(src)); }
  R.info.pfErrors = await pg.evaluate(() => PF.errors.slice(0, 10));
  // prestazioni
  await pg.evaluate(n => { PF.paused = false; PF.setup(n - 1, n - 2, 120, false); PF.dummy = null; }, N);
  const fps = await pg.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); function f() { n++; if (performance.now() - t0 < 4000) requestAnimationFrame(f); else res(n / 4); } requestAnimationFrame(f); }));
  R.info.fps = Math.round(fps * 100) / 100;
  check('prestazioni: almeno 55 fps in 4 s di combattimento', fps >= 55, R.info.fps);
  R.info.audio = await pg.evaluate(async () => { try { const a = await PF.audioTest(); return Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v.peak + '/' + v.nan])); } catch (e) { return String(e); } });
  if (typeof R.info.audio === 'object') check('audio: tutti gli effetti e la musica con segnale e senza NaN', Object.values(R.info.audio).every(v => { const [p, n] = v.split('/'); return +p > 0.015 && +n === 0; }), R.info.audio);
  else check('audio: PF.audioTest disponibile', false, R.info.audio);

  // verticale 390x844: avviso RUOTA IL TELEFONO
  const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p2 = await ctx2.newPage(); const errs2 = [];
  p2.on('pageerror', e => errs2.push(e.message)); p2.on('console', m => { if (m.type() === 'error') errs2.push(m.text()); });
  await p2.goto(BASE + 'index.html'); await p2.waitForTimeout(1200);
  const rot = await p2.evaluate(() => { const e = document.getElementById('ruota'); return e ? getComputedStyle(e).display : 'assente'; });
  await p2.screenshot({ path: SHOT + '/06-verticale-390x844.png' });
  check('telefono in verticale 390x844: avviso «RUOTA IL TELEFONO» visibile', rot === 'flex', rot);
  check('verticale: nessun errore', errs2.length === 0, errs2);
  await ctx2.close();

  R.info.requestsCount = reqs.size; R.info.bad = bad; R.info.errs = errs.slice(0, 15);
  check('nessun errore in console / richiesta fallita / 404', errs.length === 0 && bad.length === 0, { errs: errs.slice(0, 5), bad: bad.slice(0, 5) });
  check('nessun errore registrato dal gioco (PF.errors)', R.info.pfErrors.length === 0, R.info.pfErrors);
  R.info.bersaglio = BASE; R.info.screenshot = SHOT;
  console.log(JSON.stringify({ ok: R.ok.length, ko: R.ko, info: R.info }, null, 1));
  await b.close(); await T.close();
  process.exitCode = R.ko.length ? 1 : 0;
})().catch(e => { console.log('FATAL', e); process.exit(1); });
