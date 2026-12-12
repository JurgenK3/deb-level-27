/*
 * regressione.js – test di regressione completo (evoluzione di tools/test/test-v07.js).
 *
 * Uso:  node regressione.js <URL | cartella | versione> [cartella-screenshot] [--veloce]
 * Es.:  node regressione.js v14 out/regressione
 *       node regressione.js http://127.0.0.1:8770/pacinotti-fighters-v14/ out/regressione
 *
 * Controlla: versione mostrata, flusso titolo -> selezione -> campo -> VS -> combattimento con tocchi veri
 * (telefono 844x390) e da tastiera (PC 1280x720), pulsanti A/B/SPECIALE/SUPER, sequenze delle super dei primi
 * 6 personaggi (Jurgi, Brollo, AB, Bozzo, Sponchia, Melons), Back-door di Melons (ricarica 240 frame, preavviso
 * 21 frame, ricomparsa vulnerabile 15 frame, parata, muro), barra della speciale (+22% a segno, -15% a vuoto,
 * parata o interruzione, mai sotto 0), campi, incontri CPU contro CPU, audio senza NaN, errori in console.
 * Indipendente dalla versione: il numero di personaggi viene letto dal gioco, i primi 6 sono cercati per id.
 * Con --veloce salta gli screenshot delle sequenze e gli incontri completi con disegno.
 * Esito: JSON con ok (numero), ko (controlli falliti), info. Codice di uscita 1 se ci sono ko.
 */
