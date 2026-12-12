/*
 * sim.js – bilanciamento CPU contro CPU (evoluzione di sim.js storico).
 *
 * Uso:  node sim.js <URL | cartella | versione> <n per coppia ordinata> <livello> [out.json]
 *   livello: 0 = facile, 1 = medio (riferimento), 2 = difficile
 * Es.:  node sim.js v14 170 1 out/sim-v14-medio.json
 *
 * Gioca n incontri per ogni coppia ordinata (A contro B e B contro A), senza disegno, usando PF.sim.
 * Il numero di personaggi e' letto dal gioco. Per ogni personaggio: percentuale di vittorie sul totale
 * degli incontri giocati; inoltre risultati per coppia e conteggio delle mosse usate.
 * Protocollo standard: n = 170, cioe' 170 x 2 x N x (N-1) incontri (12.240 con 9 personaggi), per ognuno dei 3 livelli.
 * Durata indicativa: circa 30-40 s per livello con 9 personaggi.
 */
'use strict';
const C = require('./comune');
const fs = require('fs');
const path = require('path');
(async () => {
  const [target, nArg, lvlArg, out] = process.argv.slice(2);
  const n = +(nArg || 170), lvl = lvlArg == null ? 1 : +lvlArg;
  const T = await C.resolveTarget(target);
  const b = await C.launch();
  const pg = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(T.base + 'index.html?auto=1&speed=1'); await pg.waitForTimeout(500);
  const ids = await pg.evaluate(() => PF.CHARS.map(c => c.id));
  const version = await pg.evaluate(() => PF.version);
  const W = ids.map(() => ({ w: 0, g: 0 })); const pairs = {}; const cnt = ids.map(() => ({}));
  const t0 = Date.now();
  for (let i = 0; i < ids.length; i++) for (let j = 0; j < ids.length; j++) {
    if (i === j) continue;
    const r = await pg.evaluate(([a, c, n, l]) => PF.sim(a, c, n, l), [i, j, n, lvl]);
    W[i].w += r.wins[0]; W[i].g += r.n; W[j].w += r.wins[1]; W[j].g += r.n;
    const k = i < j ? ids[i] + '-' + ids[j] : ids[j] + '-' + ids[i];
    pairs[k] = pairs[k] || { [ids[Math.min(i, j)]]: 0, [ids[Math.max(i, j)]]: 0, n: 0 };
    pairs[k][ids[i]] += r.wins[0]; pairs[k][ids[j]] += r.wins[1]; pairs[k].n += r.n;
    if (r.cnt) r.cnt.forEach((c, side) => { const id = ids[side ? j : i]; for (const q in c) cnt[ids.indexOf(id)][q] = (cnt[ids.indexOf(id)][q] || 0) + c[q]; });
    if (r.timeout) errs.push('timeout ' + i + 'v' + j + ' ' + r.timeout);
  }
  const pct = Object.fromEntries(ids.map((id, i) => [id, +(100 * W[i].w / W[i].g).toFixed(1)]));
  const totale = W.reduce((s, x) => s + x.g, 0);
  const fuori = lvl === 1 ? Object.entries(pct).filter(([, v]) => v < 42 || v > 58).map(([k, v]) => k + ' ' + v) : [];
  const res = { versione: version, base: T.base, n, lvl, livello: ['facile', 'medio', 'difficile'][lvl], secs: +((Date.now() - t0) / 1000).toFixed(1),
    pct, partiteTotali: totale / 2, partecipazioni: totale, games: W[0].g, fuoriFasciaMedio_42_58: lvl === 1 ? fuori : undefined, pairs, cnt: Object.fromEntries(ids.map((id, i) => [id, cnt[i]])), errs: errs.slice(0, 5) };
  console.log(JSON.stringify(res, null, 1));
  console.error(['facile', 'medio', 'difficile'][lvl] + ' ' + version + ': ' + Object.entries(pct).map(([k, v]) => k + ' ' + v).join(' | ') + '  (partite ' + totale + ', errori ' + errs.length + ')');
  if (out) { fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, JSON.stringify(res, null, 1)); }
  await b.close(); await T.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
