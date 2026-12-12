/*
 * personaggi.js – controllo di parità di ogni personaggio (regola del Founder: ogni nuovo fighter va adeguato
 * agli altri prima della consegna, verificando attacchi normali a terra e in salto, guardia alta e bassa,
 * pose distinte e leggibili in entrambe le direzioni; input ED effetto del colpo).
 *
 * Uso:  node personaggi.js <URL | cartella | versione> [cartella-screenshot] [--solo id1,id2]
 * Es.:  node personaggi.js v14 out/personaggi
 *       node personaggi.js v16 out/personaggi --solo mihailich,gian
 *
 * Per ogni personaggio (o solo quelli indicati) e per ENTRAMBI i lati (P1 a sinistra e P1 a destra = specchiato):
 *   A pugno, B calcio, giu+A e giu+B sgambetto, salto poi A e salto poi B (colpo volante),
 *   indietro = guardia alta, giu+indietro = guardia bassa / accovacciato,
 *   parata alta contro un pugno e parata bassa contro uno sgambetto dell'avversario manovrato (PF.dummy),
 *   SPECIALE e SUPER (danno).
 * Per ogni comando registra: posa al momento del colpo (PF.frameOf), danno massimo provando distanze da 24 a 330 px,
 * primo frame in cui il colpo arriva, durata dell'animazione.
 * Screenshot di ogni posa in entrambe le direzioni, per il controllo visivo.
 * Confronta i danni normali di ogni personaggio con la mediana del roster e segnala differenze oltre il 40%.
 * Esito: tabella + JSON (salvato anche in <cartella-screenshot>/personaggi.json). Codice di uscita 1 se ci sono ko.
 */
'use strict';
const C = require('./comune');
const fs = require('fs');
const path = require('path');
const raw = process.argv.slice(2);
const soloIx = raw.indexOf('--solo');
const SOLO = soloIx >= 0 ? raw[soloIx + 1].split(',') : null;
const argv = raw.filter((a, i) => a !== '--solo' && !(soloIx >= 0 && i === soloIx + 1));
const SHOT = path.resolve(argv[1] || 'out/personaggi');
fs.mkdirSync(SHOT, { recursive: true });
const R = { ok: [], ko: [], avvisi: [], info: {} };
const check = (n, c, x) => { (c ? R.ok : R.ko).push(n + (x !== undefined ? ' -> ' + JSON.stringify(x) : '')); };