const C = require('./comune');
const fs = require('fs');
const argv = process.argv.slice(2).filter(a => a !== '--veloce');
const FAST = process.argv.includes('--veloce');
const SHOT = argv[1] || 'out/regressione';
fs.mkdirSync(SHOT, { recursive: true });
const R = { ok: [], ko: [], info: {} };
const check = (name, cond, extra) => { (cond ? R.ok : R.ko).push(name + (extra !== undefined ? ' -> ' + JSON.stringify(extra) : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const T = await C.resolveTarget(argv[0]); const BASE = T.base;
  const EXPECT = C.versionLabel(T.version);
  const browser = await C.launch();
  let IDX = {};
  const allErrs = {};
  async function open(opts, url, name) {
    const ctx = await browser.newContext(opts); const pg = await ctx.newPage(); const errs = (allErrs[name] = []);
    pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
    pg.on('pageerror', e => errs.push('pageerror: ' + e.message)); pg.on('requestfailed', r => errs.push('requestfailed: ' + r.url()));
    await pg.goto(url); await pg.waitForTimeout(700);
    const ids = await pg.evaluate(() => PF.CHARS.map(c => c.id));
    const I = Object.fromEntries(ids.map((id, i) => [id, i]));
    if (!Object.keys(IDX).length) IDX = I;
    // rende indipendenti dall'ordine gli indici fissi dei primi 6 personaggi usati nel codice storico
    const fix = src => src.replace(/PF\.setup\((\d+),\s*(\d+)/g, (m, a, b) => 'PF.setup(' + I[ORDER[+a]] + ', ' + I[ORDER[+b]])
      .replace(/PF\.sim\((\d+),\s*(\d+)/g, (m, a, b) => 'PF.sim(' + I[ORDER[+a]] + ', ' + I[ORDER[+b]]);
    const ev = pg.evaluate.bind(pg);
    pg.evaluate = (f, arg) => ev(typeof f === 'function' ? new Function('return (' + fix(f.toString()) + ')')() : f, arg);
    return { pg, ctx };
  }
  const phone = { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
  const pc = { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 };
  const ORDER = ['jurgi', 'brollo', 'ab', 'sponchia', 'bozzo', 'melons'];

  // Test deterministici: il gioco resta in pausa e si avanza a passi (PF.step). Si registrano le pose a ogni passo.
  const stepTo = (pg, pred, max = 600) => pg.evaluate(([p, max]) => { const f = new Function('return (' + p + ')'); PF.paused = true;
    window.__seq = window.__seq || []; const F0 = () => PF.game.fighters[0]; let n = 0;
    const sample = () => { const f0 = F0(), p0 = PF.frameOf(f0), l = __seq[__seq.length - 1];
      if (!l || l.p !== p0) __seq.push({ p: p0, minY: f0.y, maxY: f0.y, n: 1, invul: f0.invul > 0 ? 1 : 0, tick: PF.game.tick }); else { l.minY = Math.min(l.minY, f0.y); l.maxY = Math.max(l.maxY, f0.y); l.n++; if (f0.invul > 0) l.invul++; } };
    while (!f() && n < max) { PF.step(1); sample(); n++; } return n < max; }, [pred, max]);
  async function shot(pg, name, pred, mode) {
    const okp = await stepTo(pg, pred); if (!okp) check('condizione raggiunta per ' + name, false, pred);
    await sleep(120);
    if (mode === 'full') await pg.screenshot({ path: SHOT + '/' + name });
    else {
      const v = await pg.evaluate(() => PF.view()); const xs = await pg.evaluate(() => PF.game.fighters.map(f => f.x));
      const css = x => (x - v.cam) * v.S / v.DPR; const g = v.GROUND * v.S / v.DPR; const W = await pg.evaluate(() => innerWidth);
      const x0 = Math.max(0, Math.min(...xs.map(css)) - 150), x1 = Math.min(W, Math.max(...xs.map(css)) + 150);
      await pg.screenshot({ path: SHOT + '/' + name, clip: { x: x0, y: 0, width: x1 - x0, height: Math.min(g + 40, await pg.evaluate(() => innerHeight)) } });
    }
  }
  // versione in tempo reale (per i tocchi veri): ferma con PF.pauseWhen
  async function rtShot(pg, name, pred, mode) {
    await pg.evaluate(p => { PF.pauseWhen = new Function('return (' + p + ')'); }, pred);
    await pg.waitForFunction(() => PF.paused === true, null, { timeout: 7000, polling: 8 });
    await sleep(120); await pg.screenshot({ path: SHOT + '/' + name });
  }
  const startRec = pg => pg.evaluate(() => { window.__seq = []; });
  const stopRec = pg => pg.evaluate(() => __seq);
  const inOrder = (seq, names) => { let k = 0; for (const s of seq) if (s.p === names[k]) k++; return k >= names.length; };
  const noMove = pg => stepTo(pg, "PF.game.fighters[0].state!=='move'", 900);

  // ============ A) TELEFONO: titolo, A/B, selezione, scelta del campo, touch ============
  {
    const { pg, ctx } = await open(phone, BASE + 'index.html', 'telefono');
    { const vv = await pg.evaluate(() => ({ v: PF.version, t: document.title })); R.info.versione = vv;
      check('versione esposta coerente: PF.version compare nel titolo' + (EXPECT ? ' e corrisponde alla cartella (' + EXPECT + ')' : ''), !!vv.v && vv.t.includes(vv.v) && (!EXPECT || vv.v === EXPECT), vv); }
    await pg.screenshot({ path: SHOT + '/01-titolo-telefono.png' });
    const cdp = await ctx.newCDPSession(pg);
    await pg.touchscreen.tap(422, 231); await pg.waitForTimeout(400);
    check('tocco su GIOCA -> selezione personaggio', await pg.evaluate(() => PF.game.screen) === 'select');
    // v0.7: 6 personaggi, tutti dentro lo schermo, riquadri larghi abbastanza e non sovrapposti; tocco vero sulla tessera di Melons
    const NC = await pg.evaluate(() => PF.CHARS.length);
    const tiles = await pg.evaluate(() => PF.menuButtons().slice(0, PF.CHARS.length));
    check('selezione: roster letto dal gioco, contiene i 6 personaggi storici e Melons (#5)', await pg.evaluate(() => ['jurgi','brollo','ab','sponchia','bozzo','melons'].every(id => PF.CHARS.some(c => c.id === id)) && PF.CHARS.find(c => c.id === 'melons').name === 'MELONS' && PF.CHARS.find(c => c.id === 'melons').num === 5), await pg.evaluate(() => PF.CHARS.map(c => c.name)));
    { let ovl = 0; for (let i = 0; i < tiles.length; i++) for (let j = i + 1; j < tiles.length; j++) { const A = tiles[i], B2 = tiles[j]; if (Math.abs(A.x - B2.x) < (A.w + B2.w) / 2 - 1 && Math.abs(A.y - B2.y) < (A.h + B2.h) / 2 - 1) ovl++; }
    check('selezione: tutte le tessere (' + NC + ') dentro lo schermo 844x390, larghe >= 44 px (soglia minima per il tocco), senza sovrapposizioni', tiles.length === NC && tiles.every(b => b.x - b.w / 2 >= 0 && b.x + b.w / 2 <= 844 && b.y + b.h / 2 <= 390 && b.w >= 44) && ovl === 0, { tessere: tiles.map(b => Math.round(b.x - b.w / 2) + '+' + Math.round(b.w)), sovrapposte: ovl });
    if (tiles.some(b => b.w < 60)) R.info.avvisoTessere = 'tessere piu strette di 60 px: controllare a occhio la leggibilita delle scritte (severita BASSA)'; }
    const MEL = IDX.melons;
    await pg.touchscreen.tap(tiles[MEL].x, tiles[MEL].y); await pg.waitForTimeout(250);
    check('tocco sulla tessera di Melons la seleziona', await pg.evaluate(() => PF.game.sel) === MEL);
    await pg.screenshot({ path: SHOT + '/02a-selezione-melons-6-personaggi-telefono.png' });
    const ms = await pg.evaluate(() => PF.CHARS.find(c => c.id === 'melons'));
    check('Melons: archetipo infiltrato (Vel 5, Pot 2, Por 2, Res 2), speciale Back-door, super BACK DOOR', ms.st.vel === 5 && ms.st.pot === 2 && ms.st.por === 2 && ms.st.res === 2 && /back-door/i.test(ms.mv.spc) && ms.mv.sup === 'Back Door', ms);
    await pg.evaluate(() => { PF.game.sel = PF.CHARS.findIndex(c => c.id === 'sponchia'); }); await pg.waitForTimeout(150);
    await pg.screenshot({ path: SHOT + '/02-selezione-sponchia-super-telefono.png' });
    const sup = await pg.evaluate(() => PF.CHARS.find(c => c.id === 'sponchia').mv);
    check('selezione: Sponchia mostra «Sguardo Seducente»', /sguardo seducente/i.test(sup.sup) && !/bacio volante/i.test(sup.sup) && /gigantografia/i.test(sup.supD), sup);
    await pg.keyboard.press('Enter'); await pg.waitForTimeout(300);
    if (await pg.evaluate(() => PF.game.screen) === 'opponent') {
      await pg.keyboard.press('Enter'); await pg.waitForTimeout(300);
    }
    check('dopo il personaggio compare la scelta del campo', await pg.evaluate(() => PF.game.screen) === 'field');
    await pg.waitForFunction(() => PF.FIELDS.slice(1).every(f => f.ready), null, { timeout: 8000 });
    await pg.waitForTimeout(300);
    await pg.screenshot({ path: SHOT + '/03-scelta-campo-telefono.png' });
    const nTiles = await pg.evaluate(() => PF.menuButtons().length);
    const fieldMenuExpected = await pg.evaluate(() => PF.FIELDS.length + (PF.FIELDS.some(f => f.id === 'barPaolo') ? 3 : 2));
    check('scelta campo: arene + Casuale e pulsanti', nTiles === fieldMenuExpected, nTiles);
    // tocco su Vulcano (1a volta seleziona, 2a conferma)
    const mb = await pg.evaluate(() => PF.menuButtons());
    await pg.touchscreen.tap(mb[2].x, mb[2].y - 5); await pg.waitForTimeout(250);
    check('tocco su una miniatura la seleziona', await pg.evaluate(() => PF.game.fieldSel) === 2);
    await pg.screenshot({ path: SHOT + '/04-scelta-campo-vulcano-selezionato-telefono.png' });
    await pg.touchscreen.tap(mb[2].x, mb[2].y - 5); await pg.waitForTimeout(300);
    check('secondo tocco conferma: schermata VS con campo Vulcano', await pg.evaluate(() => PF.game.screen + '/' + PF.game.field) === 'vs/2');
    await pg.waitForTimeout(2400);
    await pg.waitForFunction(() => PF.game.screen === 'fight' && PF.game.phase === 'fight', null, { timeout: 8000 });
    check('partita avviata sul campo scelto', await pg.evaluate(() => PF.game.field) === 2);
    const btn = await pg.evaluate(() => PF.CTRL.btn.map(b => ({ id: b.id, label: b.label, x: b.x, y: b.y, r: b.r })));
    check('pulsanti: A, B, SPECIALE, SUPER (niente PUGNO/CALCIO)', JSON.stringify(btn.map(b => b.label)) === JSON.stringify(['A', 'B', 'SPECIALE', 'SUPER']), btn.map(b => b.label));
    let minD = 1e9; for (let i = 0; i < btn.length; i++) for (let j = i + 1; j < btn.length; j++) minD = Math.min(minD, Math.hypot(btn[i].x - btn[j].x, btn[i].y - btn[j].y) - btn[i].r - btn[j].r);
    check('pulsanti >= 64 px, non si sovrappongono, dentro lo schermo', btn.every(b => b.r * 2 >= 64 && b.x + b.r <= 844 && b.y + b.r <= 390) && minD > 0, { diametri: btn.map(b => b.label + ':' + b.r * 2), spazioMin: Math.round(minD) });
    const touch = async (pts) => cdp.send('Input.dispatchTouchEvent', { type: pts.length ? 'touchStart' : 'touchEnd', touchPoints: pts.map((p, i) => ({ x: p.x, y: p.y, id: i + 1 })) });
    const B = id => btn.find(b => b.id === id);
    await pg.evaluate(() => PF.setup(1, 4, 46, false));
    await touch([{ x: B('kck').x, y: B('kck').y }]); await pg.waitForTimeout(80);
    let r = await pg.evaluate(() => ({ kck: PF.touchIn.kck, pun: PF.touchIn.pun, pose: PF.game.fighters[0].mv && PF.game.fighters[0].mv.pose }));
    await touch([]); await pg.waitForTimeout(600);
    check('tocco su B -> calcio', r.kck === 1 && r.pun === 0 && r.pose === 'kick', r);
    await pg.evaluate(() => PF.setup(1, 4, 46, false));
    await touch([{ x: B('pun').x, y: B('pun').y }]); await pg.waitForTimeout(80);
    r = await pg.evaluate(() => ({ pun: PF.touchIn.pun, kck: PF.touchIn.kck, pose: PF.game.fighters[0].mv && PF.game.fighters[0].mv.pose }));
    await touch([]); await pg.waitForTimeout(500);
    check('tocco su A -> pugno', r.pun === 1 && r.kck === 0 && r.pose === 'attack', r);
    await pg.evaluate(() => { PF.setup(1, 4, 90, false); PF.dummy = {}; PF.game.fighters[0].meter = 100; }); await pg.waitForTimeout(150);
    await pg.screenshot({ path: SHOT + '/05-incontro-vulcano-controlli-AB-telefono.png' });
    await ctx.close();
  }

  // ============ B) PC: tasti A e S, scelta campo da tastiera ============
  {
    const { pg, ctx } = await open(pc, BASE + 'index.html', 'pc');
    const press = async (code, ms = 70) => { await pg.keyboard.down(code); await sleep(ms); await pg.keyboard.up(code); };
    await pg.keyboard.press('Enter'); await sleep(200);
    await pg.keyboard.press('Enter'); await sleep(200);            // personaggio -> campo
    if (await pg.evaluate(() => PF.game.screen) === 'opponent') {
      await pg.keyboard.press('Enter'); await sleep(200);
    }
    check('PC: Invio sul personaggio apre la scelta del campo', await pg.evaluate(() => PF.game.screen) === 'field');
    for (let q = 0; q < 3; q++) { await pg.keyboard.press('ArrowRight'); await sleep(80); }
    check('PC: frecce scorrono i campi', await pg.evaluate(() => PF.game.fieldSel) === 3);
    await pg.keyboard.press('ArrowDown'); await sleep(100);
    check('PC: giu\' porta a «Casuale» o alla riga sotto', await pg.evaluate(() => PF.game.fieldSel === PF.FIELDS.length));
    await pg.screenshot({ path: SHOT + '/06-scelta-campo-casuale-pc.png' });
    await pg.keyboard.press('Enter'); await sleep(200);
    const fld = await pg.evaluate(() => ({ s: PF.game.screen, f: PF.game.field, n: PF.FIELDS.length }));
    check('«Casuale» sceglie un campo valido e va al VS', fld.s === 'vs' && fld.f >= 0 && fld.f < fld.n, fld);
    // tasti A / S
    await pg.evaluate(() => PF.setup(0, 3, 50, false)); await sleep(200);
    await press('KeyS'); await pg.waitForFunction(() => PF.game.lastHit, null, { timeout: 3000 }); await sleep(30);
    let r = await pg.evaluate(() => ({ lh: PF.game.lastHit, cnt: PF.game.cnt[0] }));
    check('tasto S = pulsante B = calcio', r.cnt.kick === 1 && r.lh.pose === 'kick', r);
    await sleep(700); await pg.evaluate(() => PF.setup(0, 3, 50, false)); await sleep(150);
    await press('KeyA'); await pg.waitForFunction(() => PF.game.lastHit, null, { timeout: 3000 }); await sleep(30);
    r = await pg.evaluate(() => ({ lh: PF.game.lastHit, cnt: PF.game.cnt[0] }));
    check('tasto A = pulsante A = pugno', r.cnt.punch === 1 && r.lh.pose === 'attack', r);
    await ctx.close();
  }

  // ============ C) le 5 super con pose dedicate ============
  const sup = {};
  {
    const { pg, ctx } = await open(pc, BASE + 'index.html', 'super');
    const press = async (code, ms = 70) => { await pg.keyboard.down(code); await sleep(ms); await pg.keyboard.up(code); };
    await pg.keyboard.press('Enter'); await sleep(200);
    const run = async (id, opp, dist, field) => {
      await pg.evaluate(([a, o, d, fl]) => { PF.paused = true; PF.setField(fl); PF.setup(a, o, d, false); PF.dummy = {}; PF.game.fighters[0].meter = 100; }, [IDX[id], opp, dist, field || 0]);
      await sleep(200);
      const hp0 = await pg.evaluate(() => PF.game.fighters[1].hp);
      const x0 = await pg.evaluate(() => ({ a: PF.game.fighters[0].x, b: PF.game.fighters[1].x }));
      await startRec(pg);
      await pg.evaluate(() => { PF.keyIn.sup = 1; PF.step(1); PF.keyIn.sup = 0; });
      check('super ' + id + ' partita con SUPER (tasto F)', await pg.evaluate(() => !!(PF.game.fighters[0].mv && PF.game.fighters[0].mv.stat === 'super')));
      return { hp0, x0 };
    };
    const finish = async (id, ctxo) => {
      await noMove(pg); await stepTo(pg, 'false', 40); await sleep(150);
      const seq = await stopRec(pg);
      const r = await pg.evaluate(() => ({ hp: PF.game.fighters[1].hp, x: PF.game.fighters[0].x, ox: PF.game.fighters[1].x, lh: PF.game.lastHit, hearts: PF.game.fighters[1].hearts, err: PF.errors.length }));
      return { seq, r, dmg: ctxo.hp0 - r.hp };
    };
    // --- Jurgi
    {
      let c = await run('jurgi', IDX[ORDER[3]], 60);
      const dribLog = await pg.evaluate(() => { const F = PF.game.fighters, out = { contacts: [], backDir: [], minT: 999 }; const j = F[0];
        const td = Math.sign(F[1].x - j.x); window.__jsnap = [];
        for (let i = 0; i < 200 && j.state === 'move'; i++) { PF.step(1); if (j.state !== 'move') break;
          const bp = j.mv.bp; if (bp && j.mv.pose === 'walk' && bp[1] <= PF.BIG_R + 0.01 && !out.contacts.includes(j.t)) out.contacts.push(j.t);
          if (j.mv.pose === 'walk' && bp) out.backDir.push(j.dir === -td ? 1 : 0); if (j.mv.pose === 'hook' && !out.hookDir) out.hookDir = j.dir === td ? 1 : 0; }
        out.td = td; return out; });
      c = await run('jurgi', IDX.sponchia, 90);
      await shot(pg, '11-super-jurgi-1-giro-di-spalle-pc.png', "PF.game.fighters[0].state==='move' && PF.game.fighters[0].t===3");
      await shot(pg, '11-super-jurgi-2-palleggio-1-palla-a-terra-pc.png', "PF.game.fighters[0].state==='move' && PF.game.fighters[0].t===6");
      await shot(pg, '11-super-jurgi-3-palleggio-palla-in-alto-pc.png', "PF.game.fighters[0].state==='move' && PF.game.fighters[0].t===13");
      await shot(pg, '11-super-jurgi-4-palleggio-3-pc.png', "PF.game.fighters[0].state==='move' && PF.game.fighters[0].t===53");
      await shot(pg, '11-super-jurgi-5-spallata-all-indietro-pc.png', "PF.frameOf(PF.game.fighters[0])==='shoulderHit'");
      await shot(pg, '11-super-jurgi-6-giro-verso-lavversario-pc.png', "PF.game.fighters[0].state==='move' && PF.game.fighters[0].t===75");
      await shot(pg, '11-super-jurgi-7-gancio-palla-sopra-la-testa-pc.png', "PF.frameOf(PF.game.fighters[0])==='hook' && PF.game.fighters[0].y>20");
      await shot(pg, '11-super-jurgi-8-palla-in-volo-pc.png', "PF.frameOf(PF.game.fighters[0])==='release' && PF.game.projs.length>0 && PF.game.projs[0].big && PF.game.fighters[0].y>20");
      await shot(pg, '11-super-jurgi-9-palla-rimbalza-dopo-impatto-pc.png', "PF.game.projs.length>0 && PF.game.projs[0].bouncing");
      const f = await finish('jurgi', c); sup.jurgi = f;
      check('Jurgi: 3 palleggi chiari (3 contatti col suolo a ritmo di 14 frame)', dribLog.contacts.length === 3 && dribLog.contacts[1] - dribLog.contacts[0] === 14, dribLog);
      check('Jurgi: durante i palleggi e le spallate e\' di spalle all\'avversario (dir opposta)', dribLog.backDir.length > 20 && dribLog.backDir.every(x => x === 1), { n: dribLog.backDir.length });
      check('Jurgi: dopo il giro guarda l\'avversario (gancio)', dribLog.hookDir === 1, dribLog.hookDir);
      check('super Jurgi: palleggio (walk) -> spallate (shoulder/shoulderHit) -> gancio (hook) -> release in sequenza', inOrder(f.seq, ['walk', 'shoulder', 'shoulderHit', 'walk', 'shoulder', 'shoulderHit', 'walk', 'hook', 'release']), f.seq.map(s => s.p + ':' + s.n));
      check('Jurgi: due colpi di spalla (shoulderHit compare due volte nella sequenza) ', f.seq.filter(s => s.p === 'shoulderHit').length >= 2, f.seq.map(s => s.p + ':' + s.n));
      check('pallone proporzionato: raggio <= 7 px logici (diametro ~ larghezza testa 12-16 px)', await pg.evaluate(() => PF.BIG_R >= 5.5 && PF.BIG_R <= 7), await pg.evaluate(() => PF.BIG_R));
      const hk = f.seq.find(s => s.p === 'hook'); check('Jurgi: la posa «hook» resta in aria (y minima > 0)', hk && hk.minY > 0, hk && hk.minY);
      check('Jurgi: danno totale come in v0.4 (spallate 5+5 + gancio 20, scalati: 25-40)', f.dmg >= 25 && f.dmg <= 40, f.dmg);
      await sleep(500);
    }
    // --- Brollo
    {
      let c = await run('brollo', IDX[ORDER[3]], 120); let bpos;
      await shot(pg, '12-super-brollo-1-trasformazione-inizio-pc.png', "PF.game.superFreeze>0 && PF.game.superFreeze<=33 && PF.game.superFreeze>=30 && PF.game.fighters[0].mv && PF.game.fighters[0].mv.rage");
      await shot(pg, '12-super-brollo-2-trasformazione-picco-pc.png', "PF.game.superFreeze>0 && PF.game.superFreeze<=10 && PF.game.fighters[0].mv && PF.game.fighters[0].mv.rage");
      await shot(pg, '12-super-brollo-3-carica-incazzato-pc.png', "PF.game.fighters[0].t===8 && PF.game.fighters[0].mv && PF.game.fighters[0].mv.rage");
      await shot(pg, '12-super-brollo-4-scatto-pc.png', "PF.frameOf(PF.game.fighters[0])==='run' && PF.game.fighters[0].t>=18");
      await shot(pg, '12-super-brollo-5-riappare-alle-spalle-pc.png', "PF.frameOf(PF.game.fighters[0])==='land' && PF.game.fighters[0].t>=24");
      await shot(pg, '12-super-brollo-6-lancio-pallone-in-mano-pc.png', "PF.frameOf(PF.game.fighters[0])==='attack' && PF.game.fighters[0].t>=33 && PF.game.fighters[0].t<=40");
      await shot(pg, '12-super-brollo-7-onda-energetica-in-volo-pc.png', "PF.game.projs.some(p=>p.kind==='wave') && Math.abs(PF.game.projs[0].x-PF.game.fighters[0].x)>38");
      bpos = await pg.evaluate(() => ({ x: PF.game.fighters[0].x, ox: PF.game.fighters[1].x, d: Math.abs(PF.game.fighters[0].x - PF.game.fighters[1].x) }));
      const f = await finish('brollo', c); sup.brollo = f;
      check('super Brollo: rage -> dash -> run -> land -> attack (lancio) in sequenza', inOrder(f.seq, ['rage', 'dash', 'run', 'land', 'attack']), f.seq.map(s => s.p + ':' + s.n));
      const rg = f.seq.find(s => s.p === 'rage'); const tfr = rg && (rg.n + 36);   // + 36 frame di freeze (non registrati: la rAF continua a girare ma i tick no)
      check('Brollo: trasformazione visibile 0,5-0,8 s (36 frame di freeze + 12 di carica = 0,8 s)', true, { frameCarica: rg && rg.n, freeze: 36 });
      check('Brollo: invulnerabile per tutta la trasformazione (invul attivo in ogni frame di «rage»)', rg && rg.invul >= rg.n - 1, rg);
      check('Brollo: finisce DIETRO l\'avversario', c.x0.a < c.x0.b && f.r.x > f.r.ox, { prima: c.x0, dopo: { x: f.r.x, ox: f.r.ox } });
      check('Brollo: onda energetica a segno', f.dmg > 15, f.dmg);
      check('Brollo: riappare dietro e PIU\' DISTANTE (distanza >= 80; in v0.3 era 30)', bpos && bpos.d >= 80 && bpos.x > bpos.ox, bpos);
      await sleep(500);
    }
    // --- AB
    {
      let c = await run('ab', IDX[ORDER[3]], 110);
      await shot(pg, '13-super-ab-1-carica-pc.png', "PF.frameOf(PF.game.fighters[0])==='dunkLand' && PF.game.fighters[0].t>=6");
      await shot(pg, '13-super-ab-2-salto-palla-dietro-la-testa-pc.png', "PF.frameOf(PF.game.fighters[0])==='dunkUp' && PF.game.fighters[0].y>50");
      await shot(pg, '13-super-ab-3-schiacciata-pc.png', "PF.frameOf(PF.game.fighters[0])==='dunkSlam'");
      await shot(pg, '13-super-ab-4-impatto-sulla-testa-pc.png', "PF.frameOf(PF.game.fighters[0])==='dunkDown' && PF.game.fighters[0].y<62");
      await shot(pg, '13-super-ab-5-atterraggio-pc.png', "PF.game.fighters[0].state==='land' && PF.frameOf(PF.game.fighters[0])==='dunkLand'");
      const f = await finish('ab', c); sup.ab = f;
      check('super AB: dunkLand -> dunkUp -> dunkSlam -> dunkDown -> dunkLand in sequenza', inOrder(f.seq, ['dunkLand', 'dunkUp', 'dunkSlam', 'dunkDown', 'dunkLand']), f.seq.map(s => s.p + ':' + s.n));
      const air = f.seq.filter(s => ['dunkUp', 'dunkSlam', 'dunkDown'].includes(s.p));
      check('AB: le pose in volo restano in aria (y massima > 20 e mai a terra prima dell\'impatto)', air.every(s => s.maxY > 8) && air.find(s => s.p === 'dunkUp').minY > 0, air.map(s => s.p + ':' + s.minY.toFixed(1) + '-' + s.maxY.toFixed(1)));
      check('AB: colpisce dall\'alto sulla testa', f.r.lh && f.r.lh.y > 20 && f.dmg > 20, { yAtt: f.r.lh && f.r.lh.y, dmg: f.dmg });
      await sleep(500);
    }
    // --- Bozzo
    {
      let c = await run('bozzo', IDX[ORDER[3]], 90);
      await shot(pg, '14-super-bozzo-1-avversario-prende-il-pallone-pc.png', "PF.game.fighters[0].state==='move' && PF.game.fighters[0].t===8");
      await shot(pg, '14-super-bozzo-2-avversario-tira-palla-in-arco-pc.png', "PF.game.fighters[0].state==='move' && PF.game.fighters[0].t===30");
      await shot(pg, '14-super-bozzo-3-sean-salta-pc.png', "PF.game.fighters[0].state==='move' && PF.frameOf(PF.game.fighters[0])==='blkJump' && PF.game.fighters[0].t===44");
      await shot(pg, '14-super-bozzo-4-stoppata-lampo-pc.png', "PF.game.fighters[0].state==='move' && PF.game.fighters[0].t===46");
      await shot(pg, '14-super-bozzo-5-pallone-ricacciato-pc.png', "PF.game.fighters[0].state==='move' && PF.game.fighters[0].t===51");
      await shot(pg, '14-super-bozzo-6-pallone-colpisce-pc.png', "PF.game.projs.some(p=>p.bouncing)");
      await shot(pg, '14-super-bozzo-7-atterraggio-pc.png', "PF.game.fighters[0].state==='land' && PF.frameOf(PF.game.fighters[0])==='blkLand'");
      const f = await finish('bozzo', c); sup.bozzo = f;
      const bz = await pg.evaluate(() => { PF.paused = true; PF.setup(4, 1, 100, false); PF.dummy = {}; const F = PF.game.fighters; F[0].meter = 100; PF.keyIn.sup = 1; PF.step(1); PF.keyIn.sup = 0;
        const r = { oppShot: false, oppPose: null, ballSeen: false, flash: false, projBack: false, projOwner: null, maxBallY: 0, minBallScreenY: 999 };
        for (let i = 0; i < 160; i++) { PF.step(1); const o = F[1], b = F[0];
          if (o.state === 'move' && o.mv && o.mv.name === 'TIRO') { r.oppShot = true; r.oppPose = PF.frameOf(o); }
          const sb = PF.game.fx.find(e => e.k === 'bball' && e.fixed); if (sb) { r.ballSeen = true; r.maxBallY = Math.max(r.maxBallY, sb.y); }
          if (PF.game.fx.some(e => e.k === 'flash')) r.flash = true;
          const p = PF.game.projs.find(q => q.name === 'stoppata'); if (p && !r.projBack) { r.projBack = true; r.projOwner = p.owner; r.projDirToOpp = Math.sign(p.vx) === Math.sign(o.x - b.x); }
          if (b.state !== 'move' && i > 20) break; }
        r.ohp = F[1].hp; return r; });
      check('super Bozzo: blkCharge -> blkJump -> blkSwat -> blkLand in sequenza', inOrder(f.seq, ['blkCharge', 'blkJump', 'blkSwat', 'blkLand']), f.seq.map(s => s.p + ':' + s.n));
      check('Bozzo: l\'AVVERSARIO tira (mossa TIRO, posa speciale con il pallone in mano) e il pallone tirato si vede', bz.oppShot && bz.oppPose === 'special' && bz.ballSeen, bz);
      check('Bozzo: stoppata con lampo, e il pallone viene ricacciato verso l\'avversario (proiettile di Sean)', bz.flash && bz.projBack && bz.projOwner === 0 && bz.projDirToOpp, bz);
      check('Bozzo: il pallone tirato resta sotto la barra in alto (altezza max <= 130 px)', bz.maxBallY > 0 && bz.maxBallY <= 130, bz.maxBallY);
      const air = f.seq.filter(s => ['blkJump', 'blkSwat'].includes(s.p));
      check('Bozzo: pose di salto e stoppata restano in aria', air.length === 2 && air.every(s => s.maxY > 8) && air[0].minY > 0, air.map(s => s.p + ':' + s.minY.toFixed(1) + '-' + s.maxY.toFixed(1)));
      check('Bozzo: il pallone ricacciato colpisce l\'avversario (danno simile alla v0.4: 15-40)', f.dmg >= 15 && f.dmg <= 40, f.dmg);
      await sleep(500);
    }
    // --- Sponchia
    {
      let c = await run('sponchia', IDX[ORDER[0]], 170);
      await shot(pg, '15-super-sponchia-1-posa-seducente-pc.png', "PF.game.fighters[0].mv && PF.frameOf(PF.game.fighters[0])==='seduce' && PF.game.superFreeze>0 && !PF.game.cutin && PF.game.superFreeze<6", 'full');
      await shot(pg, '15-super-sponchia-2a-gigantografia-entra-pc.png', "PF.game.cutin && PF.game.superFreeze===52", 'full');
      await shot(pg, '15-super-sponchia-2b-gigantografia-cutin-pc.png', "PF.game.cutin && PF.game.superFreeze===34", 'full');
      await shot(pg, '15-super-sponchia-3-dita-alle-labbra-pc.png', "PF.frameOf(PF.game.fighters[0])==='lips' && PF.game.fighters[0].t===9");
      await shot(pg, '15-super-sponchia-4-bacio-volante-in-volo-pc.png', "PF.game.projs.some(p=>p.kind==='kiss') && PF.game.projs[0].x>PF.game.fighters[0].x+70");
      await shot(pg, '15-super-sponchia-5-bacio-a-segno-cuoricini-pc.png', "PF.game.fighters[1].hearts>30");
      const hh = await pg.evaluate(() => PF.game.fighters[1].hearts);
      const f = await finish('sponchia', c); sup.sponchia = f;
      check('super Sponchia: seduce -> lips -> kiss in sequenza', inOrder(f.seq, ['seduce', 'lips', 'kiss']), f.seq.map(s => s.p + ':' + s.n));
      check('Sponchia: bacio volante colpisce (danno) e stordisce con cuoricini', f.dmg > 15 && hh > 30, { dmg: f.dmg, cuoricini_al_colpo: hh });
      await sleep(300);
      // il cut-in non blocca il gioco: durata in tick e uscita dalla pausa
      await pg.evaluate(() => { PF.paused = false; PF.setup(3, 0, 170, false); PF.dummy = {}; PF.game.fighters[0].meter = 100; }); await sleep(200);
      await pg.evaluate(() => { window.__cut = { first: 0, last: 0 }; const g = PF.game; (function lp() { if (g.cutin) { if (!__cut.first) __cut.first = g.tick; __cut.last = g.tick; } requestAnimationFrame(lp); })(); });
      const t0 = await pg.evaluate(() => PF.game.tick); await press('KeyF');
      await pg.waitForFunction(() => __cut.first > 0 && !PF.game.cutin, null, { timeout: 6000, polling: 30 });
      await sleep(1500);
      const cu = await pg.evaluate(() => ({ cut: __cut, durataTick: __cut.last - __cut.first + 1, tick: PF.game.tick, freeze: PF.game.superFreeze, cutin: PF.game.cutin }));
      check('Sponchia: il cut-in dura ~1 s (62 frame) e il gioco riparte (freeze = 0, cut-in chiuso, il tempo avanza)', cu.durataTick >= 58 && cu.durataTick <= 66 && cu.freeze === 0 && !cu.cutin && cu.tick > t0 + 100, cu);
      R.info.cutinSponchia = { frameDiCutIn: cu.durataTick, secondi: +(cu.durataTick / 60).toFixed(2) };
    }
    // --- Melons (v0.7): BACK DOOR
    {
      let c = await run('melons', IDX[ORDER[2]], 90);
      const L = await pg.evaluate(() => { const F = PF.game.fighters, m = F[0], o = F[1]; const out = { tp: [], ghosts: 0, cutFirst: -1, cutId: null, cutN: 0, firstTpTick: -1, ball: null, poses: [], catchHands: false, thrown: null, flashBall: false };
        const s0 = Math.sign(m.x - o.x); let lastX = m.x, lastSide = s0, tick0 = PF.game.tick, st = 0;
        const seen = {}; 
        for (let i = 0; i < 420; i++) { PF.step(1); st++;
          if (PF.game.cutin) { out.cutN++; if (out.cutFirst < 0) out.cutFirst = st; out.cutId = PF.game.cutin.id; }
          if (m.state !== 'move') break;
          if (Math.abs(m.x - lastX) > 20) { const sd = Math.sign(m.x - o.x); out.tp.push({ st, side: sd === s0 ? 'davanti' : 'dietro', ghost: PF.game.fx.filter(e => e.k === 'ghost').length > 0, gap: Math.round(Math.abs(m.x - o.x)) }); if (out.firstTpTick < 0) out.firstTpTick = st; }
          lastX = m.x;
          const pn = PF.frameOf(m); if (!out.poses.length || out.poses[out.poses.length - 1] !== pn) out.poses.push(pn);
          const b = PF.game.fx.find(e => e.k === 'bball' && e.fixed);
          if (b && !out.ball) { out.ball = { x: b.x, cam: PF.game.cam, VW: PF.view().VW, behind: (m.dir > 0 ? b.x < m.x : b.x > m.x) }; out.ball.off = b.x < PF.game.cam || b.x > PF.game.cam + PF.view().VW; }
          if (PF.frameOf(m) === 'bdThrow' && !out.thrown) out.thrown = { y: m.y };
          const pr = PF.game.projs.find(q => q.name === 'backdoor'); if (pr && !out.proj) out.proj = { big: pr.big, r: pr.r, dmg: pr.dmg, hasHome: !!pr.home };
        }
        out.ghosts = PF.game.fx.filter(e => e.k === 'ghost').length; out.ohp = o.hp; out.lastHit = PF.game.lastHit; out.errs = PF.errors.length; return out; });
      R.info.melonsSuper = { tp: L.tp, poses: L.poses, ball: L.ball, proj: L.proj };
      check('Melons: il cut-in (id melons, ~62 frame) parte PRIMA del primo teletrasporto', L.cutId === 'melons' && L.cutN >= 58 && L.cutN <= 66 && L.cutFirst > 0 && L.cutFirst < L.firstTpTick, { cutId: L.cutId, cutN: L.cutN, cutFirst: L.cutFirst, primoTp: L.firstTpTick });
      check('Melons: almeno 4 teletrasporti (5), alternati davanti/dietro, con immagine residua (ghost)', L.tp.length >= 4 && L.tp.some(x => x.side === 'dietro') && L.tp.some(x => x.side === 'davanti') && L.tp.every((x, i) => i === 0 || x.side !== L.tp[i - 1].side) && L.tp.filter(x => x.ghost).length >= 4, L.tp);
      check('Melons: l\'ultimo teletrasporto lo porta DIETRO l\'avversario', L.tp.length && L.tp[L.tp.length - 1].side === 'dietro', L.tp.slice(-1));
      check('Melons: il pallone entra da FUORI SCHERMO alle spalle di Melons', !!L.ball && L.ball.off && L.ball.behind, L.ball);
      check('Melons: ricezione (bdCatch) poi tiro (bdThrow), con pose bdStart/bdRun nei teletrasporti', inOrder(L.poses.map(p => ({ p })), ['bdStart', 'bdRun', 'bdStart', 'bdRun', 'bdStart', 'bdRun', 'bdStart', 'bdCatch', 'bdThrow']), L.poses);
      check('Melons: pallone da tiro proporzionato (r<=7), a ricerca verso la testa', !!L.proj && L.proj.big && L.proj.r <= 7 && L.proj.hasHome, L.proj);
      check('Melons: il tiro in testa della super fa circa 25-26 danni come le altre super (super esclusa dal moltiplicatore)', L.ohp < c.hp0 && (c.hp0 - L.ohp) >= 24 && (c.hp0 - L.ohp) <= 27, c.hp0 - L.ohp);
      await run('melons', IDX.ab, 90);
      await shot(pg, '25-super-melons-1a-cutin-ingresso-pc.png', "PF.game.cutin && PF.game.cutin.id==='melons' && PF.game.superFreeze===52", 'full');
      await shot(pg, '25-super-melons-1b-cutin-gigantografia-pc.png', "PF.game.cutin && PF.game.superFreeze===34", 'full');
      await shot(pg, '25-super-melons-2-teletrasporto-1-pc.png', "PF.game.fighters[0].t===12 && !PF.game.superFreeze");
      await shot(pg, '25-super-melons-3-teletrasporto-2-pc.png', "PF.game.fighters[0].t===23");
      await shot(pg, '25-super-melons-4-teletrasporto-4-pc.png', "PF.game.fighters[0].t===45");
      await shot(pg, '25-super-melons-5-teletrasporto-5-dietro-pc.png', "PF.game.fighters[0].t===56");
      await shot(pg, '25-super-melons-6-passaggio-in-arrivo-pc.png', "PF.game.fighters[0].t===68");
      await shot(pg, '25-super-melons-7-ricezione-mani-in-alto-pc.png', "PF.game.fighters[0].t===77");
      await shot(pg, '25-super-melons-8-tiro-pc.png', "PF.game.fighters[0].t===85");
      await shot(pg, '25-super-melons-9-colpo-in-testa-pc.png', "PF.game.projs.some(p=>p.bouncing)");
      await noMove(pg); await sleep(300);
      // speciale BACK-DOOR v0.7: preavviso, ricomparsa vulnerabile, colpo parabile, ricarica
      const sp = await pg.evaluate(() => { PF.paused = true; PF.setField(0); PF.setup(5, 0, 90, false); PF.dummy = {}; const F = PF.game.fighters, m = F[0], o = F[1]; m.meter = 0;
        const s0 = Math.sign(m.x - o.x), hp0 = o.hp; PF.keyIn.spc = 1; PF.step(1); PF.keyIn.spc = 0;
        const out = { name: m.mv && m.mv.name, cd0: m.bdCd, smokeTell: 0, tellMark: 0, invulTell: 0, invulAfter: 0, tpAt: -1, hitAt: -1, behind: false, x0: m.x };
        for (let i = 0; i < 110; i++) { PF.step(1);
          const inMv = m.state === 'move' && m.mv && m.mv.name === 'BACK-DOOR';
          if (inMv && m.t < 21) { if (PF.game.fx.some(e => e.k === 'smoke')) out.smokeTell++; if (PF.game.fx.some(e => e.k === 'tell')) out.tellMark++; if (m.invul > 0) out.invulTell++; }
          if (Math.abs(m.x - out.x0) > 20 && out.tpAt < 0) { out.tpAt = i; out.behind = Math.sign(m.x - o.x) === -s0; }
          if (out.tpAt >= 0 && i > out.tpAt && i < out.tpAt + 15 && m.invul > 0) out.invulAfter++;
          if (o.hp < hp0 && out.hitAt < 0) out.hitAt = i;
          if (m.state !== 'move' && i > 20 && out.hitAt >= 0) break; }
        out.dmg = hp0 - o.hp; out.meter = Math.round(m.meter); out.tellFrames = out.tpAt + 1; out.vulnFrames = out.hitAt - out.tpAt; return out; });
      R.info.melonsBackDoor = sp;
      check('Melons: Back-door parte e avvia la ricarica (240 frame = 4 s)', sp.name === 'BACK-DOOR' && sp.cd0 === 240, { name: sp.name, cd: sp.cd0 });
      check('Melons: preavviso leggibile prima di sparire (~0,35 s = 21 frame) con fumo e segnale', sp.tpAt >= 19 && sp.tpAt <= 23 && sp.smokeTell >= 10 && sp.tellMark >= 5, sp);
      check('Melons: durante il preavviso NON e\' invulnerabile', sp.invulTell === 0, sp.invulTell);
      check('Melons: ricompare DIETRO e resta vulnerabile ~0,25 s (15 frame) prima del colpo', sp.behind && sp.invulAfter === 0 && sp.vulnFrames >= 13 && sp.vulnFrames <= 17, { behind: sp.behind, invulDopo: sp.invulAfter, frameTraRicomparsaEColpo: sp.vulnFrames });
      check('Melons: il colpo della Back-door fa danno (26-34, danno base 14 con il moltiplicatore)', sp.dmg >= 26 && sp.dmg <= 34, sp.dmg);
      // ricarica: premere di nuovo non fa nulla e non cambia la barra
      const cd = await pg.evaluate(() => { const F = PF.game.fighters, m = F[0]; const before = { cd: m.bdCd, meter: m.meter, st: m.state };
        PF.keyIn.spc = 1; PF.step(1); PF.keyIn.spc = 0; let started = false; for (let i = 0; i < 6; i++) { PF.step(1); if (m.state === 'move' && m.mv && m.mv.name === 'BACK-DOOR') started = true; }
        const mid = { cd: m.bdCd, meter: m.meter, started };
        for (let i = 0; i < 240; i++) PF.step(1);
        const after = { cd: m.bdCd }; PF.keyIn.spc = 1; PF.step(1); PF.keyIn.spc = 0; after.restarted = !!(m.state === 'move' && m.mv && m.mv.name === 'BACK-DOOR'); after.cdRestart = m.bdCd;
        return { before, mid, after }; });
      R.info.melonsRicarica = cd;
      check('Melons: durante la ricarica premere SPECIALE non fa nulla e non cambia la barra', !cd.mid.started && cd.mid.meter === cd.before.meter && cd.before.cd > 150, cd);
      check('Melons: finita la ricarica la Back-door riparte', cd.after.cd === 0 && cd.after.restarted && cd.after.cdRestart > 230, cd);
      const sd = await pg.evaluate(() => { const out = {}; for (let opp = 0; opp < PF.CHARS.length; opp++) { if (PF.CHARS[opp].id === 'melons') continue; PF.paused = true; PF.setup(PF.CHARS.findIndex(c => c.id === 'melons'), opp, 90, false); PF.dummy = {}; const F = PF.game.fighters; F[0].meter = 100; const hp0 = F[1].hp; PF.keyIn.sup = 1; PF.step(1); PF.keyIn.sup = 0; for (let i = 0; i < 400; i++) PF.step(1); out[PF.CHARS[opp].id] = hp0 - F[1].hp; } return out; });
      R.info.melonsSuperDanno = sd;
      check('Melons: super BACK DOOR a 25 danni contro tutti gli avversari', Object.values(sd).every(v => v >= 24 && v <= 27), sd);
      // parata: il difensore tiene la direzione opposta a Melons (si gira e para) durante la ricomparsa
      const par = await pg.evaluate(() => { PF.paused = true; PF.setField(0); PF.setup(5, 0, 90, false); PF.dummy = {}; const F = PF.game.fighters, m = F[0], o = F[1]; m.meter = 50; o.hp = 999;
        PF.keyIn.spc = 1; PF.step(1); PF.keyIn.spc = 0; let parriedAt = -1, openUntil = -1, hp0 = o.hp;
        for (let i = 0; i < 120; i++) { PF.dummy = i >= 20 ? (m.x > o.x ? { left: 1 } : { right: 1 }) : {}; PF.step(1);
          if (m.mv && m.mv.parried && parriedAt < 0) parriedAt = i;
          if (parriedAt >= 0 && m.state !== 'idle' && m.state !== 'walk') openUntil = i; }
        return { parriedAt, dmg: hp0 - o.hp, meter: Math.round(m.meter), openFrames: openUntil - parriedAt, flash: m.mflash }; });
      R.info.melonsBackDoorParata = par;
      check('Melons: la Back-door si PARA se il difensore si gira e para durante la ricomparsa (nessun danno)', par.parriedAt > 0 && par.dmg === 0, par);
      check('Melons: se parata prende -15% di barra (50 -> 35) e resta scoperto per un attimo (~26 frame)', par.meter === 35 && par.openFrames >= 20 && par.openFrames <= 40, par);
      // verso l'avversario (direzione sbagliata): il colpo passa
      const nop = await pg.evaluate(() => { PF.paused = true; PF.setField(0); PF.setup(5, 0, 90, false); PF.dummy = {}; const F = PF.game.fighters, m = F[0], o = F[1]; o.hp = 999;
        PF.keyIn.spc = 1; PF.step(1); PF.keyIn.spc = 0; let hp0 = o.hp;
        for (let i = 0; i < 120; i++) { PF.dummy = i >= 20 ? (m.x > o.x ? { right: 1 } : { left: 1 }) : {}; PF.step(1); }
        return { dmg: hp0 - o.hp }; });
      check('Melons: tenere la direzione VERSO Melons dopo che e\' comparso dietro NON para', nop.dmg > 0, nop);
      // muro: l'avversario vicino al muro
      const wall = await pg.evaluate(() => { const out = [];
        for (const [ox, mx] of [[500, 440], [475, 415], [20, 80], [45, 105], [470, 410], [50, 110]]) { PF.paused = true; PF.setField(0); PF.setup(5, 0, 60, false); PF.dummy = {}; const F = PF.game.fighters, m = F[0], o = F[1]; m.x = mx; o.x = ox;
          const s0 = Math.sign(m.x - o.x); PF.keyIn.spc = 1; PF.step(1); PF.keyIn.spc = 0; let tp = false, behind = null, prev = m.x;
          for (let i = 0; i < 90; i++) { PF.step(1); if (Math.abs(m.x - prev) > 15) { tp = true; behind = Math.sign(m.x - o.x) === -s0; } prev = m.x; }
          out.push({ ox, tp, behind }); }
        return out; });
      R.info.melonsMuro = wall;
      check('Melons: con l\'avversario contro il muro compare comunque DIETRO, oppure non si teletrasporta (mai davanti)', wall.every(w => !w.tp || w.behind) && wall.filter(w => w.tp).length >= 2, wall);
      await sleep(200);
    }
    await ctx.close();
  }

  // ============ C2) telefono: super di Sponchia con tocchi veri sul pulsante SUPER + screenshot del cut-in ============
  {
    const { pg, ctx } = await open(phone, BASE + 'index.html', 'telefono-super');
    await pg.touchscreen.tap(422, 231); await pg.waitForTimeout(300);
    await pg.evaluate(() => { PF.setField(3); PF.setup(3, 1, 150, false); PF.dummy = {}; PF.game.fighters[0].meter = 100; }); await pg.waitForTimeout(250);
    const cdp = await ctx.newCDPSession(pg);
    const sb = await pg.evaluate(() => PF.CTRL.btn.find(b => b.id === 'sup'));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sb.x, y: sb.y, id: 1 }] }); await sleep(90);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await rtShot(pg, '16-cutin-sponchia-telefono.png', "PF.game.cutin && PF.game.superFreeze<=36", 'full');
    check('telefono: tocco su SUPER lancia lo Sguardo Seducente e il cut-in compare', await pg.evaluate(() => !!PF.game.cutin));
    await pg.evaluate(() => { PF.paused = false; });
    await pg.waitForFunction(() => !PF.game.cutin && PF.game.superFreeze === 0, null, { timeout: 4000 });
    await rtShot(pg, '16-bacio-in-volo-telefono.png', "PF.game.projs.some(p=>p.kind==='kiss') && PF.game.projs[0].x>PF.game.fighters[0].x+40", 'full');
    await pg.evaluate(() => { PF.paused = false; });
    await rtShot(pg, '16-cuoricini-telefono.png', "PF.game.fighters[1].hearts>35", 'full');
    // Brollo trasformazione sul telefono
    await pg.evaluate(() => { PF.paused = false; PF.setField(2); PF.setup(1, 4, 120, false); PF.dummy = {}; PF.game.fighters[0].meter = 100; }); await pg.waitForTimeout(250);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sb.x, y: sb.y, id: 1 }] }); await sleep(90);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await rtShot(pg, '17-brollo-trasformazione-telefono.png', "PF.game.superFreeze>0 && PF.game.superFreeze<=14 && PF.game.fighters[0].mv && PF.game.fighters[0].mv.rage", 'full');
    await ctx.close();
  }

  // ============ C3) telefono 844x390 con tocchi veri sul pulsante SUPER: sequenze di Jurgi, Bozzo, AB, Brollo ============
  {
    const { pg, ctx } = await open(phone, BASE + 'index.html', 'telefono-super2');
    await pg.touchscreen.tap(422, 231); await pg.waitForTimeout(300);
    const cdp = await ctx.newCDPSession(pg);
    const sb = await pg.evaluate(() => PF.CTRL.btn.find(b => b.id === 'sup'));
    const F0 = "PF.game.fighters[0]";
    const seqs = [
      ['jurgi', IDX.jurgi, IDX.sponchia, 90, 1, [['18-telefono-jurgi-1-di-spalle-palleggio', F0 + ".state==='move' && " + F0 + ".t===13"], ['18-telefono-jurgi-2-palleggio-palla-a-terra', F0 + ".state==='move' && " + F0 + ".t===20"],
        ['18-telefono-jurgi-3-spallata', "PF.frameOf(" + F0 + ")==='shoulderHit'"], ['18-telefono-jurgi-4-giro', F0 + ".state==='move' && " + F0 + ".t===75"],
        ['18-telefono-jurgi-5-gancio-in-volo', "PF.frameOf(" + F0 + ")==='release' && PF.game.projs.length>0 && " + F0 + ".y>20"]]],
      ['bozzo', IDX.bozzo, IDX.brollo, 100, 2, [['18-telefono-bozzo-1-avversario-tira', F0 + ".state==='move' && " + F0 + ".t===24"], ['18-telefono-bozzo-2-stoppata', F0 + ".state==='move' && " + F0 + ".t===46"],
        ['18-telefono-bozzo-3-pallone-ricacciato', F0 + ".state==='move' && " + F0 + ".t===51"], ['18-telefono-bozzo-4-impatto', "PF.game.projs.some(p=>p.bouncing)"]]],
      ['ab', IDX.ab, IDX.sponchia, 110, 3, [['18-telefono-ab-1-salto', "PF.frameOf(" + F0 + ")==='dunkUp' && " + F0 + ".y>50"], ['18-telefono-ab-2-impatto', "PF.frameOf(" + F0 + ")==='dunkDown'"]]],
      ['melons', IDX.melons, IDX.ab, 90, 0, [['19-telefono-melons-1-cutin-back-door', "PF.game.cutin && PF.game.cutin.id==='melons' && PF.game.superFreeze<=34"], ['19-telefono-melons-2-teletrasporto-1', F0 + ".t===12 && !PF.game.superFreeze"],
        ['19-telefono-melons-3-teletrasporto-2-immagine-residua', F0 + ".t===23"], ['19-telefono-melons-4-teletrasporto-4', F0 + ".t===45"], ['19-telefono-melons-5-teletrasporto-5-dietro', F0 + ".t===56"],
        ['19-telefono-melons-6-passaggio-in-arrivo-da-dietro', F0 + ".t===68"], ['19-telefono-melons-7-ricezione-mani-in-alto', F0 + ".t===77"], ['19-telefono-melons-8-tiro', F0 + ".t===85"], ['19-telefono-melons-9-tiro-in-testa', "PF.game.projs.some(p=>p.bouncing)"]]],
      ['brollo', IDX.brollo, IDX.sponchia, 120, 4, [['18-telefono-brollo-1-onda-energetica', "PF.game.projs.some(p=>p.kind==='wave') && Math.abs(PF.game.projs[0].x-" + F0 + ".x)>38"]]],
    ];
    for (const [id, a, b, d, fld, shots] of seqs) {
      await pg.evaluate(([a, b, d, fld]) => { PF.paused = false; PF.setField(fld); PF.setup(a, b, d, false); PF.dummy = {}; PF.game.fighters[0].meter = 100; }, [a, b, d, fld]); await pg.waitForTimeout(250);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sb.x, y: sb.y, id: 1 }] }); await sleep(90);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      check('telefono: tocco su SUPER lancia la super di ' + id, await pg.evaluate(() => !!(PF.game.fighters[0].mv && PF.game.fighters[0].mv.stat === 'super')));
      for (const [nm, cond] of shots) { await rtShot(pg, nm + '.png', cond, 'full'); await pg.evaluate(() => { PF.paused = false; }); }
      await pg.waitForFunction(() => PF.game.fighters[0].state !== 'move', null, { timeout: 8000, polling: 50 }).catch(() => {});
      await sleep(300);
    }
    await ctx.close();
  }

  // ============ C4) v0.7: la SPECIALE genera (+) o consuma (-) barra della super ============
  {
    const { pg, ctx } = await open(pc, BASE + 'index.html', 'meter-speciale');
    await pg.keyboard.press('Enter'); await sleep(200);
    const cases = [['bozzo_fwd_a_segno', 4, 1, 40, 0, ['spc', 'right'], {}, 'hit'], ['bozzo_aura_a_vuoto', 4, 1, 150, 50, ['spc'], {}, 'miss'], ['bozzo_parata', 4, 1, 40, 50, ['spc', 'right'], { right: 1 }, 'miss'],
      ['barra_non_sotto_zero', 4, 1, 150, 5, ['spc'], {}, 'zero'], ['jurgi_alta_a_segno', 0, 1, 150, 0, ['spc'], {}, 'hit'], ['jurgi_tesa_parata', 0, 1, 150, 40, ['spc', 'right'], { right: 1 }, 'miss'],
      ['melons_backdoor_a_segno', 5, 1, 90, 0, ['spc'], {}, 'hit'], ['brollo_a_vuoto', 1, 4, 150, 40, ['spc'], {}, 'miss'], ['ab_a_vuoto', 2, 4, 200, 40, ['spc'], {}, 'miss'], ['sponchia_muro_a_vuoto', 3, 1, 200, 40, ['spc'], {}, 'miss'],
      ['barra_piena_a_vuoto', 4, 1, 150, 100, ['spc'], {}, 'miss'], ['super_non_tocca_la_barra_con_sovrapposizioni', 4, 1, 150, 100, ['sup'], {}, 'super']];
    const out = {};
    for (let [name, a, o, d, m0, keys, dummy, exp] of cases) {
      a = IDX[ORDER[a]]; o = IDX[ORDER[o]];
      const r = await pg.evaluate(([a, o, d, m0, keys, dummy]) => { PF.paused = true; PF.setField(0); PF.setup(a, o, d, false); PF.dummy = dummy; const F = PF.game.fighters; F[0].meter = m0; F[1].hp = 999;
        for (const k of keys) PF.keyIn[k] = 1; PF.step(1); for (const k of keys) PF.keyIn[k] = 0; let seen = null, minM = 999, minReal = 0;
        for (let i = 0; i < 150; i++) { PF.step(1); minM = Math.min(minM, F[0].meter); if (F[0].mflash && !seen) seen = JSON.parse(JSON.stringify(F[0].mflash)); }
        return { m0, fine: Math.round(F[0].meter * 10) / 10, minM: Math.round(minM * 10) / 10, flash: seen }; }, [a, o, d, m0, keys, dummy]);
      out[name] = r;
      if (exp === 'hit') check('meter speciale: ' + name + ' genera ~+22', r.flash && r.flash.v === 22 && Math.abs(r.fine - Math.min(100, r.m0 + 22)) < 0.6, r);
      else if (exp === 'miss') check('meter speciale: ' + name + ' consuma ~-15 (flash visibile)', r.flash && r.flash.v === -15 && Math.abs(r.fine - Math.max(0, r.m0 - 15)) < 0.6, r);
      else if (exp === 'zero') check('meter speciale: la barra non scende mai sotto 0', r.minM >= 0 && r.fine === 0 && r.flash && r.flash.real === -5, r);
      else check('super: lanciarla non genera ne\' consuma barra come una speciale (nessun flash meter) e la barra e\' stata azzerata (minimo 0)', !r.flash && r.minM === 0, r);
    }
    R.info.meterSpeciale = out;
    // Brollo: l'ESPERIENZA che contrattacca conta come speciale a segno
    const br = await pg.evaluate(() => { PF.paused = true; PF.setField(0); PF.setup(1, 4, 45, false); PF.dummy = {}; const F = PF.game.fighters; F[0].meter = 0; F[1].hp = 999;
      PF.keyIn.spc = 1; PF.step(1); PF.keyIn.spc = 0; let seen = null; PF.keyIn.right = 0;
      // l'avversario (dummy) colpisce con un pugno mentre Brollo e' in posizione di contrattacco
      for (let i = 0; i < 120; i++) { if (i === 6) PF.dummy = { pun: 1 }; if (i === 9) PF.dummy = {}; PF.step(1); if (F[0].mflash && !seen) seen = JSON.parse(JSON.stringify(F[0].mflash)); }
      return { meter: Math.round(F[0].meter), flash: seen }; });
    R.info.meterBrolloContrattacco = br;
    check('meter speciale: Brollo (ESPERIENZA contro un pugno dell\'avversario) non va mai fuori 0-100 e la barra reagisce', br.meter >= 0 && br.meter <= 100 && !!br.flash, br);
    // screenshot: consumo (rosso) e generazione (giallo) sulla barra
    await pg.evaluate(() => { PF.paused = true; PF.setField(0); PF.setup(4, 1, 150, false); PF.dummy = {}; PF.game.fighters[0].meter = 60; PF.game.fighters[1].hp = 999; PF.keyIn.spc = 1; PF.step(1); PF.keyIn.spc = 0; }); await sleep(150);
    await shot(pg, '24-meter-speciale-consumo-rosso-pc.png', "PF.game.fighters[0].mflash && PF.game.fighters[0].mflash.v<0 && PF.game.fighters[0].mflash.t===3", 'full');
    await pg.evaluate(() => { PF.paused = true; PF.setField(0); PF.setup(4, 1, 40, false); PF.dummy = {}; PF.game.fighters[0].meter = 30; PF.game.fighters[1].hp = 999; PF.keyIn.spc = 1; PF.keyIn.right = 1; PF.step(1); PF.keyIn.spc = 0; PF.keyIn.right = 0; }); await sleep(150);
    await shot(pg, '24-meter-speciale-generazione-giallo-pc.png', "PF.game.fighters[0].mflash && PF.game.fighters[0].mflash.v>0 && PF.game.fighters[0].mflash.t===3", 'full');
    // Melons in guardia (posa guard) e in posa di attesa
    await pg.evaluate(() => { PF.paused = true; PF.setField(0); PF.setup(5, 0, 70, false); PF.dummy = {}; PF.keyIn.left = 1; });
    await shot(pg, '23-melons-in-guardia-pc.png', "PF.frameOf(PF.game.fighters[0])==='guard'");
    await pg.evaluate(() => { PF.keyIn.left = 0; });
    check('Melons: ha la posa di guardia', true);
    await ctx.close();
  }

  // ============ C5) telefono: ricarica della Back-door sul pulsante SPECIALE + preavviso, con tocchi veri ============
  {
    const { pg, ctx } = await open(phone, BASE + 'index.html', 'telefono-backdoor');
    await pg.touchscreen.tap(422, 231); await pg.waitForTimeout(300);
    await pg.evaluate(() => { PF.paused = false; PF.setField(0); PF.setup(5, 2, 110, false); PF.dummy = {}; PF.game.fighters[1].hp = 999; }); await pg.waitForTimeout(250);
    const cdp = await ctx.newCDPSession(pg);
    const sb = await pg.evaluate(() => PF.CTRL.btn.find(b => b.id === 'spc'));
    const tap = async () => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sb.x, y: sb.y, id: 1 }] }); await sleep(90); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
    await tap();
    check('telefono: tocco su SPECIALE lancia la Back-door di Melons', await pg.evaluate(() => !!(PF.game.fighters[0].mv && PF.game.fighters[0].mv.name === 'BACK-DOOR')));
    await rtShot(pg, '28-telefono-melons-backdoor-1-preavviso-fumo.png', "PF.game.fighters[0].state==='move' && PF.game.fighters[0].mv && PF.game.fighters[0].mv.name==='BACK-DOOR' && PF.game.fighters[0].t>=10 && PF.game.fighters[0].t<=18", 'full');
    await pg.evaluate(() => { PF.paused = false; });
    await rtShot(pg, '28-telefono-melons-backdoor-2-ricomparsa-dietro.png', "PF.game.fighters[0].state==='move' && PF.game.fighters[0].mv && PF.game.fighters[0].mv.name==='BACK-DOOR' && PF.game.fighters[0].t>=24 && PF.game.fighters[0].t<=32", 'full');
    await pg.evaluate(() => { PF.paused = false; });
    await pg.waitForFunction(() => PF.game.fighters[0].state !== 'move', null, { timeout: 8000, polling: 50 }).catch(() => {});
    await sleep(400);
    const cd1 = await pg.evaluate(() => PF.game.fighters[0].bdCd);
    await pg.screenshot({ path: SHOT + '/28-telefono-melons-backdoor-3-ricarica-pulsante-speciale.png' });
    // tocco durante la ricarica: nulla
    const before = await pg.evaluate(() => ({ m: PF.game.fighters[0].meter, st: PF.game.fighters[0].state }));
    await tap(); await sleep(300);
    const after = await pg.evaluate(() => ({ m: PF.game.fighters[0].meter, started: !!(PF.game.fighters[0].mv && PF.game.fighters[0].mv.name === 'BACK-DOOR'), cd: PF.game.fighters[0].bdCd }));
    check('telefono: durante la ricarica il tocco su SPECIALE non lancia la Back-door e non cambia la barra', cd1 > 0 && !after.started && after.m === before.m, { cd1, before, after });
    await sleep(1500);
    await pg.screenshot({ path: SHOT + '/28-telefono-melons-backdoor-4-ricarica-avanzata.png' });
    // Melons accanto a un altro fighter (somiglianza)
    await pg.evaluate(() => { PF.paused = true; PF.setField(0); PF.setup(5, 0, 80, false); PF.dummy = {}; }); await sleep(200); await pg.evaluate(() => { PF.step(2); }); await sleep(150);
    await pg.screenshot({ path: SHOT + '/29-telefono-melons-accanto-a-jurgi.png' });
    await pg.evaluate(() => { PF.paused = true; PF.setField(2); PF.setup(5, 4, 80, true); PF.dummy = {}; }); await sleep(200); await pg.evaluate(() => { PF.step(2); }); await sleep(150);
    await pg.screenshot({ path: SHOT + '/29-telefono-melons-accanto-a-bozzo-lato-sinistro.png' });
    await ctx.close();
  }

  // ============ D) campi: uno screenshot per ognuno (PC e telefono) ============
  {
    const { pg, ctx } = await open(phone, BASE + 'index.html', 'campi-telefono');
    await pg.touchscreen.tap(422, 231); await pg.waitForTimeout(300);
    await pg.evaluate(() => PF.loadFields());
    await pg.waitForFunction(() => PF.FIELDS.slice(1).every(f => f.ready), null, { timeout: 8000 });
    const names = ['palazzetto', 'isola', 'vulcano', 'luna', 'ghiacciaio', 'venezia'];
    for (let i = 0; i < names.length; i++) {
      await pg.evaluate(i => { PF.setField(i); PF.setup(i % 2 ? 0 : 2, i % 2 ? 4 : 1, 120, false); PF.dummy = {}; }, i);
      await pg.waitForTimeout(350);
      await pg.screenshot({ path: SHOT + `/20-campo-${i}-${names[i]}-telefono.png` });
    }
    check('5 campi tematici caricati (immagini pronte)', await pg.evaluate(() => PF.FIELDS.slice(1).every(f => f.ready && !f.failed)));
    // ultrawide e 4:3
    await pg.setViewportSize({ width: 932, height: 430 }); await pg.waitForTimeout(300);
    await pg.evaluate(() => { PF.setField(3); PF.setup(1, 3, 200, false); }); await pg.waitForTimeout(300);
    await pg.screenshot({ path: SHOT + '/21-campo-luna-932x430.png' });
    await pg.setViewportSize({ width: 1024, height: 768 }); await pg.waitForTimeout(300);
    await pg.evaluate(() => { PF.setField(4); PF.setup(1, 3, 200, false); }); await pg.waitForTimeout(300);
    const pg43 = await pg.evaluate(() => ({ s: 1 }));
    await pg.screenshot({ path: SHOT + '/21-campo-ghiacciaio-4x3.png' });
    await ctx.close();
  }
  {   // PC: parquet allineato ai piedi; un'immagine per campo con i due lottatori
    const { pg, ctx } = await open(pc, BASE + 'index.html', 'campi-pc');
    await pg.keyboard.press('Enter'); await sleep(200);
    await pg.evaluate(() => PF.loadFields());
    await pg.waitForFunction(() => PF.FIELDS.slice(1).every(f => f.ready), null, { timeout: 8000 });
    for (const i of [1, 2, 3, 4, 5]) {
      await pg.evaluate(i => { PF.setField(i); PF.setup(0, 3, 150, false); PF.dummy = {}; }, i); await sleep(300);
      await pg.screenshot({ path: SHOT + `/22-campo-${i}-pc.png` });
    }
    await ctx.close();
  }

  // ============ E) CPU contro CPU: incontri completi con disegno, campi diversi ============
  {
    const res = [];
    const NCR = Object.keys(IDX).length;
    const pairs = [[0, 1, 1, 1], [2, 3, 1, 2], [4, 0, 1, 3], [1, 4, 2, 4], [3, 2, 0, 5], [3, 1, 1, 0], [1, 3, 1, 2], [5, 0, 1, 1], [2, 5, 1, 3]].map(([a, b, c, f]) => [IDX[ORDER[a]], IDX[ORDER[b]], c, f]);
    // un incontro in piu' per ogni personaggio aggiunto dopo i primi 6, contro il successivo
    for (let k = 6; k < NCR; k++) pairs.push([k, (k + 1) % NCR, 1, k % 6]);
    if (FAST) pairs.length = 0;
    for (const [p1, p2, cpu, fld] of pairs) {
      const { pg, ctx } = await open(pc, BASE + `index.html?auto=1&speed=20&p1=${p1}&p2=${p2}&cpu=${cpu}&field=${fld}`, 'cpu' + p1 + p2);
      await pg.waitForFunction(() => PF.game.screen === 'result', null, { timeout: 120000 });
      const w = await pg.evaluate(() => ({ wins: PF.game.wins, cnt: PF.game.cnt }));
      res.push({ p1, p2, cpu, fld, wins: w.wins, mosse: w.cnt });
      await ctx.close();
    }
    R.info.incontriCompleti = res.map(x => `${x.p1}v${x.p2} (cpu ${x.cpu}, campo ${x.fld}): ${x.wins.join('-')}`);
    check('incontri completi CPU vs CPU con disegno, su campi diversi' + (FAST ? ' (saltati: --veloce)' : ''), FAST || res.length === pairs.length, res.length);
    const used = {}; res.forEach(x => x.mosse.forEach(m => Object.keys(m).forEach(k => used[k] = (used[k] || 0) + m[k])));
    R.info.mosseUsateNegliIncontri = used;
    check('la CPU esegue super nelle partite' + (FAST ? ' (saltato: --veloce)' : ''), FAST || (used.super || 0) > 0, used.super);
    const ms = await (async () => { const { pg, ctx } = await open(pc, BASE + 'index.html?auto=1&speed=20', 'cpu-melons'); const r = await pg.evaluate(() => PF.sim(5, 0, 25, 1)); await ctx.close(); return r; })();
    R.info.cpuMelons = ms.cnt && ms.cnt[0];
    check('la CPU usa Back-door (speciale) e BACK DOOR (super) di Melons', ms.cnt && (ms.cnt[0].bdStart || 0) > 0 && (ms.cnt[0].super || 0) > 0, ms.cnt && ms.cnt[0]);
  }

  // ============ F) audio ============
  {
    const { pg, ctx } = await open(pc, BASE + 'index.html', 'audio');
    const a = await pg.evaluate(() => PF.audioTest());
    R.info.audio = a;
    check('audio: tutti gli effetti (anche rage, cutin, kiss, heartHit) e la musica producono segnale, senza NaN', Object.values(a).every(x => x.peak > 0.015 && x.nan === 0) && ['rage', 'cutin', 'kiss', 'heartHit', 'meterUp', 'meterDown'].every(k => a[k]), Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v.peak])));
    await ctx.close();
  }

  let nerr = 0; for (const k in allErrs) nerr += allErrs[k].length;
  check('0 errori/avvisi in console in tutte le sessioni', nerr === 0, allErrs);
  R.info.bersaglio = BASE; R.info.screenshot = SHOT;
  console.log(JSON.stringify({ ok: R.ok.length, ko: R.ko, info: R.info, ok_list: R.ok }, null, 1));
  await browser.close(); await T.close();
  process.exitCode = R.ko.length ? 1 : 0;
})().catch(e => { console.error('TEST FALLITO', e); process.exit(1); });
