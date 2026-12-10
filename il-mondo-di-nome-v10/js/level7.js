// L7 «La Torre degli Interruttori» — platform verticale (motore P, 2ª versione). GDD §2.3. Novità v0.5.
// Si sale invece di scorrere a destra. Gli interruttori (toccati, anche a mezz'aria) scambiano le piattaforme «piene» e «vuote»:
// famiglia A (terracotta a righe, angoli vivi) e famiglia B (salvia a pois, angoli tondi). Nessun nemico: solo spine morbide e raffiche di vento.
// Riusa i fotogrammi del personaggio di L1, lo stile «carta» e i tasti touch di L1. Grafica segnaposto nello stile «Album di Carta».
import { COL, rng, tornRect, drawPoly, drawPolyCached, texturePatternStrong, Confetti, drawCandle, drawStarShape, drawCloud, softShadow, shade, ELEV } from "./paper.js";

// v0.8 (durata ≈ 1 min): 9 piani + terrazza (erano 12: ≈ 1,5 min → ≈ 1 min); pianerottoli 3, 6, 9 come prima, vento nei piani 7–8 (prima 7–11)
// v0.8: personaggio +33% (SPR_H 104 → 138); hit-box larga 36 (era 30), altezza invariata 84 (portata degli interruttori invariata)
// Passeggiata 6 piani (pianerottoli 3 e 6, cartolina sul 6°, vento nei piani 4–5): un po' più corta, come chiesto per la modalità più lenta
export const FLOORS_BY_MODE = { passeggiata: 6, avventura: 9, sfida: 9 }, SPR_H = 138;
let FLOORS = 9, WIND = [7, 8]; // fissati da createLevel7 per la modalità corrente
const VW = 480, VIEW_H = 440, FLOOR = 110, PW = 36, PH = 84, SPR_W = SPR_H * 0.4;
const TOL = { alta: { coyote: 0.15, buffer: 0.18 }, media: { coyote: 0.1, buffer: 0.12 }, bassa: { coyote: 0.05, buffer: 0.06 } };
const fy = k => -k * FLOOR; // quota del piano k (il piano 0 è il pavimento della torre, y cresce verso il basso)

function buildTower(mode) {
  const plats = [], sw = [], candles = [], spikes = [], frames = [];
  let fam = 0, cart = null;
  plats.push({ k: 0, x: 0, w: VW, kind: "wood" });
  for (let k = 1; k <= FLOORS; k++) {
    if (k % 3 === 0) { // pianerottolo di legno, sempre pieno: checkpoint (GDD: un pianerottolo ogni 3 piani)
      plats.push({ k, x: 0, w: VW, kind: "wood", landing: true });
      [120, 240, 360].forEach(x => candles.push({ x, y: fy(k) - 26 }));
      if (k === 6 && mode.id !== "passeggiata") spikes.push({ x: 400, w: 80, y: fy(k) });
      if (k === 9 && mode.id !== "passeggiata") spikes.push({ x: 0, w: 70, y: fy(k) });
      if (k === FLOORS) cart = { x: 440, y: fy(k) - 40, got: false }; // cartolina del mondo 3 in fondo all'ultimo pianerottolo (9° piano; 6° in Passeggiata)
      continue;
    }
    const right = k % 3 === 2, x = right ? 260 : 40, kind = fam % 2 ? "B" : "A";
    plats.push({ k, x, w: 180, kind });
    [x + 45, x + 90, x + 135].forEach(cx => candles.push({ x: cx, y: fy(k) - 26 }));
    // interruttore di ogni piano: sospeso alla sua quota, sopra il bordo interno del piano di sotto. Anche il 1° piano ne ha uno,
    // così chi cade su un pavimento di legno con lo stato «sbagliato» può sempre rimetterlo a posto (nessun blocco senza uscita)
    // quota: 140 u sopra il piano di sotto (si tocca saltando da lì), fuori portata dal piano ancora più in basso (testa + salto = 220 u)
    sw.push({ x: right ? 200 : 280, y: fy(k) - 30, touch: false });
    fam++;
    if (k % 3 === 2) frames.push({ x: right ? 60 : 340, y: fy(k) - 60 }); // quadri con le foto (segnaposto)
  }
  plats.push({ k: FLOORS + 1, x: 0, w: VW, kind: "wood", terrace: true });
  return { plats, sw, candles, spikes, frames, cart };
}

