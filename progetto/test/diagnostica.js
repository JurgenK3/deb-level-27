/*
 * diagnostica.js – strumenti di diagnosi per capire PERCHE' un personaggio vince troppo o troppo poco.
 * Raccoglie e generalizza gli script storici dmg.js, dmg2.js, frames.js, match.js, trace.js, who.js, side.js.
 * I personaggi si indicano per id (jurgi, brollo, ab, sponchia, bozzo, melons, gu, marcy, chine, ...),
 * oppure per indice numerico.
 *
 * Uso:  node diagnostica.js <comando> <URL | cartella | versione> [argomenti]
 *
 *   danni   <gioco> [avversario]        danni massimi di ogni personaggio per A, B, giu+A, giu+B, salto+A, salto+B,
 *                                      speciale e super, provando le distanze da 24 a 330 px (ex dmg.js / dmg2.js).
 *                                      [avversario] = id di chi subisce (default: primo del roster).
 *   tempi   <gioco>                    per A, B e speciale: frame del primo colpo a distanza 40 e durata;
 *                                      velocita' e portata del personaggio (ex frames.js).
 *   traccia <gioco> <att> <dist> <tasto> <n>   ogni colpo a segno con frame, danno, stato e posizioni (ex trace.js).
 *                                      <tasto>: pun, kck, spc, sup.
 *   incontro <gioco> <a> <b>           un incontro CPU contro CPU passo passo: vita, posizione, stato, barra ogni 100 frame (ex match.js).
 *   origine <gioco> <a> <b> [n]        su n incontri (default 30): da quale posa/mossa arriva il danno di ciascuno (ex who.js).
 *   lati    <gioco> [n]                verifica che il lato di partenza non favorisca nessuno: coppie giocate nei due sensi (ex side.js).
 */