(async () => {
  const T = await C.resolveTarget(argv[0]);
  const b = await C.launch();
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(T.base + 'index.html'); await pg.waitForTimeout(800);
  const chars = await C.roster(pg);
  R.info.versione = await pg.evaluate(() => PF.version);
  R.info.roster = chars.map(c => c.id);

  const table = {};
  for (const ch of chars) {
    if (SOLO && !SOLO.includes(ch.id)) continue;
    table[ch.id] = {};
    for (const side of [false, true]) {
      const S = side ? 'dx' : 'sx';
      const res = await pg.evaluate(([a, side]) => {
        const N = PF.CHARS.length; let opp = (a + 1) % N; if (opp === a) opp = (a + 2) % N;
        const out = {};
        const mk = d => { PF.paused = true; PF.setField(0); PF.setup(a, opp, d, side); const F = PF.game.fighters; F[1].hp = 9999; F[0].meter = 100; PF.dummy = {}; return F; };
        const poseAfter = (keys, n) => { const F = mk(120); for (const k of keys) PF.keyIn[k] = 1; for (let i = 0; i < n; i++) PF.step(1); const p = PF.frameOf(F[0]); const st = F[0].state; for (const k of keys) PF.keyIn[k] = 0; return { posa: p, stato: st }; };
        const back = side ? 'right' : 'left';
        out.guardia = poseAfter([back], 6);
        out.accovacciato = poseAfter(['down'], 6);
        out.guardiaBassa = poseAfter(['down', back], 6);
        const attack = (keys, jump, n) => {
          let best = 0, bestD = -1;
          for (let d = 24; d <= 330; d += 6) {
            const F = mk(d); const hp0 = F[1].hp;
            if (jump) { PF.keyIn.up = 1; PF.step(1); PF.keyIn.up = 0; for (let i = 0; i < 8; i++) PF.step(1); }
            for (const k of keys) PF.keyIn[k] = 1; PF.step(1); for (const k of keys) PF.keyIn[k] = 0;
            for (let i = 0; i < n; i++) PF.step(1);
            const dd = hp0 - F[1].hp; if (dd > best) { best = dd; bestD = d; }
          }
          const F = mk(bestD > 0 ? Math.min(Math.max(bestD, 30), 60) : 40); const hp0 = F[1].hp;
          if (jump) { PF.keyIn.up = 1; PF.step(1); PF.keyIn.up = 0; for (let i = 0; i < 8; i++) PF.step(1); }
          for (const k of keys) PF.keyIn[k] = 1; PF.step(1); for (const k of keys) PF.keyIn[k] = 0;
          let first = -1, pose = null, busy = 0; const poses = new Set();
          for (let i = 0; i < 600; i++) { PF.step(1); const p = PF.frameOf(F[0]); poses.add(p); if (first < 0 && F[1].hp < hp0) { first = i + 1; pose = p; } if (F[0].state === 'move' || F[0].y > 0) busy = i + 1; if (F[0].state !== 'move' && F[0].y <= 0 && i > 2) break; }
          return { danno: Math.round(best * 10) / 10, distanzaMigliore: bestD, primoColpo: first, posaColpo: pose, durata: busy, pose: [...poses] };
        };
        out.A = attack(['pun'], false, 60);
        out.B = attack(['kck'], false, 60);
        out.giuA = attack(['down', 'pun'], false, 60);
        out.giuB = attack(['down', 'kck'], false, 60);
        out.saltoA = attack(['pun'], true, 70);
        out.saltoB = attack(['kck'], true, 70);
        out.speciale = attack(['spc'], false, 150);
        out.super = attack(['sup'], false, 500);
        const parry = low => {
          const F = mk(40); const me = F[0], hp0 = me.hp;
          PF.keyIn[back] = 1; if (low) PF.keyIn.down = 1;
          for (let i = 0; i < 4; i++) PF.step(1);
          PF.dummy = low ? { down: 1, kck: 1 } : { pun: 1 }; PF.step(1); PF.dummy = low ? { down: 1 } : {};
          let blocked = false;
          for (let i = 0; i < 60; i++) { PF.step(1); if (me.state === 'block') blocked = true; }
          PF.keyIn[back] = 0; PF.keyIn.down = 0;
          return { dannoSubito: Math.round((hp0 - me.hp) * 10) / 10, parataVista: blocked };
        };
        out.parataAlta = parry(false);
        out.parataBassa = parry(true);
        { const F = mk(40); const me = F[0], hp0 = me.hp; PF.dummy = { pun: 1 }; PF.step(1); PF.dummy = {}; for (let i = 0; i < 60; i++) PF.step(1); out.pugnoSubitoSenzaParata = Math.round((hp0 - me.hp) * 10) / 10; }
        { const F = mk(40); const me = F[0], hp0 = me.hp; PF.dummy = { down: 1, kck: 1 }; PF.step(1); PF.dummy = { down: 1 }; for (let i = 0; i < 60; i++) PF.step(1); out.sgambettoSubitoSenzaParata = Math.round((hp0 - me.hp) * 10) / 10; }
        return out;
      }, [ch.i, side]);
      table[ch.id][S] = res;
      const tag = ch.id + ' ' + S;
      for (const k of ['A', 'B', 'giuA', 'giuB', 'saltoA', 'saltoB']) check(tag + ': ' + k + ' colpisce', res[k].danno > 0, res[k]);
      check(tag + ': indietro = guardia (posa guard)', res.guardia.posa === 'guard', res.guardia);
      check(tag + ': giu = accovacciato (posa crouch)', res.accovacciato.posa === 'crouch', res.accovacciato);
      check(tag + ': giu+indietro = guardia bassa (posa crouch)', res.guardiaBassa.posa === 'crouch', res.guardiaBassa);
      check(tag + ': parata alta ferma il pugno', res.pugnoSubitoSenzaParata === 0 || res.parataAlta.dannoSubito < res.pugnoSubitoSenzaParata, { parata: res.parataAlta, senza: res.pugnoSubitoSenzaParata });
      check(tag + ': parata bassa ferma lo sgambetto', res.sgambettoSubitoSenzaParata === 0 || res.parataBassa.dannoSubito < res.sgambettoSubitoSenzaParata, { parata: res.parataBassa, senza: res.sgambettoSubitoSenzaParata });
      check(tag + ': speciale parte', res.speciale.durata > 0, res.speciale);
      check(tag + ': super colpisce', res.super.danno > 0, res.super);

      const shots = [
        ['guardia', [side ? 'right' : 'left'], 0], ['accovacciato', ['down'], 0],
        ['A', ['pun'], 6], ['B', ['kck'], 8], ['sgambetto', ['down', 'kck'], 7], ['saltoB', ['kck'], 6, true],
      ];
      for (const [nm, keys, at, jump] of shots) {
        await pg.evaluate(([a, side, keys, at, jump]) => { const N = PF.CHARS.length; PF.paused = true; PF.setup(a, (a + 1) % N, 110, side); PF.dummy = {};
          if (jump) { PF.keyIn.up = 1; PF.step(1); PF.keyIn.up = 0; for (let i = 0; i < 8; i++) PF.step(1); }
          for (const k of keys) PF.keyIn[k] = 1; for (let i = 0; i < Math.max(1, at); i++) PF.step(1); if (at > 0) for (const k of keys) PF.keyIn[k] = 0; }, [ch.i, side, keys, at, !!jump]);
        await pg.waitForTimeout(120);
        await pg.screenshot({ path: path.join(SHOT, ch.id + '-' + S + '-' + nm + '.png') });
        await pg.evaluate(() => { for (const k of ['left', 'right', 'down', 'up', 'pun', 'kck']) PF.keyIn[k] = 0; });
      }
    }
    for (const k of ['A', 'B', 'giuA', 'giuB', 'saltoA', 'saltoB', 'speciale', 'super']) {
      const l = table[ch.id].sx[k], r = table[ch.id].dx[k];
      check(ch.id + ': ' + k + ' stesso danno nei due lati', Math.abs(l.danno - r.danno) < 0.01, { sx: l.danno, dx: r.danno });
    }
  }

  const all = {};
  for (const ch of chars) {
    all[ch.id] = await pg.evaluate(a => {
      const N = PF.CHARS.length; let opp = (a + 1) % N; if (opp === a) opp = (a + 2) % N;
      const run = (keys, jump) => { let best = 0; for (let d = 24; d <= 330; d += 6) { PF.paused = true; PF.setup(a, opp, d, false); const F = PF.game.fighters; F[1].hp = 9999; PF.dummy = {}; const hp0 = F[1].hp;
        if (jump) { PF.keyIn.up = 1; PF.step(1); PF.keyIn.up = 0; for (let i = 0; i < 8; i++) PF.step(1); }
        for (const k of keys) PF.keyIn[k] = 1; PF.step(1); for (const k of keys) PF.keyIn[k] = 0; for (let i = 0; i < (jump ? 70 : 60); i++) PF.step(1); best = Math.max(best, hp0 - F[1].hp); } return Math.round(best * 10) / 10; };
      return { A: run(['pun']), B: run(['kck']), giuA: run(['down', 'pun']), giuB: run(['down', 'kck']), saltoA: run(['pun'], true), saltoB: run(['kck'], true) };
    }, ch.i);
  }
  const med = {};
  for (const k of ['A', 'B', 'giuA', 'giuB', 'saltoA', 'saltoB']) { const v = Object.values(all).map(x => x[k]).sort((a, b) => a - b); med[k] = v[Math.floor(v.length / 2)]; }
  R.info.medianaRoster = med; R.info.danniNormaliTutti = all;
  for (const id of Object.keys(table)) for (const k of Object.keys(med)) {
    const v = all[id][k];
    if (med[k] > 0 && (v < med[k] * 0.6 || v > med[k] * 1.6)) R.avvisi.push(id + ': ' + k + ' fa ' + v + ' danni, mediana del roster ' + med[k] + ' (differenza oltre il 40%: verificare se voluta)');
  }
  R.info.errori = errs;
  check('nessun errore JavaScript', errs.length === 0, errs);

  const rows = ['personaggio | lato | A | B | giu+A | giu+B | salto+A | salto+B | speciale | super | guardia | accov. | parata alta | parata bassa'];
  for (const id of Object.keys(table)) for (const S of ['sx', 'dx']) { const r = table[id][S];
    rows.push([id, S, ...['A', 'B', 'giuA', 'giuB', 'saltoA', 'saltoB', 'speciale', 'super'].map(k => r[k].danno + ' (' + r[k].posaColpo + ', f' + r[k].primoColpo + ')'), r.guardia.posa, r.accovacciato.posa, r.parataAlta.dannoSubito + '/' + r.pugnoSubitoSenzaParata, r.parataBassa.dannoSubito + '/' + r.sgambettoSubitoSenzaParata].join(' | ')); }
  console.log(rows.join('\n'));
  console.log(JSON.stringify({ versione: R.info.versione, ok: R.ok.length, ko: R.ko, avvisi: R.avvisi, medianaRoster: med, danniNormaliTutti: all, errori: errs }, null, 1));
  R.info.dettaglio = table;
  fs.writeFileSync(path.join(SHOT, 'personaggi.json'), JSON.stringify(R, null, 1));
  await b.close(); await T.close();
  process.exitCode = R.ko.length ? 1 : 0;
})().catch(e => { console.log('FATAL', e); process.exit(1); });