export function createLevel7(api) {
  const { canvas, frames, mode } = api;
  FLOORS = FLOORS_BY_MODE[mode.id] || 9; WIND = [FLOORS - 2, FLOORS - 1];
  const g = canvas.getContext("2d");
  const tol = TOL[mode.tolerance];
  const conf = new Confetti();
  const pat = texturePatternStrong(g);
  const windK = mode.id === "passeggiata" ? 0.5 : mode.id === "sfida" ? 1.2 : 1;
  let T, pl, st = 0, t = 0, camY = 0, scale = 1, ox = 0, viewH = VIEW_H, lives, defeats = 0, invuln = 0, done = false, runT = 0, cp, gust = 0, gustDir = 1, banner = null;
  const keys = { left: false, right: false, jump: false };
  let lastJumpPress = -9;

  function reset(full) {
    if (full) { T = buildTower(mode); cp = { k: 0, st: 0 }; t = 0; }
    pl = { x: VW / 2 - PW / 2, y: fy(cp.k), vx: 0, vy: 0, onGround: true, coyote: 0, face: 1 };
    st = cp.st; lives = mode.lives; invuln = full ? 0 : 1.2;
    camY = pl.y - viewH * 0.62;
  }
  reset(true);
  banner = { text: "Tocca gli interruttori: le piattaforme cambiano!", t: 3.5 };

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
    scale = Math.min(canvas.height / VIEW_H, canvas.width / (VW + 20));
    viewH = canvas.height / scale; ox = (canvas.width / scale - VW) / 2;
  }
  const cssPx = n => n * (canvas.width / Math.max(1, canvas.clientWidth)) / scale;

  const onKey = (e, down) => {
    const k = e.key;
    if (["ArrowLeft", "a", "A"].includes(k)) keys.left = down;
    else if (["ArrowRight", "d", "D"].includes(k)) keys.right = down;
    else if ([" ", "ArrowUp", "w", "W"].includes(k)) { if (down && !keys.jump) lastJumpPress = t; keys.jump = down; }
    else return;
    e.preventDefault();
  };
  const kd = e => onKey(e, true), ku = e => onKey(e, false);
  window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
  api.bindTouch("touch-l1", (k, down) => { if (k === "jump" && down && !keys.jump) lastJumpPress = t; keys[k] = down; });

  const solid = p => p.kind === "wood" || (p.kind === "A" ? st === 0 : st === 1);
  const floorOf = y => Math.max(0, Math.min(FLOORS + 1, Math.round(-y / FLOOR)));

  function hud() {
    const lv = mode.lives === Infinity ? "♥ ∞" : "♥ " + lives, f = Math.min(FLOORS, floorOf(pl.y));
    const got = T.candles.filter(c => c.got).length;
    api.hud(lv, canvas.clientWidth < 481 ? `Piano ${f}/${FLOORS}` : `Piano ${f}/${FLOORS} · Candeline ${got}/${T.candles.length}${T.cart.got ? " · Cartolina ✓" : ""}`);
  }

  function loseLife() {
    if (invuln > 0) return;
    conf.burst(pl.x + PW / 2, pl.y - PH / 2, 14, ["#fff", COL.terracotta, COL.senape]);
    if (mode.lives === Infinity) { invuln = 1.2; pl.vy = -380; pl.x += pl.x > VW / 2 ? -50 : 50; return; } // Passeggiata: solo un rimbalzo
    lives--;
    if (lives <= 0) {
      defeats++;
      api.defeat(defeats, () => { lives = mode.lives; reset(false); api.resume(); });
      return;
    }
    const keep = lives; reset(false); lives = keep; // reset() rimette le vite al massimo: qui si conserva il conteggio
  }

  function update(dt) {
    if (done) return;
    t += dt; invuln -= dt;
    if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
    // raffiche di vento nei piani 7–8 (v0.8; prima 7–11) (pericolo ambientale): ogni 6 s per 1,6 s, annunciate
    const f = floorOf(pl.y);
    const cyc = t % 6;
    gust = f >= WIND[0] && f <= WIND[1] && cyc > 4.4 ? 1 : 0;
    if (f >= WIND[0] && f <= WIND[1] && cyc > 3.6 && cyc < 3.7) { gustDir = Math.floor(t / 6) % 2 ? -1 : 1; banner = { text: gustDir > 0 ? "Vento → in arrivo!" : "← Vento in arrivo!", t: 0.8 }; }
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (dir) pl.face = dir;
    pl.vx = dir * 230 * mode.speed + gust * gustDir * 150 * windK;
    if (pl.onGround) pl.coyote = tol.coyote; else pl.coyote -= dt;
    if (t - lastJumpPress <= tol.buffer && pl.coyote > 0) { pl.vy = -700; pl.onGround = false; pl.coyote = 0; lastJumpPress = -9; }
    pl.vy = Math.min(pl.vy + (1800 + (!keys.jump && pl.vy < 0 ? 1600 : 0)) * dt, 1100);
    pl.x = Math.max(0, Math.min(VW - PW, pl.x + pl.vx * dt));
    const prevBottom = pl.y; pl.y += pl.vy * dt; pl.onGround = false;
    if (pl.vy >= 0) for (const p of T.plats) {
      const py = fy(p.k);
      if (solid(p) && prevBottom <= py + 1 && pl.y >= py && pl.x + PW - 4 > p.x && pl.x + 4 < p.x + p.w) {
        pl.y = py; pl.vy = 0; pl.onGround = true;
        if (p.terrace) return win();
        if (p.landing && p.k > cp.k && (mode.id !== "sfida" || p.k === 6)) { cp = { k: p.k, st }; banner = { text: "Pianerottolo: si riparte da qui", t: 1.4 }; }
      }
    }
    if (pl.onGround && dir) runT += dt;
    // interruttori: scattano al contatto (anche a mezz'aria), si riarmano quando il personaggio si allontana
    for (const s of T.sw) {
      const touching = pl.x + PW > s.x - 18 && pl.x < s.x + 18 && pl.y - PH < s.y + 14 && pl.y > s.y - 14; // area di contatto verticale ±14 u (il disegno è un tondo di raggio 18)
      if (touching && !s.touch) { st = 1 - st; conf.burst(s.x, s.y, 10, [COL.senape, "#fff"]); }
      s.touch = touching;
    }
    for (const c of T.candles) if (!c.got && Math.abs(pl.x + PW / 2 - c.x) < 22 && pl.y - PH < c.y + 10 && pl.y > c.y - 24) { c.got = true; conf.burst(c.x, c.y, 6, [COL.senape, "#fff"]); }
    const ct = T.cart; if (!ct.got && Math.abs(pl.x + PW / 2 - ct.x) < 34 && pl.y - PH < ct.y + 30 && pl.y > ct.y - 30) { ct.got = true; conf.burst(ct.x, ct.y, 20); banner = { text: "Cartolina trovata!", t: 1.4 }; }
    for (const s of T.spikes) if (pl.onGround && Math.abs(pl.y - s.y) < 2 && pl.x + PW - 6 > s.x && pl.x + 6 < s.x + s.w) loseLife();
    // telecamera verticale morbida
    const target = Math.min(pl.y - viewH * 0.62, fy(0) + 60 - viewH);
    camY += (target - camY) * Math.min(1, dt * 6);
    conf.update(dt); hud();
  }

  function win() {
    done = true;
    const got = T.candles.filter(c => c.got).length, pct = got / T.candles.length;
    const stars = pct >= 0.8 ? (T.cart.got ? 3 : 2) : 1;
    api.win({ stars, detail: `Candeline ${got}/${T.candles.length}${T.cart.got ? " · cartolina trovata" : ""}`, cartolina: T.cart.got });
  }

  // v0.9 (rilievo-3d §4.6): muro di mattoni pre-renderizzato una sola volta in una tessera 160×80 u (canvas fuori schermo, 2 px per u)
  let brickPat = null;
  function brickPattern() {
    if (brickPat) return brickPat;
    const k = 2, c = document.createElement("canvas"); c.width = 160 * k; c.height = 80 * k; const b = c.getContext("2d"); b.scale(k, k);
    const a = shade(COL.kraft, 0.97), z = shade(COL.kraft, 1.02);
    const brick = (x, y, i) => { b.fillStyle = i % 2 ? a : z; b.fillRect(x, y, 80, 40); b.fillStyle = "rgba(255,253,247,.50)"; b.fillRect(x, y, 80, 1); b.fillStyle = "rgba(43,35,32,.12)"; b.fillRect(x, y + 38, 80, 2); };
    brick(0, 0, 0); brick(80, 0, 1); brick(-40, 40, 1); brick(40, 40, 0); brick(120, 40, 1);
    b.fillStyle = "rgba(43,35,32,.14)"; b.fillRect(0, 0, 160, 2); b.fillRect(0, 40, 160, 2); b.fillRect(0, 0, 2, 40); b.fillRect(80, 0, 2, 40); b.fillRect(40, 40, 2, 40); b.fillRect(120, 40, 2, 40); // malta
    brickPat = g.createPattern(c, "repeat"); return brickPat;
  }
  function platShape(p, active) {
    const y = fy(p.k), h = 18;
    if (p.kind === "wood") {
      drawPolyCached(g, `wood|${p.k}|${p.x}|${p.w}|${y}`, tornRect(p.x, y, p.w, h + (p.k === 0 ? 120 : 0), p.k * 7 + 3, 3), p.terrace ? COL.senape : "#c9935f", { ink: true, elev: 2 });
      g.strokeStyle = "rgba(43,35,32,.35)"; g.lineWidth = 2; for (let x = p.x + 40; x < p.x + p.w; x += 60) { g.beginPath(); g.moveTo(x, y + 3); g.lineTo(x, y + h - 3); g.stroke(); }
      return;
    }
    if (!active) { // «vuota»: solo il contorno tratteggiato, si attraversa
      g.save(); g.setLineDash([8, 7]); g.lineWidth = 3; g.strokeStyle = "rgba(43,35,32,.55)";
      if (p.kind === "A") g.strokeRect(p.x, y, p.w, h); else { g.beginPath(); g.roundRect(p.x, y, p.w, h, 9); g.stroke(); }
      g.restore(); return;
    }
    if (p.kind === "A") { // famiglia A: terracotta a righe diagonali, angoli vivi
      drawPolyCached(g, `platA|${p.x}|${p.w}|${y}`, [[p.x, y], [p.x + p.w, y], [p.x + p.w, y + h], [p.x, y + h]], COL.terracotta, { ink: true });
      g.save(); g.beginPath(); g.rect(p.x, y, p.w, h); g.clip(); g.strokeStyle = "rgba(255,253,247,.8)"; g.lineWidth = 4;
      for (let x = p.x - 20; x < p.x + p.w + 20; x += 16) { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + 14, y); g.stroke(); } g.restore();
    } else { // famiglia B: salvia a pois, angoli tondi
      g.save(); g.beginPath(); g.roundRect(p.x, y, p.w, h, 9); softShadow(g); g.fillStyle = COL.salvia; g.fill(); g.restore(); // v0.8: ombra morbida
      g.beginPath(); g.roundRect(p.x, y, p.w, h, 9); g.lineWidth = 7; g.strokeStyle = COL.ink; g.stroke(); g.fillStyle = COL.salvia; g.fill(); g.lineWidth = 3; g.strokeStyle = "#fff"; g.stroke();
      g.fillStyle = COL.carta; for (let x = p.x + 14; x < p.x + p.w - 8; x += 20) { g.beginPath(); g.arc(x, y + h / 2, 3.5, 0, 7); g.fill(); }
    }
  }

  function draw() {
    const W = canvas.width, H = canvas.height;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#cfe3ea"; g.fillRect(0, 0, W, H);
    // v0.8 «rilievo 3D»: nuvole di carta nel cielo ai lati della torre, in parallasse verticale (0,35)
    g.setTransform(scale, 0, 0, scale, 0, 0);
    { const vw = W / scale, span = 900; g.globalAlpha = 0.85; for (let i = 0; i < 8; i++) { const cx = (i * 157 + 60) % Math.max(200, vw) - 30, cy = ((i * 241 - camY * 0.2) % span + span) % span - 120; drawCloud(g, cx, cy, 0.5); } g.globalAlpha = 1; } // v0.9 (N): seconda banda di nuvole (0,2)
    { const vw = W / scale, span = 900; for (let i = 0; i < 14; i++) { const cx = (i * 211) % Math.max(200, vw) - 40, cy = ((i * 173 - camY * 0.35) % span + span) % span - 120; drawCloud(g, cx, cy, 0.7 + (i % 3) * 0.15); } }
    g.setTransform(scale, 0, 0, scale, ox * scale, -camY * scale);
    // cielo ai lati e muro della torre (kraft con mattoni di carta)
    g.save(); g.translate(0, camY); drawPolyCached(g, `wall|${Math.round(viewH)}`, [[-10, -20], [VW + 10, -20], [VW + 10, viewH + 20], [-10, viewH + 20]], COL.kraft, { outline: null }); g.restore(); // v0.9: in cache
    const wallOff = (camY * 0.1) % 80; // v0.8: mattoni dello sfondo in leggera parallasse (0,9) rispetto alle piattaforme
    { const bp = brickPattern(); bp.setTransform(new DOMMatrix().translate(0, -wallOff).scale(0.5)); g.fillStyle = bp; g.fillRect(0, camY - 20, VW, viewH + 40); } // v0.9: tessera di mattoni (prima linee ridisegnate a ogni fotogramma)
    for (const [xa, xb] of [[0, 28], [VW, VW - 28]]) { const gr = g.createLinearGradient(xa, 0, xb, 0); gr.addColorStop(0, "rgba(43,35,32,.22)"); gr.addColorStop(1, "rgba(43,35,32,0)"); g.fillStyle = gr; g.fillRect(Math.min(xa, xb), camY - 20, 28, viewH + 40); } // v0.9 (N): ombra interna dei lati
    g.fillStyle = COL.ink; g.fillRect(-6, camY - 20, 6, viewH + 40); g.fillRect(VW, camY - 20, 6, viewH + 40);
    // quadri con le foto del cliente: SEGNAPOSTO (le foto aggiuntive non sono ancora nel prototipo)
    for (const fr of T.frames) {
      if (fr.y < camY - 100 || fr.y > camY + viewH + 100) continue;
      drawPolyCached(g, `frame|${fr.x}|${fr.y}`, tornRect(fr.x - 40, fr.y - 34, 80, 64, Math.round(fr.y), 2), COL.carta, { ink: true, elev: 3 }); // v0.9: cornice E3 con passepartout
      g.fillStyle = "#e9e1d2"; g.fillRect(fr.x - 34, fr.y - 28, 68, 52); g.strokeStyle = COL.ink; g.lineWidth = 1; g.strokeRect(fr.x - 34, fr.y - 28, 68, 52);
      g.fillStyle = COL.off; g.textAlign = "center"; g.font = `700 ${cssPx(13)}px "Atkinson Hyperlegible", sans-serif`; g.fillText("FOTO", fr.x, fr.y - 4); g.fillText("segnaposto", fr.x, fr.y + 14);
    }
    // terrazza in cima
    const ty = fy(FLOORS + 1);
    if (ty > camY - 200) { g.fillStyle = COL.ink; for (let x = 10; x < VW; x += 36) g.fillRect(x, ty - 46, 5, 46); g.fillRect(0, ty - 50, VW, 6);
      g.fillStyle = "rgba(255,253,247,.55)"; for (let x = 10; x < VW; x += 36) g.fillRect(x, ty - 46, 1, 46); g.fillRect(0, ty - 50, VW, 1); /* v0.9: luce 1 u sulla ringhiera */ drawStarShape(g, VW / 2, ty - 90, 22, COL.senape); }
    for (const p of T.plats) { const y = fy(p.k); if (y > camY - 40 && y < camY + viewH + 140) platShape(p, solid(p)); }
    for (const s of T.spikes) { g.fillStyle = "#fff"; for (let x = s.x; x < s.x + s.w; x += 16) drawPoly(g, [[x, s.y], [x + 8, s.y - 16], [x + 16, s.y]], "#f2b8a0", { lw: 2, shadow: false, ink: true }); }
    for (const s of T.sw) { // interruttore: tondo senape con il simbolo dello scambio; il colore del centro mostra la famiglia «piena»
      if (s.y < camY - 40 || s.y > camY + viewH + 40) continue;
      g.save(); softShadow(g); g.beginPath(); g.arc(s.x, s.y, 18, 0, 7); g.fillStyle = COL.ink; g.fill(); g.restore();
      g.beginPath(); g.arc(s.x + 0.75, s.y + 3, 21, 0, 7); g.fillStyle = ELEV[3].contact[0]; g.fill(); // v0.9: contatto netto E3
      g.beginPath(); g.arc(s.x, s.y, 18, 0, 7); g.lineWidth = 7; g.strokeStyle = COL.ink; g.stroke(); g.fillStyle = COL.senape; g.fill(); g.lineWidth = 3; g.strokeStyle = "#fff"; g.stroke();
      g.beginPath(); if (st === 0) g.rect(s.x - 8, s.y - 8, 16, 16); else g.arc(s.x, s.y, 8, 0, 7); g.fillStyle = st === 0 ? COL.terracotta : COL.salvia; g.fill(); g.lineWidth = 2; g.strokeStyle = COL.ink; g.stroke();
    }
    for (const c of T.candles) if (!c.got && c.y > camY - 40 && c.y < camY + viewH + 40) drawCandle(g, c.x, c.y, t);
    const ct = T.cart;
    if (!ct.got) { g.save(); g.translate(ct.x, ct.y + Math.sin(t * 3) * 3); g.rotate(-0.1); drawPoly(g, tornRect(-24, -30, 48, 58, 43, 1), "#fff", { ink: true }); g.fillStyle = COL.salvia; g.fillRect(-18, -24, 36, 34); g.fillStyle = COL.terracotta; g.fillRect(4, -22, 10, 12); g.restore(); }
    // vento: nastrini di carta nella direzione della raffica
    if (gust) { g.strokeStyle = "rgba(63,124,172,.7)"; g.lineWidth = 4; g.lineCap = "round"; for (let i = 0; i < 7; i++) { const yy = camY + 60 + i * viewH / 8, xx = ((t * 400 * gustDir + i * 130) % (VW + 200) + VW + 200) % (VW + 200) - 100; g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + 30 * gustDir, yy - 10, xx + 60 * gustDir, yy); g.stroke(); } g.lineCap = "butt"; }
    // v0.9 (N): ombra a terra ellittica quando il personaggio poggia su un piano
    if (pl.onGround) { g.fillStyle = "rgba(43,35,32,.28)"; g.beginPath(); g.ellipse(pl.x + PW / 2 + 4, pl.y + 2, 24, 6, 0, 0, 7); g.fill(); }
    // personaggio
    if (!(invuln > 0 && Math.floor(t * 4) % 2)) {
      g.save(); g.translate(pl.x + PW / 2, pl.y); g.scale(pl.face, 1);
      const pose = !pl.onGround ? "jump" : (pl.vx && Math.abs(pl.vx) > 10 ? (Math.floor(runT * 9) % 2 ? "walk1" : "walk2") : "idle");
      g.drawImage(frames[pose], -SPR_W / 2, -SPR_H, SPR_W, SPR_H); g.restore();
    }
    conf.draw(g);
    // legenda dello stato (in alto a sinistra sotto l'HUD, spazio schermo)
    const dpr = canvas.width / Math.max(1, canvas.clientWidth);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const lx = 24, ly = 78;
    g.fillStyle = COL.carta; g.strokeStyle = COL.ink; g.lineWidth = 2; g.beginPath(); g.roundRect(lx, ly, 150, 34, 6); g.fill(); g.stroke();
    g.fillStyle = st === 0 ? COL.terracotta : COL.salvia; g.beginPath(); if (st === 0) g.rect(lx + 10, ly + 9, 16, 16); else g.arc(lx + 18, ly + 17, 8, 0, 7); g.fill(); g.stroke();
    g.fillStyle = COL.ink; g.textAlign = "left"; g.font = '700 16px "Atkinson Hyperlegible", sans-serif'; g.fillText(st === 0 ? "Piene: righe" : "Piene: pois", lx + 34, ly + 23);
    if (banner) {
      g.font = '700 20px "Fraunces", serif'; const cw = canvas.clientWidth, bw = Math.min(cw - 32, g.measureText(banner.text).width + 32);
      g.globalAlpha = Math.min(1, banner.t * 2); drawPoly(g, tornRect(cw / 2 - bw / 2, canvas.clientHeight * 0.3 - 22, bw, 44, 23, 2), COL.carta);
      g.fillStyle = COL.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(banner.text, cw / 2, canvas.clientHeight * 0.3 + 1, cw - 48); g.textBaseline = "alphabetic"; g.globalAlpha = 1;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.6; g.fillStyle = pat; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  }

  return {
    resize, update, draw,
    restart() { done = false; defeats = 0; reset(true); },
    skipWin() { const got = T.candles.filter(c => c.got).length; done = true; api.win({ stars: 1, detail: `Prosegui comunque · candeline ${got}/${T.candles.length}`, skipped: true }); },
    destroy() { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); },
    debug: () => ({ x: pl.x, y: pl.y, floor: floorOf(pl.y), onGround: pl.onGround, st, lives, cp: cp.k, candles: T.candles.length, got: T.candles.filter(c => c.got).length, cart: T.cart.got, done, gust,
      plats: T.plats.map(p => ({ k: p.k, x: p.x, w: p.w, kind: p.kind, solid: solid(p) })), sw: T.sw.map(s => ({ x: s.x, y: s.y })), spikes: T.spikes, scale }),
    _place(x, k) { pl.x = x; pl.y = fy(k); pl.vy = 0; pl.onGround = true; camY = pl.y - viewH * 0.62; },
    _setState(s) { st = s; },
    _collectAll() { T.candles.forEach(c => { c.got = true; }); T.cart.got = true; },
  };
}
