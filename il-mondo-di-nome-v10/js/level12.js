// L12 «La Corsa verso la Festa» — corsa automatica, motore C (2ª versione). GDD §2.5. Novità v0.7.
// Nuove meccaniche del GDD: (1) tre corsie (← → o scorrimento laterale); (2) cambio di scenario: si attraversano i paesaggi dei
// 4 mondi, ognuno con il suo ostacolo tipico ripreso dai livelli precedenti; (3) candeline dell'età (tutte = 3ª stella);
// (4) porte delle risposte nell'ultimo tratto: 2 domande, si entra nella porta giusta; la porta sbagliata non toglie vite, solo una stella.
// Vista da dietro il personaggio su un sentiero di carta a tre corsie. Arrivo alla Festa → scena finale (main.js).
// Default non definiti dal GDD (lunghezze, numeri, vista): pacchetto decisioni, «Sezione aggiunta v0.7».
import { COL, rng, tornRect, drawPoly, texturePatternStrong, Confetti, drawCandle, drawGrumpy, drawStarShape, drawParallaxHills, drawCloud, shade, setDarkScene, makeStarLayers, drawStarLayer, drawPolyCached } from "./paper.js";

const VW = 800, VH = 450, HZ = 150, GROUND = 410, F = 260, LANE = 170;
const RUN = 420;                       // u/s a velocità 100% (×0,65 Passeggiata, ×1,2 Sfida)
// v0.8 (durata ≈ 1 min): 4 tratti da 5200 u + porte 4200 u in Avventura (prima 17000 + 5200: ≈ 2,9 min); per modalità ×0,6 / ×1 / ×1,15
// così Passeggiata (più lenta) dura un po' meno e Sfida (più veloce) più o meno uguale: ≈ 55 s · 60 s · 57 s
export const LEN12 = { sec: 4800, gates: 3900, k: { passeggiata: 0.55, avventura: 1, sfida: 1.1 } };
let SEC = LEN12.sec, GATES = LEN12.gates, L12_LEN = SEC * 4 + GATES; // fissati da createLevel12 per la modalità corrente
// v0.8: personaggio +33% (132 → 176)
export const SPR_H = 176;
const SPR_W = SPR_H * 0.4;
const WORLD = [ // scenari: tinte della palette B e del Design System
  { name: "Le radici", sky: "#F3E9D7", far: "#6B9A7A", side: "#5c8a69", typ: "nuvola" },
  { name: "L'avventura", sky: "#F6D7A7", far: "#7FB0CF", side: "#E3C48D", typ: "castello" },
  { name: "Oggi", sky: "#E9E1D2", far: "#C9935F", side: "#D79A54", typ: "spine" },
  { name: "Domani", sky: "#203E56", far: "#2A5475", side: "#356A94", typ: "asteroide" },
];
const KIND = { nuvola: "high", striscione: "high", castello: "low", spine: "low", asteroide: "block", cassa: "block" };

/** candeline dell'età: oltre i 60 anni «candeline da dieci» (una grande = 10) + le unità (GDD §2.5, [DA APPROVARE]) */
export function candlesFor(age) {
  const a = Math.max(1, Math.round(+age || 40));
  if (a <= 60) return Array.from({ length: a }, () => 1);
  return [...Array.from({ length: Math.floor(a / 10) }, () => 10), ...Array.from({ length: a % 10 }, () => 1)];
}