'use strict';
const C = require('./comune');
(async () => {
  const [cmd, target, ...rest] = process.argv.slice(2);
  if (!cmd || !target) { console.log(require('fs').readFileSync(__filename, 'utf8').split('*/')[0]); process.exit(2); }
  const T = await C.resolveTarget(target);
  const b = await C.launch();
  const pg = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const auto = ['incontro', 'origine', 'lati'].includes(cmd);
  await pg.goto(T.base + 'index.html' + (auto ? '?auto=1&speed=1' : '')); await pg.waitForTimeout(600);
  const ids = await pg.evaluate(() => PF.CHARS.map(c => c.id));
  const ix = x => { if (x == null) return 0; if (/^\d+$/.test(x)) return +x; const i = ids.indexOf(x); if (i < 0) { console.error('personaggio sconosciuto: ' + x + ' (disponibili: ' + ids.join(', ') + ')'); process.exit(2); } return i; };
  let out;
  if (cmd === 'danni') {
    const OPP = ix(rest[0]);
    out = await pg.evaluate(OPP => {
      const res = {}; PF.paused = true;
      const mk = (a, d) => { PF.setup(a, OPP, d, false); const F = PF.game.fighters; F[1].hp = 9999; F[0].meter = 100; PF.dummy = {}; return F; };
      const run = (a, keys, n, jump) => { let best = 0, bestD = -1;
        for (let d = 24; d <= 330; d += 6) { const F = mk(a, d); const hp0 = F[1].hp;
          if (jump) { PF.keyIn.up = 1; PF.step(1); PF.keyIn.up = 0; for (let i = 0; i < 8; i++) PF.step(1); }
          for (const k of keys) PF.keyIn[k] = 1; PF.step(1); for (const k of keys) PF.keyIn[k] = 0;
          for (let i = 0; i < n; i++) PF.step(1);
          const dmg = hp0 - F[1].hp; if (dmg > best) { best = dmg; bestD = d; } }
        return Math.round(best * 10) / 10 + '@' + bestD; };
      for (let a = 0; a < PF.CHARS.length; a++) { const id = PF.CHARS[a].id;
        res[id] = { hp: PF.CHARS[a].hp, pun: run(a, ['pun'], 60), kck: run(a, ['kck'], 60), sweepP: run(a, ['down', 'pun'], 60), sweepK: run(a, ['down', 'kck'], 60), jumpP: run(a, ['pun'], 60, true), jumpK: run(a, ['kck'], 60, true), spc: run(a, ['spc'], 150), sup: run(a, ['sup'], 500) }; }
      return res;
    }, OPP);
    console.log('# danni massimi (valore@distanza) contro ' + ids[OPP]);
    for (const k in out) console.log(k.padEnd(10), JSON.stringify(out[k]));
  } else if (cmd === 'tempi') {
    out = await pg.evaluate(() => { const r = {};
      for (let a = 0; a < PF.CHARS.length; a++) { const row = {};
        for (const [nm, keys] of [['pun', ['pun']], ['kck', ['kck']], ['spc', ['spc']]]) {
          PF.paused = true; PF.setup(a, (a + 1) % PF.CHARS.length, 40, false); const F = PF.game.fighters; F[1].hp = 9999; F[0].meter = 100; PF.dummy = {};
          const hp0 = F[1].hp; for (const k of keys) PF.keyIn[k] = 1; PF.step(1); for (const k of keys) PF.keyIn[k] = 0;
          let first = -1, busy = 0; for (let i = 0; i < 90; i++) { PF.step(1); if (first < 0 && F[1].hp < hp0) first = i; if (F[0].state === 'move') busy = i; }
          row[nm] = 'hit@' + first + ' busy' + busy; }
        row.speed = PF.CHARS[a].speed != null ? PF.CHARS[a].speed.toFixed(2) : null; row.reach = PF.CHARS[a].reach; r[PF.CHARS[a].id] = row; }
      return r; });
    for (const k in out) console.log(k.padEnd(10), JSON.stringify(out[k]));
  } else if (cmd === 'traccia') {
    const [a, d, key, n] = [ix(rest[0]), +(rest[1] || 40), rest[2] || 'spc', +(rest[3] || 150)];
    out = await pg.evaluate(([a, d, key, n]) => {
      PF.paused = true; PF.setup(a, (a + 1) % PF.CHARS.length, d, false); const F = PF.game.fighters; F[1].hp = 9999; F[0].meter = 100; PF.dummy = {};
      const log = []; let last = F[1].hp;
      PF.keyIn[key] = 1; PF.step(1); PF.keyIn[key] = 0;
      for (let i = 0; i < n; i++) { PF.step(1); if (F[1].hp !== last) { log.push({ frame: i, danno: Math.round((last - F[1].hp) * 10) / 10, stato: F[0].state, posa: F[0].mv && F[0].mv.pose, x: Math.round(F[0].x), xAvv: Math.round(F[1].x), statoAvv: F[1].state }); last = F[1].hp; } }
      return log;
    }, [a, d, key, n]);
    console.log(ids[a], 'distanza', d, 'tasto', key); console.log(JSON.stringify(out));
  } else if (cmd === 'incontro') {
    const [a, c] = [ix(rest[0]), ix(rest[1] || ids[1])];
    out = await pg.evaluate(([a, c]) => {
      PF.paused = true; const log = []; const st = {};
      PF.setup(a, c, 120, false); PF.dummy = null; const F = PF.game.fighters;
      for (let i = 0; i < 1500; i++) { PF.step(1);
        for (let k = 0; k < 2; k++) { const key = k + ':' + F[k].state + ':' + ((F[k].mv && F[k].mv.pose) || ''); st[key] = (st[key] || 0) + 1; }
        if (i % 100 === 0) log.push({ f: i, hp: F.map(f => Math.round(f.hp)), x: F.map(f => Math.round(f.x)), stato: F.map(f => f.state), barra: F.map(f => Math.round(f.meter)) }); }
      return { log, st };
    }, [a, c]);
    console.log('# ' + ids[a] + ' contro ' + ids[c] + ' (CPU contro CPU, passo passo)');
    for (const l of out.log) console.log(JSON.stringify(l));
    console.log(JSON.stringify(Object.entries(out.st).sort((x, y) => y[1] - x[1]).slice(0, 24)));
  } else if (cmd === 'origine') {
    const [a, c, n] = [ix(rest[0]), ix(rest[1] || ids[1]), +(rest[2] || 30)];
    out = await pg.evaluate(([a, c, n]) => {
      PF.paused = true; const tot = [{}, {}]; const dmg = [0, 0];
      for (let g = 0; g < n; g++) { PF.setup(a, c, 120, false); PF.dummy = null;
        const F = PF.game.fighters; let last = [F[0].hp, F[1].hp];
        for (let i = 0; i < 6000 && PF.game.screen === 'fight' && PF.game.phase === 'fight'; i++) {
          const pre = F.map(f => (f.mv && f.mv.pose) || f.state); PF.step(1);
          for (let k = 0; k < 2; k++) { const d = last[1 - k] - F[1 - k].hp; if (d > 0) { const key = pre[k]; tot[k][key] = (tot[k][key] || 0) + d; dmg[k] += d; } last[1 - k] = F[1 - k].hp; }
        } }
      return { dmg: dmg.map(x => Math.round(x)), tot };
    }, [a, c, n]);
    console.log('# danno totale su ' + n + ' round: ' + ids[a] + ' ' + out.dmg[0] + ', ' + ids[c] + ' ' + out.dmg[1]);
    console.log(ids[a], JSON.stringify(Object.entries(out.tot[0]).sort((x, y) => y[1] - x[1])));
    console.log(ids[c], JSON.stringify(Object.entries(out.tot[1]).sort((x, y) => y[1] - x[1])));
  } else if (cmd === 'lati') {
    const n = +(rest[0] || 200);
    out = await pg.evaluate(n => { const r = {}; const N = PF.CHARS.length;
      for (let a = 1; a < N; a++) { const x = PF.sim(a, 0, n, 1), y = PF.sim(0, a, n, 1);
        r[PF.CHARS[a].id] = { comeP1: x.wins[0] + '/' + n, comeP2: y.wins[1] + '/' + n, avversario: PF.CHARS[0].id }; }
      return r; }, n);
    console.log(JSON.stringify(out, null, 1));
  } else { console.error('comando sconosciuto: ' + cmd); process.exitCode = 2; }
  if (errs.length) console.error('errori:', errs.slice(0, 5));
  await b.close(); await T.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