function build(age, gates, mode) {
  const r = rng(1212), obs = [], cands = [], doors = [];
  const vals = candlesFor(age), per = Math.ceil(vals.length / 4);
  for (let w = 0; w < 4; w++) {
    const s0 = w * SEC, mine = vals.slice(w * per, (w + 1) * per);
    let s = s0 + Math.round(SEC * 0.17), ci = 0, k = 0; // v0.8: margini in proporzione alla lunghezza del tratto (prima 2600 / 2200 u fissi)
    const typ = WORLD[w].typ, dens = mode.id === "passeggiata" ? 1.35 : mode.id === "sfida" ? 0.85 : 1;
    const slots = []; // tratti liberi per le candeline
    while (s < s0 + SEC - Math.round(SEC * 0.12)) {
      const pat = k++ % 4, l = Math.floor(r() * 3) - 1;
      if (pat === 0) obs.push({ s, lane: l, type: typ });                                                   // ostacolo tipico su una corsia
      else if (pat === 1) { const free = Math.floor(r() * 3) - 1; [-1, 0, 1].filter(x => x !== free).forEach(x => obs.push({ s, lane: x, type: w === 3 ? "asteroide" : "cassa" })); slots.push({ s: s - 500, lane: free }); } // due corsie chiuse
      else if (pat === 2 && KIND[typ] !== "block") [-1, 0, 1].forEach(x => obs.push({ s, lane: x, type: w === 1 && k % 2 ? "striscione" : typ })); // su tutte e tre: salto o scivolata
      else { obs.push({ s, lane: l, type: typ }); slots.push({ s: s + 300, lane: -l || 1 }); }
      slots.push({ s: s + 450, lane: Math.floor(r() * 3) - 1 });
      s += Math.round((1150 + r() * 350) * dens);
    }
    // candeline del tratto, in file da 2–4 sulle corsie libere
    let si = 0;
    while (ci < mine.length && slots.length) {
      const sl = slots[si % slots.length], n = Math.min(mine.length - ci, 2 + (si % 3));
      for (let j = 0; j < n; j++) cands.push({ s: sl.s + j * 90 + Math.floor(si / slots.length) * 40, lane: sl.lane, val: mine[ci++], got: false });
      si++;
    }
  }
  // ultimo tratto: porte delle risposte (nessun ostacolo)
  gates.slice(0, 2).forEach((q, i) => {
    const opts = [q.right, ...q.wrong.slice(0, 2)], order = i ? [1, 0, 2] : [2, 1, 0]; // ordine fisso, la giusta mai sempre in mezzo
    doors.push({ s: 4 * SEC + Math.round(GATES * (0.33 + i * 0.4)), q: q.q, opts: order.map(j => opts[j]), right: order.indexOf(0) - 1, done: false, ok: null });
  });
  // le candeline non devono stare su un ostacolo
  const clean = cands.filter(c => !obs.some(o => o.lane === c.lane && Math.abs(o.s - c.s) < 160));
  for (const c of cands) if (!clean.includes(c)) { c.lane = [-1, 0, 1].find(l => !obs.some(o => o.lane === l && Math.abs(o.s - c.s) < 160)) ?? c.lane; }
  return { obs, cands, doors };
}

export function createLevel12(api) {
  const skyL = makeStarLayers(121); // v0.9: stelle lontane del Mondo 4 (notte)
  const { canvas, frames, mode } = api;
  { const k = LEN12.k[mode.id] || 1; SEC = Math.round(LEN12.sec * k); GATES = Math.round(LEN12.gates * k); L12_LEN = SEC * 4 + GATES; }
  const g = canvas.getContext("2d");
  const pat = texturePatternStrong(g);
  const conf = new Confetti();
  const L = build(api.age, api.gates || [], mode);
  const target = L.cands.reduce((a, c) => a + c.val, 0);
  let scale = 1, ox = 0, oy = 0, W = 0, H = 0;
  let s, prevS, lane, px, jy, vy, slideT, lives, invuln, slow, t = 0, runT = 0, banner = null, done = false, defeats = 0, cp = 0, wrong = 0, hits = 0;
  const tol = mode.tolerance === "alta" ? 30 : mode.tolerance === "media" ? 40 : 50; // altezza minima del salto per superare un ostacolo basso
  function reset(full) {
    if (full) { cp = 0; L.cands.forEach(c => { c.got = false; }); L.doors.forEach(d => { d.done = false; d.ok = null; }); wrong = 0; hits = 0; }
    s = prevS = cp * SEC; lane = 0; px = 0; jy = 0; vy = 0; slideT = 0; lives = mode.lives; invuln = 1.2; slow = 0;
    L.obs.forEach(o => { if (o.s >= s) o.hit = false; });
    banner = { text: full ? "← → cambia corsia · Salta · Scivola" : `Si riparte dall'ingresso del Mondo ${cp + 1}`, t: 2.6 };
  }
  reset(true);

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = canvas.width = Math.round(canvas.clientWidth * dpr); H = canvas.height = Math.round(canvas.clientHeight * dpr);
    const top = 64 * dpr;
    scale = Math.min(W / VW, (H - top) / VH); ox = (W - VW * scale) / 2; oy = top + (H - top - VH * scale) / 2;
  }

  const keys = {};
  const jump = () => { if (done || api.isPaused()) return; if (jy <= 0.01) { vy = 900; slideT = 0; } };
  const slide = () => { if (done || api.isPaused()) return; if (jy <= 0.01) slideT = 0.75; else vy = Math.min(vy, -700); };
  const move = d => { if (done || api.isPaused()) return; lane = Math.max(-1, Math.min(1, lane + d)); };
  const kd = e => {
    if (e.repeat) return;
    if ([" ", "ArrowUp", "w", "W"].includes(e.key)) jump(); else if (["ArrowDown", "s", "S"].includes(e.key)) slide();
    else if (["ArrowLeft", "a", "A"].includes(e.key)) move(-1); else if (["ArrowRight", "d", "D"].includes(e.key)) move(1); else return;
    e.preventDefault();
  };
  window.addEventListener("keydown", kd);
  let sw = null; // gesti: tocco = salto, scorrimento giù = scivolata, sinistra/destra = corsia (GDD §2.5)
  const pd = e => { if (e.pointerType === "mouse") return; sw = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const pu = e => {
    if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1); else if (dy > 30) slide(); else jump();
  };
  canvas.addEventListener("pointerdown", pd); canvas.addEventListener("pointerup", pu);
  api.bindTouch("touch-l12", (k, down) => { if (!down) return; if (k === "jump") jump(); else if (k === "slide") slide(); else if (k === "left") move(-1); else if (k === "right") move(1); }); // tasti a schermo come L4 (default N2)

  const world = () => Math.max(0, Math.min(3, Math.floor(s / SEC)));
  const got = () => L.cands.filter(c => c.got).reduce((a, c) => a + c.val, 0);
  let god = false; // solo test (simulazione della durata): gli urti non contano
  function hit() {
    if (god) return;
    if (invuln > 0) return;
    invuln = 1.3; hits++; conf.burst(VW / 2 + px, GROUND - 60 - jy, 14, ["#fff", COL.terracotta, COL.senape]);
    if (lives === Infinity) { slow = 0.8; return; } // Passeggiata: un urto fa solo rallentare un poco (GDD §3.2)
    lives--;
    if (lives <= 0) { defeats++; api.defeat(defeats, () => { reset(false); api.resume(); }); } // checkpoint all'ingresso di ogni mondo
  }
  function update(dtReal) {
    if (done) return;
    const dt = Math.max(0, Math.min(dtReal, 1 / 30)); // il primo frame può arrivare con dt negativo
    t += dt; runT += dt; invuln -= dt; slideT -= dt; slow -= dt;
    if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
    prevS = s; s += RUN * mode.speed * (slow > 0 ? 0.55 : 1) * dt;
    px += (lane * LANE - px) * Math.min(1, dt * 12);
    if (jy > 0 || vy > 0) { vy -= 2600 * dt; jy = Math.max(0, jy + vy * dt); if (jy === 0) vy = 0; }
    const w = world(); if (w > cp && s < 4 * SEC) { cp = w; banner = { text: `Mondo ${w + 1} · ${WORLD[w].name}`, t: 1.8 }; }
    if (s >= 4 * SEC && cp < 4) { cp = 4; banner = { text: "Le porte delle risposte!", t: 1.8 }; }
    const myLane = Math.round(px / LANE);
    for (const o of L.obs) {
      if (o.hit || o.s <= prevS || o.s > s) continue;
      if (o.lane !== myLane) continue;
      const k = KIND[o.type];
      if ((k === "low" && jy < tol) || (k === "high" && !(slideT > 0 && jy < 20)) || k === "block") { o.hit = true; hit(); }
    }
    for (const c of L.cands) if (!c.got && c.s > prevS - 40 && c.s <= s + 40 && c.lane === myLane && jy < 120) { c.got = true; conf.burst(VW / 2 + px, GROUND - 40, 6, [COL.senape, "#fff"]); }
    for (const d of L.doors) {
      if (!d.done && d.s - s < 1500 && d.s > s && (!banner || !banner.door)) banner = { text: d.q, t: (d.s - s) / (RUN * mode.speed) + 0.2, door: true };
      if (!d.done && d.s > prevS && d.s <= s) {
        d.done = true; d.ok = myLane === d.right; if (!d.ok) wrong++;
        conf.burst(VW / 2 + px, GROUND - 120, d.ok ? 30 : 8, d.ok ? undefined : ["#fff"]);
        banner = { text: d.ok ? "✓ Porta giusta!" : `✕ Era «${d.opts[d.right + 1]}»: nessuna vita persa`, t: 1.6 };
      }
    }
    if (s >= L12_LEN) {
      done = true;
      const n = got(), base = n >= target ? 3 : n >= target * 0.8 ? 2 : 1, stars = Math.max(1, base - wrong);
      api.win({ stars, festa: true, detail: `Candeline ${n}/${target} · porte giuste ${L.doors.filter(d => d.ok).length}/${L.doors.length}` });
    }
    conf.update(dt);
    const compact = canvas.clientWidth < 600;
    api.hud(lives === Infinity ? "♥ ∞" : "♥ " + lives, compact ? `Candeline ${got()}/${target}` : `Candeline ${got()}/${target} · ${cp < 4 ? `Mondo ${cp + 1}/4` : "Verso la Festa"}`, true);
  }

  // proiezione: dz = distanza davanti al personaggio
  const P = (dz, x) => { const k = F / (F + Math.max(-F * 0.6, dz)); return { k, x: VW / 2 + (x - px * 0) * k - px * k, y: HZ + (GROUND - HZ) * k }; };
  function drawObs(o, p) {
    const k = p.k, x = p.x, y = p.y;
    g.save(); g.translate(x, y); g.scale(k, k);
    if (o.type === "nuvola") { g.fillStyle = "rgba(43,35,32,.18)"; g.fillRect(-60, -6, 120, 8); drawGrumpy(g, -70, -230, 140, 90, t, 1); g.fillStyle = COL.ink; g.fillRect(-3, -140, 6, 140); } // Nuvoletta di L1, in alto: si passa scivolando
    else if (o.type === "castello") { drawPoly(g, [[-60, 0], [-50, -70], [50, -70], [60, 0]], "#E3C48D", { ink: true , elev: 3 }); drawPoly(g, [[-36, -70], [-36, -96], [-12, -96], [-12, -70]], "#E3C48D", { ink: true , elev: 3 }); drawPoly(g, [[12, -70], [12, -96], [36, -96], [36, -70]], "#E3C48D", { ink: true , elev: 3 }); drawStarShape(g, 0, -110, 12, COL.senape); }
    else if (o.type === "striscione") { g.fillStyle = COL.ink; g.fillRect(-74, -210, 6, 210); g.fillRect(68, -210, 6, 210); drawPoly(g, tornRect(-74, -210, 148, 120, 31, 2), COL.terracotta, { ink: true , elev: 3 }); g.fillStyle = COL.carta; for (let i = 0; i < 3; i++) g.fillRect(-60, -196 + i * 34, 120, 8); }
    else if (o.type === "spine") { for (let i = 0; i < 5; i++) drawPoly(g, [[-70 + i * 28, 0], [-56 + i * 28, -46], [-42 + i * 28, 0]], "#BFE3CF", { ink: true, lw: 2 , elev: 3 }); } // spine morbide di L7
    else if (o.type === "asteroide") { const pts = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + t, rr = 70 * (0.85 + ((i * 37) % 7) / 25); pts.push([Math.cos(a) * rr, -75 + Math.sin(a) * rr]); } drawPoly(g, pts, "#F2B8A0", { ink: true , elev: 3 }); g.fillStyle = COL.ink; g.beginPath(); g.arc(-20, -85, 5, 0, 7); g.arc(20, -85, 5, 0, 7); g.fill(); }
    else { drawPoly(g, tornRect(-70, -150, 140, 150, 17, 2), "#C9935F", { ink: true , elev: 3 }); g.strokeStyle = COL.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(-70, -150); g.lineTo(70, 0); g.moveTo(70, -150); g.lineTo(-70, 0); g.stroke(); } // cassa di carta: si cambia corsia
    g.restore();
  }
  function drawDoor(d, dz) {
    for (let i = 0; i < 3; i++) {
      const p = P(dz, (i - 1) * LANE); g.save(); g.translate(p.x, p.y); g.scale(p.k, p.k);
      const col = d.done ? (i - 1 === d.right ? COL.salvia : "#E9E1D2") : [COL.terracotta, COL.mare, COL.salvia][i];
      drawPoly(g, [[-72, 0], [-72, -200], [-50, -240], [50, -240], [72, -200], [72, 0], [52, 0], [52, -190], [-52, -190], [-52, 0]], col, { ink: true , elev: 3 });
      g.font = '700 28px "Atkinson Hyperlegible", sans-serif'; const tw = Math.min(200, g.measureText(d.opts[i]).width + 24);
      drawPoly(g, tornRect(-tw / 2, -300, tw, 46, 40 + i, 2), COL.carta, { ink: true , elev: 3 });
      g.fillStyle = COL.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(d.opts[i], 0, -276, 196); g.textBaseline = "alphabetic";
      g.restore();
    }
  }
  function draw() {
    const wi = world(), Wd = WORLD[wi], night = wi === 3;
    setDarkScene(night); // v0.9: Mondo 4 di notte → luce radente al posto delle ombre scure (§4.8)
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = Wd.sky; g.fillRect(0, 0, W, H);
    g.setTransform(scale, 0, 0, scale, ox, oy);
    const x0 = -ox / scale, x1 = (W - ox) / scale, yB = (H - oy) / scale;
    if (night) { drawStarLayer(g, skyL.far, { x0, w: x1 - x0, yMin: 0, yH: HZ, t, speed: 0.05 }, "rgba(255,253,247,.50)"); for (let i = 0; i < 40; i++) drawStarShape(g, x0 + ((i * 97) % 1000) / 1000 * (x1 - x0), 10 + ((i * 53) % 130), 4 + (i % 3) * 2, i % 5 ? "rgba(255,253,247,.85)" : COL.senape); }
    else { g.beginPath(); g.arc(640, 70, 34, 0, 7); g.fillStyle = COL.senape; g.fill(); g.lineWidth = 4; g.strokeStyle = "#fff"; g.stroke(); }
    // v0.8 «rilievo 3D»: tre piani in parallasse laterale (si spostano di poco cambiando corsia e scorrono lenti con la corsa)
    if (!night) for (let i = 0; i < 5; i++) drawCloud(g, x0 + (((i * 230 - s * 0.004 - px * 0.08) % (x1 - x0 + 300)) + (x1 - x0 + 300)) % (x1 - x0 + 300) - 150, 40 + (i % 3) * 26, 0.6);
    drawParallaxHills(g, px + s * 0.01, 0.15, { y: HZ - 18, h: 46, step: 220, color: shade(Wd.far, 1.12) || Wd.far, seed: 40 + wi, x0, x1, elev: 1 });
    drawPolyCached(g, `l12band|${wi}|${Math.round(x0)}|${Math.round(x1)}`, tornRect(x0 - 10, HZ - 40, x1 - x0 + 20, 60, 90 + wi, 5), Wd.far, { outline: "#fff", shadow: true, elev: 1 });
    if (!night) { g.fillStyle = "rgba(243,233,215,.28)"; g.fillRect(x0 - 10, HZ - 60, x1 - x0 + 20, 70); } // v0.9 (N): foschia tra i piani lontani
    drawParallaxHills(g, px + s * 0.02, 0.35, { y: HZ + 22, h: 26, step: 180, color: Wd.side, seed: 60 + wi, x0, x1, elev: 2 });
    drawPoly(g, [[x0 - 10, HZ + 10], [x1 + 10, HZ + 10], [x1 + 10, yB + 10], [x0 - 10, yB + 10]], Wd.side, { outline: null, shadow: false });
    // sentiero di carta a tre corsie
    const far = P(3200, 0), near = P(-60, 0), hw = LANE * 1.5;
    for (const sd of [-1, 1]) { g.fillStyle = "#DBDAD5"; g.beginPath(); g.moveTo(far.x - hw * far.k + sd * 10 * far.k, far.y); g.lineTo(far.x + hw * far.k + sd * 10 * far.k, far.y); g.lineTo(near.x + hw * near.k + sd * 10 * near.k, near.y + 4); g.lineTo(near.x - hw * near.k + sd * 10 * near.k, near.y + 4); g.closePath(); g.fill(); } // v0.9 (N): bordi di spessore del sentiero (= shade(carta, .86))
    drawPoly(g, [[far.x - hw * far.k, far.y], [far.x + hw * far.k, far.y], [near.x + hw * near.k, near.y], [near.x - hw * near.k, near.y]], night ? "#E9E1D2" : COL.carta, { ink: true, lw: 3 });
    g.strokeStyle = COL.ink; g.lineWidth = 2; g.setLineDash([14, 12]);
    for (const sx of [-0.5, 0.5]) { g.beginPath(); g.moveTo(far.x + sx * LANE * far.k, far.y); g.lineTo(near.x + sx * LANE * near.k, near.y); g.stroke(); }
    g.setLineDash([]);
    // strisce trasversali (senso di velocità) e scenario ai lati
    for (let m = Math.ceil(s / 400) * 400; m < s + 3000; m += 400) { const p = P(m - s, 0); g.fillStyle = "rgba(43,35,32,.12)"; g.fillRect(p.x - hw * p.k, p.y, hw * 2 * p.k, Math.max(1, 6 * p.k)); }
    for (let m = Math.ceil(s / 700) * 700 + 350; m < s + 3000; m += 700) for (const side of [-1, 1]) {
      const wm = Math.min(3, Math.floor(m / SEC)), p = P(m - s, side * LANE * 2.6); g.save(); g.translate(p.x, p.y); g.scale(p.k, p.k);
      if (wm === 0) { g.fillStyle = COL.ink; g.fillRect(-5, -90, 10, 90); drawPoly(g, tornRect(-45, -170, 90, 90, m % 97, 4), COL.salvia, { ink: true }); }
      else if (wm === 1) { drawPoly(g, [[-40, 0], [-40, -90], [40, -90], [40, 0]], side < 0 ? "#7FB0CF" : COL.carta, { ink: true }); drawPoly(g, [[-48, -88], [0, -130], [48, -88]], COL.terracotta, { ink: true }); }
      else if (wm === 2) { drawPoly(g, [[-45, 0], [-45, -190], [45, -190], [45, 0]], "#E9E1D2", { ink: true }); g.fillStyle = COL.senape; for (let r = 0; r < 4; r++) g.fillRect(-26, -170 + r * 42, 18, 22), g.fillRect(8, -170 + r * 42, 18, 22); }
      else { drawStarShape(g, 0, -120, 26, COL.senape); g.fillStyle = "rgba(255,253,247,.6)"; g.fillRect(-2, -94, 4, 94); }
      g.restore();
    }
    // Festa all'arrivo
    const fz = L12_LEN - s;
    if (fz < 3200) { const p = P(fz, 0); g.save(); g.translate(p.x, p.y); g.scale(p.k, p.k);
      drawPoly(g, [[-260, 0], [-260, -260], [260, -260], [260, 0], [220, 0], [220, -220], [-220, -220], [-220, 0]], COL.terracotta, { ink: true, elev: 3, lw: 4 });
      for (let i = 0; i < 9; i++) drawPoly(g, [[-250 + i * 56, -258], [-222 + i * 56, -258], [-236 + i * 56, -222]], [COL.senape, COL.salvia, COL.mare][i % 3], { lw: 2, elev: 3 });
      g.font = '700 54px "Fraunces", serif'; g.fillStyle = COL.carta; g.textAlign = "center"; g.fillText("Festa!", 0, -280); g.restore(); }
    // oggetti dal più lontano al più vicino
    const items = [];
    for (const o of L.obs) { const dz = o.s - s; if (dz > -80 && dz < 3000 && !(o.hit && dz < 0)) items.push([dz, () => drawObs(o, P(dz, o.lane * LANE))]); }
    for (const c of L.cands) { const dz = c.s - s; if (!c.got && dz > -40 && dz < 2600) items.push([dz, () => { const p = P(dz, c.lane * LANE); g.save(); g.translate(p.x, p.y - 30 * p.k); g.scale(p.k * (c.val > 1 ? 2.2 : 1.5), p.k * (c.val > 1 ? 2.2 : 1.5)); drawCandle(g, 0, 0, t); if (c.val > 1) { g.font = '700 12px "Atkinson Hyperlegible", sans-serif'; g.fillStyle = COL.carta; g.textAlign = "center"; g.fillText("10", 0, 8); } g.restore(); }]); }
    for (const d of L.doors) { const dz = d.s - s; if (dz > -60 && dz < 3000) items.push([dz, () => drawDoor(d, dz)]); }
    items.sort((a, b) => b[0] - a[0]).forEach(([dz, f]) => { if (dz > 0) f(); });
    // personaggio (vista da dietro il sentiero: si usa la figura di lato dei livelli precedenti, come un burattino di carta)
    const pxs = VW / 2 + px - px; // la camera segue il personaggio: il sentiero si sposta, il personaggio resta al centro
    g.fillStyle = "rgba(43,35,32,.30)"; g.beginPath(); g.ellipse(pxs, GROUND + 4, 40 - Math.min(20, jy / 8), 9, 0, 0, 7); g.fill();
    if (!(invuln > 0 && Math.floor(t * 4) % 2)) {
      g.save(); g.translate(pxs, GROUND - jy);
      if (slideT > 0 && jy < 1) g.drawImage(frames.slide, -420 * 0.22 / 2, -300 * 0.22, 420 * 0.22, 300 * 0.22);
      else { const pose = jy > 1 ? "jump" : (Math.floor(runT * 9) % 2 ? "walk1" : "walk2"); g.drawImage(frames[pose], -SPR_W / 2, -SPR_H, SPR_W, SPR_H); }
      g.restore();
    }
    items.forEach(([dz, f]) => { if (dz <= 0) f(); });
    conf.draw(g);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (banner) {
      const dpr = W / Math.max(1, canvas.clientWidth), cw = canvas.clientWidth, chh = canvas.clientHeight;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = Math.min(1, banner.t * 2);
      g.font = `700 ${banner.door ? 22 : 24}px "Fraunces", serif`; const bw = Math.min(cw - 24, g.measureText(banner.text).width + 32);
      drawPoly(g, tornRect(cw / 2 - bw / 2, Math.max(70, chh * 0.2) - 24, bw, 48, 23, 2), COL.carta);
      g.fillStyle = COL.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(banner.text, cw / 2, Math.max(70, chh * 0.2) + 1, bw - 16); g.textBaseline = "alphabetic"; g.globalAlpha = 1;
      g.setTransform(1, 0, 0, 1, 0, 0);
    }
    g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.85; g.fillStyle = pat; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    setDarkScene(false);
  }

  return {
    resize, update, draw,
    restart() { defeats = 0; reset(true); },
    skipWin() { done = true; api.win({ stars: 1, festa: true, skipped: true, detail: `Prosegui comunque · candeline ${got()}/${target}` }); },
    destroy() { window.removeEventListener("keydown", kd); canvas.removeEventListener("pointerdown", pd); canvas.removeEventListener("pointerup", pu); document.querySelector("#touch-l12")?.classList.add("hidden"); },
    _god(on = true) { god = on; },
    debug: () => ({ s, len: L12_LEN, sec: SEC, lane, myLane: Math.round(px / LANE), jy, slideT, lives, cp, world: world(), got: got(), target, nCands: L.cands.length, big: L.cands.filter(c => c.val > 1).length, wrong, hits, done,
      doors: L.doors.map(d => ({ s: d.s, q: d.q, opts: d.opts, right: d.right, done: d.done, ok: d.ok })),
      obsTypes: [0, 1, 2, 3].map(w => [...new Set(L.obs.filter(o => Math.floor(o.s / SEC) === w).map(o => o.type))]),
      obs: L.obs.map(o => ({ s: o.s, lane: o.lane, type: o.type, kind: KIND[o.type] })), feasible: L.obs.reduce((m, o) => { (m[o.s] ||= []).push(o); return m; }, {}) && true }),
    _teleport(x) { s = prevS = x; px = lane * LANE; },
    _lane(n) { lane = n; px = n * LANE; },
    _collectAll() { L.cands.forEach(c => { c.got = true; }); },
    _clearObs() { L.obs.forEach(o => { o.hit = true; }); },
  };
}
