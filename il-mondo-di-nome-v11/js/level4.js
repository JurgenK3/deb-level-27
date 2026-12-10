// L4 «Corsa sul Lungomare» — corsa automatica a una corsia (motore C, 1ª versione). GDD §2.2.
// Riusa lo stile «carta» e il personaggio di L1. Novità v0.4.
import { COL, rng, tornRect, drawPoly, drawPolyCached, texturePatternStrong, Confetti, drawStarShape, drawCloud, softShadow, shade, ELEV } from "./paper.js";

// v0.8: personaggio +33% (SPR_H 104 → 138, posa «slide» 0,18 → 0,24); hit-box: larghezza 30 → 36, altezze invariate (in piedi 84, scivolata 40)
export const SPR_H = 138, SLIDE_K = 0.24;
const VIEW_H = 440, GY = 340, PW = 36, PH = 84, SLIDE_H = 40, SPR_W = SPR_H * 0.4;
const RUN = 330;           // u/s a velocità 100% (moltiplicata dalla modalità)
// v0.8 (durata ≈ 1 min, decisione di Jurgen del 9/12): distanza fino al faro per modalità (era 40000 per tutte: ≈ 2 min / 3,1 min / 1,7 min)
export const LENGTHS = { passeggiata: 10000, avventura: 18000, sfida: 21500 }; // v0.8 (era 40000 per tutte): ≈ 47 s · 55 s · 54 s di corsa senza soste
const TOL = { alta: { coyote: 0.15, buffer: 0.2, hit: 0.65 }, media: { coyote: 0.1, buffer: 0.13, hit: 0.82 }, bassa: { coyote: 0.05, buffer: 0.07, hit: 1 } };

function buildLevel(mode) {
  const LENGTH = LENGTHS[mode.id] || LENGTHS.avventura;
  const r = rng(44), holes = [], obs = [], shells = [], plats = [];
  let cart = null;
  const S = (x, y) => shells.push({ x, y, got: false });
  const row = (x, n, y = GY - 30, step = 46) => { for (let i = 0; i < n; i++) S(x + i * step, y); };
  const arc = (x, w, top = 110) => { for (let i = 0; i < 5; i++) { const f = i / 4; S(x + f * w, GY - 30 - Math.sin(f * Math.PI) * top); } };
  let x = 0;
  // tutorial (≈ 6 s): solo conchiglie, poi il primo ostacolo basso con il cartello «Salta!», poi il primo alto con «Scivola!»
  row(500, 5); x = 1400;
  obs.push({ kind: "low", x: 1500, w: 44, h: 40 }); arc(1430, 190);
  obs.push({ kind: "high", x: 2500, w: 70, bottom: GY - 52, top: GY - 190 }); row(2440, 4, GY - 22, 40);
  x = 3200;
  const signs = [{ x: 1180, text: "Salta!", sub: "touch: tocca · tastiera: Spazio ↑" }, { x: 2180, text: "Scivola!", sub: "touch: dito in giù · tastiera: ↓" }];
  const T = {
    low() { obs.push({ kind: "low", x: x + 300, w: 44, h: 40 }); arc(x + 230, 190); row(x + 520, 3); return 800; },
    high() { obs.push({ kind: "high", x: x + 300, w: 70, bottom: GY - 52, top: GY - 190 }); row(x + 260, 4, GY - 22, 40); return 800; },
    hole() { holes.push({ x1: x + 300, x2: x + 300 + 130 + Math.round(r() * 30) }); arc(x + 260, 230, 120); return 800; },
    lowHigh() { obs.push({ kind: "low", x: x + 250, w: 44, h: 40 }); obs.push({ kind: "high", x: x + 650, w: 70, bottom: GY - 52, top: GY - 190 }); row(x + 400, 3); return 1000; },
    holeLow() { holes.push({ x1: x + 250, x2: x + 390 }); obs.push({ kind: "low", x: x + 700, w: 44, h: 40 }); arc(x + 210, 230, 120); arc(x + 630, 190); return 1000; },
    double() { obs.push({ kind: "low", x: x + 250, w: 44, h: 40 }); obs.push({ kind: "low", x: x + 560, w: 44, h: 40 }); arc(x + 180, 190); arc(x + 490, 190); return 900; },
    breather() { row(x + 150, 8); return 700; },
  };
  const easy = ["low", "breather", "high", "hole", "low", "high", "breather"];
  const hard = ["lowHigh", "hole", "double", "high", "holeLow", "low", "breather", "lowHigh", "hole", "high"];
  let i = 0, cardDone = false;
  while (x < LENGTH - 1500) {
    if (!cardDone && x > LENGTH * 0.5) { // tratto rialzato (pontile) con la cartolina del Mondo 2 (GDD §2.2)
      plats.push({ x: x + 250, w: 620, y: GY - 105 }); row(x + 300, 6, GY - 140, 50);
      cart = { x: x + 760, y: GY - 175, got: false }; cardDone = true; x += 1100; continue;
    }
    const list = x < LENGTH * 0.3 ? easy : hard;
    x += T[list[i++ % list.length]]();
  }
  // densità per modalità (GDD §3.2): Passeggiata 50% degli ostacoli, Sfida 120% (ostacoli bassi in più)
  let o = obs, h = holes;
  if (mode.id === "passeggiata") { o = obs.filter((_, k) => k < 2 || k % 2 === 0); h = holes.filter((_, k) => k % 2 === 0); }
  if (mode.id === "sfida") { const extra = []; obs.forEach((b, k) => { if (k > 2 && k % 5 === 0 && b.kind === "low") extra.push({ ...b, x: b.x + 260 }); }); o = [...obs, ...extra].sort((a, b) => a.x - b.x); }
  // checkpoint (girandole): Passeggiata ogni ~16 s, Avventura ogni ~33 s, Sfida solo a metà (GDD §3.2)
  const every = mode.id === "passeggiata" ? 3500 : mode.id === "avventura" ? 11000 : null;
  const safe = cx => !h.some(q => cx > q.x1 - 260 && cx < q.x2 + 60) && !o.some(b => cx > b.x - 260 && cx < b.x + b.w + 60) && !plats.some(p => cx > p.x - 100 && cx < p.x + p.w + 100);
  const cps = [];
  const place = target => { for (let d = 0; d < 1500; d += 20) for (const c of [target + d, target - d]) if (safe(c)) { cps.push({ x: c, on: false }); return; } };
  if (every) for (let t = every; t < LENGTH - 1500; t += every) place(t); else place(LENGTH / 2);
  return { holes: h, obs: o, shells, plats, cart, cps, signs, end: LENGTH };
}

export function createLevel4(api) {
  const { canvas, frames, mode } = api;
  const g = canvas.getContext("2d");
  const tol = TOL[mode.tolerance];
  const conf = new Confetti();
  const pat = texturePatternStrong(g); // v0.5 CD mod. 8
  let L, pl, t = 0, keys = { jump: false, slide: false }, prevJump = false, lastJumpPress = -9;
  let scale = 1, viewW = 800, offY = 0, lives, defeats = 0, checkpoint = 80, invuln = 0, done = false, runT = 0;
  const DECO = (() => { const d = rng(31); return Array.from({ length: 50 }, () => d()); })(); // posizioni fisse delle decorazioni (seme fisso)
  const bgR = rng(9), clouds = Array.from({ length: 30 }, (_, i) => ({ x: i * 520 + bgR() * 200, y: 30 + bgR() * 80, s: 0.6 + bgR() * 0.5 }));

  function reset(full) {
    if (full) { L = buildLevel(mode); checkpoint = 80; t = 0; }
    pl = { x: checkpoint, y: GY - PH, vy: 0, onGround: true, coyote: 0, slideT: 0 };
    lives = mode.lives; invuln = full ? 0 : 1.2;
  }
  reset(true);

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
    scale = Math.min(canvas.height / VIEW_H, canvas.width / 460);
    viewW = canvas.width / scale; offY = (canvas.height - VIEW_H * scale) / 2;
  }

  const onKey = (e, down) => {
    const k = e.key;
    if ([" ", "ArrowUp", "w", "W"].includes(k)) { if (down && !keys.jump) lastJumpPress = t; keys.jump = down; } // anche una pressione brevissima tra due fotogrammi conta
    else if (["ArrowDown", "s", "S"].includes(k)) { if (down && !keys.slide) startSlide(); keys.slide = down; }
    else return;
    e.preventDefault();
  };
  const kd = e => onKey(e, true), ku = e => onKey(e, false);
  window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
  api.bindTouch("touch-l4", (k, down) => { if (k === "slide" && down && !keys.slide) startSlide(); keys[k] = down; });
  // gesti sul campo (GDD): tocco = salto, scorrimento verso il basso = scivolata
  let sy = null, sx = null, swiped = false;
  const ts = e => { const p = e.touches ? e.touches[0] : e; sx = p.clientX; sy = p.clientY; swiped = false; };
  const tm = e => { if (sy === null) return; const p = e.touches ? e.touches[0] : e; if (!swiped && p.clientY - sy > 30 && Math.abs(p.clientY - sy) > Math.abs(p.clientX - sx)) { swiped = true; startSlide(); } if (e.cancelable) e.preventDefault(); };
  const te = () => { if (sy !== null && !swiped) { lastJumpPress = t; } sy = null; };
  canvas.addEventListener("touchstart", ts, { passive: true }); canvas.addEventListener("touchmove", tm, { passive: false }); canvas.addEventListener("touchend", te);

  function startSlide() { if (done || api.isPaused()) return; if (pl.onGround) pl.slideT = 0.75; else pl.vy = Math.max(pl.vy, 600); /* in aria: scende più in fretta */ }

  const cssPx = n => n * (canvas.width / Math.max(1, canvas.clientWidth)) / scale; // pixel CSS → unità del campo
  function hud() {
    const lv = mode.lives === Infinity ? "♥ ∞" : "♥ " + lives;
    const got = L.shells.filter(c => c.got).length;
    const pct = Math.min(100, Math.floor(pl.x / L.end * 100)), compact = canvas.clientWidth < 481; // v0.5 CD mod. 6: HUD compatto, mai troncato
    // v0.6 CD mod. 20 e 21: vite con icona SVG, avanzamento del faro come barra (etichetta accessibile «Faro N%»)
    api.hud(lv, { text: compact ? "" : `Conchiglie ${got}/${L.shells.length}${L.cart.got ? " · Cartolina ✓" : ""}`, bar: pct, label: "Faro" }, true);
  }
  const overHole = x1 => L.holes.some(h => x1 + 6 > h.x1 && x1 + PW - 6 < h.x2);

  function loseLife(reason) {
    if (reason === "hit" && invuln > 0) return;
    // caduta in una buca: si riappare poco prima della buca (in una corsa, tornare al checkpoint sarebbe troppo punitivo)
    if (reason === "fall") { const h = L.holes.filter(q => q.x1 < pl.x + PW).pop(); pl.x = Math.max(60, (h ? h.x1 : pl.x) - 200); pl.y = GY - PH; pl.vy = 0; pl.slideT = 0; }
    if (mode.lives === Infinity) { invuln = 1.4; return; } // Passeggiata: nessuna vita persa
    lives--; invuln = 1.5;
    if (lives <= 0) return defeat();
  }
  function defeat() {
    defeats++;
    if (mode.id === "sfida" && !L.cps.some(c => c.on)) checkpoint = 80;
    api.defeat(defeats, () => { reset(false); api.resume(); });
  }

  function update(dtReal) {
    if (done) return;
    const dt = Math.min(dtReal, 1 / 30);
    const gs = dt * mode.speed;
    t += dt; runT += gs; invuln -= dt;
    pl.x += RUN * gs;
    // salto con tolleranza
    if (keys.jump && !prevJump) lastJumpPress = t;
    prevJump = keys.jump;
    pl.coyote = pl.onGround ? tol.coyote : pl.coyote - dt;
    if (t - lastJumpPress <= tol.buffer && pl.coyote > 0) { pl.vy = -760; pl.onGround = false; pl.coyote = 0; lastJumpPress = -9; pl.slideT = 0; }
    if (pl.slideT > 0 && !(keys.slide && pl.slideT < 0.2)) pl.slideT -= dt; // tenere premuto ↓ prolunga la scivolata
    const prevBottom = pl.y + PH;
    pl.vy = Math.min(pl.vy + 2300 * gs, 1100); // gravità alla velocità di gioco: il salto copre sempre la stessa distanza
    pl.y += pl.vy * gs;
    pl.onGround = false;
    if (pl.vy >= 0) {
      const bottom = pl.y + PH;
      if (prevBottom <= GY + 1 && bottom >= GY && !overHole(pl.x)) { pl.y = GY - PH; pl.vy = 0; pl.onGround = true; }
      for (const p of L.plats) if (prevBottom <= p.y + 1 && bottom >= p.y && pl.x + PW - 4 > p.x && pl.x + 4 < p.x + p.w) { pl.y = p.y - PH; pl.vy = 0; pl.onGround = true; }
    }
    if (pl.y > VIEW_H + 40) loseLife("fall");
    // ostacoli: bassi (si saltano), alti (si scivola sotto)
    const h = pl.slideT > 0 && pl.onGround ? SLIDE_H : PH, top = pl.y + PH - h, m = (1 - tol.hit) * 0.5;
    for (const b of L.obs) {
      if (b.x > pl.x + 60 || b.x + b.w < pl.x - 10 || b.hit) continue;
      const bx1 = b.x + b.w * m, bx2 = b.x + b.w * (1 - m);
      const by1 = b.kind === "low" ? GY - b.h * (1 - m) : b.top, by2 = b.kind === "low" ? GY : b.bottom - 6 * m;
      if (pl.x + PW > bx1 && pl.x < bx2 && pl.y + PH > by1 && top < by2) { if (invuln <= 0) { b.hit = true; conf.burst(b.x + b.w / 2, (by1 + by2) / 2, 14, ["#fff", COL.senape, "#e9d3a8"]); } loseLife("hit"); }
    }
    // raccolta
    const cx = pl.x + PW / 2, cy = pl.y + PH - h / 2;
    for (const c of L.shells) if (!c.got && Math.abs(c.x - cx) < 34 && Math.abs(c.y - cy) < 26 + h / 2) { c.got = true; conf.burst(c.x, c.y, 8, ["#fff", "#f2b8a0", COL.senape]); }
    if (L.cart && !L.cart.got && Math.abs(L.cart.x - cx) < 46 && Math.abs(L.cart.y - cy) < 80) { L.cart.got = true; conf.burst(L.cart.x, L.cart.y, 30); }
    for (const cp of L.cps) if (!cp.on && cx > cp.x) { cp.on = true; checkpoint = cp.x; conf.burst(cp.x, GY - 80, 12); }
    conf.update(dt);
    if (pl.x >= L.end) {
      done = true;
      const got = L.shells.filter(c => c.got).length, pct = got / L.shells.length;
      const stars = pct >= 0.8 ? (L.cart.got ? 3 : 2) : 1;
      api.win({ stars, detail: `Conchiglie ${got}/${L.shells.length}${L.cart.got ? " · cartolina trovata" : ""}`, cartolina: L.cart.got });
    }
    hud();
  }

  function drawShell(x, y) {
    g.save(); g.translate(x, y + Math.sin(t * 4 + x) * 2);
    g.beginPath(); g.moveTo(0, 12); g.arc(0, 0, 13, Math.PI * 0.85, Math.PI * 2.15); g.closePath();
    g.fillStyle = ELEV[3].contact[0]; g.save(); g.translate(0.75, 3); g.beginPath(); g.moveTo(0, 12); g.arc(0, 0, 13, Math.PI * 0.85, Math.PI * 2.15); g.closePath(); g.fill(); g.restore(); // v0.9: contatto netto E3 (prima il fill traslato non spostava il path già tracciato)
    g.fillStyle = "#c98a76"; g.save(); g.translate(0, 2); g.beginPath(); g.moveTo(0, 12); g.arc(0, 0, 13, Math.PI * 0.85, Math.PI * 2.15); g.closePath(); g.fill(); g.restore(); // spessore 2 u
    g.beginPath(); g.moveTo(0, 12); g.arc(0, 0, 13, Math.PI * 0.85, Math.PI * 2.15); g.closePath();
    g.lineWidth = 5; g.strokeStyle = "#fff"; g.stroke(); g.fillStyle = "#f2b8a0"; g.fill(); g.lineWidth = 2; g.strokeStyle = COL.ink; g.stroke(); // v0.5 CD mod. 4
    g.strokeStyle = COL.ink; g.lineWidth = 1.5; g.globalAlpha = .6;
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(0, 11); g.lineTo(i * 5, -10 + Math.abs(i) * 2); g.stroke(); }
    g.restore();
  }
  function drawLow(b) { // castello di sabbia di carta
    drawPolyCached(g, `low|${b.x}|${b.w}|${b.h}`, tornRect(b.x, GY - b.h, b.w, b.h, b.x, 3), "#e3c48d", { ink: true, elev: 3 });
    drawPolyCached(g, `lowt|${b.x}|${b.h}`, [[b.x + 6, GY - b.h], [b.x + 6, GY - b.h - 12], [b.x + 16, GY - b.h - 12], [b.x + 16, GY - b.h], [b.x + 28, GY - b.h], [b.x + 28, GY - b.h - 12], [b.x + 38, GY - b.h - 12], [b.x + 38, GY - b.h]], "#e3c48d", { lw: 2, ink: true, elev: 3 });
    g.fillStyle = COL.ink; g.fillRect(b.x + 20, GY - b.h - 26, 3, 14); drawStarShape(g, b.x + 21, GY - b.h - 34, 9, COL.senape); // v0.5 CD mod. 13: stellina di carta al posto della bandierina
  }
  function drawHigh(b) { // striscione di carta tra due pali: si passa solo scivolando
    // v0.5 CD mod. 4: pali ink, striscione terracotta con filo d'inchiostro, ▼ come triangolo pieno
    g.fillStyle = COL.ink; g.fillRect(b.x - 4, b.top - 10, 6, GY - b.top + 10); g.fillRect(b.x + b.w - 2, b.top - 10, 6, GY - b.top + 10);
    drawPolyCached(g, `high|${b.x}|${b.w}|${b.top}|${b.bottom}`, tornRect(b.x, b.top, b.w, b.bottom - b.top, b.x + 5, 4), COL.terracotta, { ink: true, elev: 3 });
    g.fillStyle = COL.carta; for (let i = 0; i < 3; i++) g.fillRect(b.x + 8, b.top + 14 + i * 36, b.w - 16, 8);
    const mx = b.x + b.w / 2, my = b.bottom + 20;
    g.beginPath(); g.moveTo(mx - 9, my - 7); g.lineTo(mx + 9, my - 7); g.lineTo(mx, my + 7); g.closePath(); g.fillStyle = COL.ink; g.fill(); g.lineWidth = 2; g.strokeStyle = "#fff"; g.stroke();
  }

  const WAVES = new Map();
  function waveStrip(k, yy) {
    const key = `${k}|${Math.round(viewW)}|${Math.round(scale * 1000)}`; let st = WAVES.get(key);
    if (st) return st;
    const x0 = -240, x1 = viewW + 400, y0 = yy - 30, y1 = GY + 40, c = document.createElement("canvas");
    c.width = Math.ceil((x1 - x0) * scale); c.height = Math.ceil((y1 - y0) * scale);
    const cg = c.getContext("2d"); cg.setTransform(scale, 0, 0, scale, -x0 * scale, -y0 * scale);
    const wave = dy => { cg.beginPath(); cg.moveTo(x0 + 20, yy + 10 + dy); for (let x = x0; x < x1 - 40; x += 80) cg.quadraticCurveTo(x + 40, yy - 8 + dy, x + 80, yy + 10 + dy); cg.lineTo(x1 - 20, GY + 20 + dy); cg.lineTo(x0 + 20, GY + 20 + dy); cg.closePath(); };
    wave(3); cg.fillStyle = "rgba(43,35,32,.30)"; cg.fill();
    wave(0); cg.fillStyle = ["#7fb0cf", "#5f9bc2", COL.mare][k]; cg.save(); softShadow(cg, true, 0.8); cg.fill(); cg.restore(); cg.strokeStyle = "#fff"; cg.lineWidth = 4; cg.stroke();
    cg.beginPath(); cg.moveTo(x0, yy + 15); for (let x = x0; x < x1 - 40; x += 80) cg.quadraticCurveTo(x + 40, yy - 3, x + 80, yy + 15); cg.strokeStyle = "rgba(255,253,247,.45)"; cg.lineWidth = 2; cg.stroke();
    st = { c, x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; if (WAVES.size > 8) WAVES.clear(); WAVES.set(key, st); return st;
  }
  function draw() {
    const W = canvas.width, H = canvas.height, cam = Math.max(0, pl.x - viewW * 0.25);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = COL.kraft; g.fillRect(0, 0, W, H);
    g.setTransform(scale, 0, 0, scale, 0, offY);
    // v0.5 CD mod. 15: cielo a due fasce piatte di carta (prima gradiente) con bordo strappato
    drawPolyCached(g, `sky|${Math.round(viewW)}|${Math.round(offY)}`, tornRect(-20, -offY / scale + (GY + offY / scale) * 0.45, viewW + 40, VIEW_H + offY / scale * 2, 61, 4), "#F6D7A7", { outline: null, shadow: true, elev: 1 }); // v0.9: in cache
    // sole e nuvole
    g.save(); softShadow(g); g.fillStyle = "#fff"; g.beginPath(); g.arc(viewW * 0.8, 70, 34, 0, 7); g.fill(); g.restore(); g.fillStyle = COL.senape; g.beginPath(); g.arc(viewW * 0.8, 70, 30, 0, 7); g.fill();
    for (const c of clouds) {
      const x = ((c.x - cam * 0.15) % (clouds.length * 520) + clouds.length * 520) % (clouds.length * 520) - 200; if (x > viewW + 200) continue;
      drawCloud(g, x, c.y, c.s * 0.85); // v0.8: nuvola di carta in rilievo
    }
    // mare a strisce di carta (parallasse) — v0.9 prestazioni: ogni striscia (periodica, 80 u) è disegnata una volta su un canvas
    // fuori schermo e poi solo spostata; aspetto identico: contatto (0,3), portata morbida, spuma 4 u e seconda spuma (0,5)
    for (let k = 0; k < 3; k++) {
      const yy = GY - 120 + k * 34, off = -(cam * (0.25 + k * 0.12)) % 160, st = waveStrip(k, yy);
      g.drawImage(st.c, off + st.x, st.y, st.w, st.h);
    }
    // v0.5 CD mod. 9: scena del lungomare (barche di carta, cabine, gabbiani), sopra la linea GY − 100: non toccano gli oggetti di gioco
    const rep = (step, par, fn) => { const c0 = cam * par; for (let k = Math.floor((c0 - 80) / step); k * step - c0 < viewW + 80; k++) fn(k * step - c0 + DECO[(k % 50 + 50) % 50] * step * 0.3, k); };
    rep(700, 0.10, (x, k) => { const y = 60 + DECO[(k * 3 % 50 + 50) % 50] * 70; g.strokeStyle = COL.ink; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 10, x + 20, y); g.quadraticCurveTo(x + 30, y - 10, x + 40, y); g.stroke(); g.lineCap = "butt"; });
    // v0.9 (N): seconda fila di cabine più lontana (piano 0,30, scala 0,7, tetto × 1,10, E1), dietro la fila a 0,45
    rep(300, 0.30, (x, k) => { const by = GY - 124, roof = [COL.terracotta, COL.mare, COL.salvia][(k % 3 + 3) % 3];
      g.save(); g.translate(x, by); g.scale(0.7, 0.7);
      drawPolyCached(g, "cab2", [[0, 0], [0, -34], [28, -34], [28, 0]], COL.kraft, { elev: 1, lw: 2 }); drawPolyCached(g, "cab2r", [[-3, -34], [14, -42], [31, -34]], shade(roof, 1.10), { lw: 2, elev: 1 });
      g.fillStyle = COL.ink; g.fillRect(11, -14, 6, 14); g.restore(); });
    rep(360, 0.45, (x, k) => { const by = GY - 118, roof = [COL.salvia, COL.terracotta, COL.mare][(k % 3 + 3) % 3];
      g.save(); g.translate(x, by); drawPolyCached(g, "cab1", [[0, 0], [0, -34], [28, -34], [28, 0]], COL.kraft); drawPolyCached(g, "cab1r", [[-3, -34], [14, -42], [31, -34]], roof, { lw: 2, shadow: false }); g.restore();
      g.fillStyle = COL.ink; g.fillRect(x + 11, by - 14, 6, 14); });
    rep(520, 0.20, x => { const by = GY - 128;
      g.save(); g.translate(x, by); drawPolyCached(g, "boat", [[0, -14], [30, -14], [24, 0], [6, 0]], COL.carta); drawPolyCached(g, "sail", [[14, -16], [14, -36], [28, -16]], COL.terracotta, { lw: 3, shadow: false }); g.restore();
      g.strokeStyle = COL.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 14, by - 14); g.lineTo(x + 14, by - 36); g.stroke(); });
    g.save(); g.translate(-cam, 0);
    // v0.5 CD mod. 12: la buca è un vuoto scuro (prima si vedeva il fondo azzurrino, letto come «cielo»)
    g.fillStyle = "#203E56"; g.fillRect(cam - 60, GY, viewW + 120, VIEW_H - GY);
    { const gr = g.createLinearGradient(0, GY, 0, GY + 14); gr.addColorStop(0, "rgba(43,35,32,.35)"); gr.addColorStop(1, "rgba(43,35,32,0)"); g.fillStyle = gr; g.fillRect(cam - 60, GY, viewW + 120, 14); } // v0.9: profondità della buca
    // lungomare: assi di legno, interrotte dalle buche
    const segs = []; let sx0 = cam - 60;
    for (const hh of L.holes) { if (hh.x2 < cam - 60 || hh.x1 > cam + viewW + 60) continue; if (hh.x1 > sx0) segs.push([sx0, hh.x1]); sx0 = hh.x2; }
    segs.push([sx0, cam + viewW + 60]);
    for (const [a, b] of segs) {
      if (b <= a) continue;
      drawPoly(g, tornRect(a, GY, b - a, VIEW_H - GY, Math.round(a) + 1, 3), "#c9935f");
      g.strokeStyle = "rgba(43,35,32,.35)"; g.lineWidth = 2;
      g.save(); g.beginPath(); g.rect(a, GY + 2, b - a, VIEW_H - GY); g.clip(); g.fillStyle = "#BF8750"; // v0.5 CD mod. 18: assi alternate ogni 60 u
      for (let x = Math.floor(a / 120) * 120 + 60; x < b; x += 120) g.fillRect(x, GY + 2, 60, VIEW_H - GY); g.restore();
      for (let x = Math.ceil(a / 60) * 60; x < b; x += 60) { g.beginPath(); g.moveTo(x, GY + 4); g.lineTo(x, GY + 30); g.stroke(); }
      // v0.9 (R9): fessure tra le assi con luce sul bordo, venature, chiodi di carta e luce radente sul bordo alto
      g.save(); g.beginPath(); g.rect(a, GY + 2, b - a, VIEW_H - GY); g.clip();
      for (let x = Math.ceil(a / 60) * 60; x < b; x += 60) {
        g.fillStyle = "rgba(43,35,32,.42)"; g.fillRect(x - 2, GY + 2, 4, VIEW_H - GY);
        g.fillStyle = "rgba(255,253,247,.30)"; g.fillRect(x + 2, GY + 2, 1.5, VIEW_H - GY);
        const gr = rng(x | 0); g.strokeStyle = "rgba(43,35,32,.20)"; g.lineWidth = 1; g.beginPath();
        for (let q = 0; q < 3; q++) { const gy = GY + 14 + q * 17 + gr() * 6; g.moveTo(x + 6, gy); g.bezierCurveTo(x + 20, gy - 2 + gr() * 4, x + 36, gy + 2 - gr() * 4, x + 54, gy + gr() * 3); }
        g.stroke(); g.fillStyle = "rgba(43,35,32,.5)"; g.beginPath(); g.moveTo(x + 11.2, GY + 12); g.arc(x + 9, GY + 12, 2.2, 0, 7); g.moveTo(x + 53.2, GY + 12); g.arc(x + 51, GY + 12, 2.2, 0, 7); g.fill();
      }
      g.fillStyle = "rgba(255,253,247,.38)"; g.fillRect(a, GY + 2, b - a, 5);
      g.restore(); g.strokeStyle = "rgba(43,35,32,.35)"; g.lineWidth = 2;
      g.strokeStyle = "rgba(255,253,247,.7)"; g.setLineDash([6, 8]); g.beginPath(); g.moveTo(a + 6, GY + 36); g.lineTo(b - 6, GY + 36); g.stroke(); g.setLineDash([]);
    }
    // cartelli del tutorial
    for (const s of L.signs) {
      if (s.x < cam - 300 || s.x > cam + viewW + 100) continue;
      // v0.5 CD mod. 5: cartelli dimensionati in pixel CSS (titolo 24 px, sottotesto 16 px), palo ink che segue il cartello
      // v0.11 QA-PROTO-039: il cartello sale quanto basta perché il sottotesto («touch: tocca» / «tastiera: Spazio ↑») stia sopra la testa
      // del personaggio (+33% dalla v0.8). Alzata in px CSS = altezza del personaggio in px CSS + 8 px di margine − 80 px CSS (distanza
      // fra terra e sottotesto nella v0.10). Mai negativa: dove il cartello era già sopra la testa non cambia nulla.
      const dpr = canvas.width / Math.max(1, canvas.clientWidth);
      const lift = Math.max(0, (SPR_H + 8) * scale / dpr - 80);
      const top = GY - cssPx(150 + lift);
      g.fillStyle = "#fff"; g.fillRect(s.x - 5, top + cssPx(92) - 4, 10, GY - top - cssPx(92) + 4); // v0.9 (N): bordo bianco 2 u del palo
      g.fillStyle = COL.ink; g.fillRect(s.x - 3, top + cssPx(92) - 4, 6, GY - top - cssPx(92) + 4);
      drawPoly(g, tornRect(s.x - cssPx(120), top, cssPx(240), cssPx(92), Math.round(s.x), 2), COL.carta);
      g.fillStyle = COL.ink; g.textAlign = "center"; g.font = `700 ${cssPx(24)}px "Atkinson Hyperlegible", sans-serif`; g.fillText(s.text, s.x, top + cssPx(36));
      g.font = `700 ${cssPx(16)}px "Atkinson Hyperlegible", sans-serif`; g.fillText(api.isTouch() ? s.sub.split(" · ")[0] : s.sub.split(" · ")[1], s.x, top + cssPx(70));
    }
    // pontile rialzato
    for (const p of L.plats) {
      if (p.x + p.w < cam - 50 || p.x > cam + viewW + 50) continue;
      for (let x = p.x + 20; x < p.x + p.w; x += 120) { g.fillStyle = COL.ink; g.fillRect(x, p.y + 16, 6, GY - p.y - 16); g.fillStyle = "rgba(255,253,247,.30)"; g.fillRect(x, p.y + 16, 1.5, GY - p.y - 16); } // v0.9: luce sui pali
      drawPoly(g, tornRect(p.x, p.y, p.w, 20, p.x, 3), "#d79a54", { elev: 2 });
    }
    for (const cp of L.cps) {
      if (cp.x < cam - 40 || cp.x > cam + viewW + 40) continue;
      g.fillStyle = COL.ink; g.fillRect(cp.x - 3, GY - 90, 6, 90);
      g.save(); g.translate(cp.x, GY - 92); g.rotate(cp.on ? t * 5 : 0);
      [COL.terracotta, COL.senape, COL.mare, COL.salvia].forEach(c => { g.rotate(Math.PI / 2); drawPoly(g, [[0, 0], [24, -6], [20, 14]], c, { lw: 2, shadow: false }); });
      g.restore();
    }
    for (const b of L.obs) if (!b.hit && b.x > cam - 100 && b.x < cam + viewW + 60) (b.kind === "low" ? drawLow : drawHigh)(b);
    for (const c of L.shells) if (!c.got && c.x > cam - 30 && c.x < cam + viewW + 30) drawShell(c.x, c.y);
    if (L.cart && !L.cart.got && L.cart.x > cam - 60 && L.cart.x < cam + viewW + 60) {
      const c = L.cart; g.save(); g.translate(c.x, c.y + Math.sin(t * 3) * 3); g.rotate(0.1);
      // v0.6 CD mod. 17: cartolina 64×76 u con francobollo (terracotta 14×16, bordo dentato bianco) e nastro adesivo inclinato di 6°; hit-box invariato
      drawPoly(g, tornRect(-32, -38, 64, 76, 41, 1), "#fff", { ink: true });
      g.fillStyle = "#7fb0cf"; g.fillRect(-25, -31, 50, 46); g.fillStyle = COL.senape; g.beginPath(); g.arc(-8, -16, 7, 0, 7); g.fill();
      g.fillStyle = COL.mare; g.fillRect(-25, 3, 50, 12);
      g.fillStyle = COL.carta; g.fillRect(-25, 15, 50, 2); g.fillStyle = COL.ink; g.fillRect(-24, 22, 22, 3); g.fillRect(-24, 29, 34, 3); // righe d'indirizzo
      { const sx = 8, sy = -34, sw = 18, sh = 20; g.fillStyle = "#fff"; g.fillRect(sx, sy, sw, sh);
        g.beginPath(); for (let i = 0; i <= 4; i++) { g.moveTo(sx + i * sw / 4 + 2, sy); g.arc(sx + i * sw / 4, sy, 2, 0, 7); g.moveTo(sx + i * sw / 4 + 2, sy + sh); g.arc(sx + i * sw / 4, sy + sh, 2, 0, 7); }
        for (let i = 0; i <= 5; i++) { g.moveTo(sx + 2, sy + i * sh / 5); g.arc(sx, sy + i * sh / 5, 2, 0, 7); g.moveTo(sx + sw + 2, sy + i * sh / 5); g.arc(sx + sw, sy + i * sh / 5, 2, 0, 7); }
        g.fill(); g.fillStyle = COL.terracotta; g.fillRect(sx + 2, sy + 2, 14, 16); g.fillStyle = COL.carta; g.fillRect(sx + 5, sy + 6, 8, 3); }
      g.save(); g.translate(0, -39); g.rotate(6 * Math.PI / 180); g.fillStyle = "rgba(224,165,38,.7)"; g.fillRect(-12, -6, 24, 12); g.restore();
      g.restore();
    }
    // faro (traguardo)
    const fx = L.end + 80;
    if (fx < cam + viewW + 200) {
      drawPolyCached(g, `faro|${fx}`, [[fx - 40, GY], [fx - 26, GY - 230], [fx + 26, GY - 230], [fx + 40, GY]], "#fff", { ink: true });
      for (let i = 0; i < 3; i++) drawPoly(g, [[fx - 38 + i * 4.5, GY - 40 - i * 70], [fx - 34 + i * 4.5, GY - 72 - i * 70], [fx + 34 - i * 4.5, GY - 72 - i * 70], [fx + 38 - i * 4.5, GY - 40 - i * 70]], COL.terracotta, { lw: 2, shadow: false });
      drawPoly(g, tornRect(fx - 22, GY - 270, 44, 40, 77, 2), COL.carta); g.fillStyle = COL.senape; g.fillRect(fx - 8, GY - 259, 16, 18); // v0.5 CD mod. 16: lanterna carta, finestra senape
      drawPoly(g, [[fx - 30, GY - 270], [fx, GY - 300], [fx + 30, GY - 270]], COL.terracotta);
      g.fillStyle = "rgba(255,240,180,.55)"; g.beginPath(); g.moveTo(fx, GY - 250); g.lineTo(fx - 220, GY - 300 + Math.sin(t) * 20); g.lineTo(fx - 220, GY - 220 + Math.sin(t) * 20); g.fill();
    }
    // v0.9 (N): ombra a terra ellittica (scivolata: 34×5 u; in salto più piccola). Solo sulle assi, non sopra le buche
    if (!overHole(pl.x) || pl.y + PH < GY - 2) { const sl = pl.slideT > 0 && pl.onGround, air = pl.onGround ? 0 : Math.min(8, Math.max(0, (GY - PH - pl.y) / 12)), gy = pl.onGround ? pl.y + PH : GY;
      g.fillStyle = "rgba(43,35,32,.28)"; g.beginPath(); g.ellipse(pl.x + PW / 2 + 4, gy + 2, sl ? 34 : 24 - air, sl ? 5 : 6, 0, 0, 7); g.fill(); }
    // personaggio (stessi fotogrammi di L1; la scivolata è la figura inclinata all'indietro)
    if (!(invuln > 0 && Math.floor(t * 4) % 2)) { // v0.5 CD mod. 19: lampeggio a 2 Hz (era 3 Hz, al limite)
      g.save(); g.translate(pl.x + PW / 2, pl.y + PH);
      if (pl.slideT > 0 && pl.onGround) g.drawImage(frames.slide, PW / 2 + 12 - 420 * SLIDE_K, -300 * SLIDE_K, 420 * SLIDE_K, 300 * SLIDE_K); // v0.5 CD mod. 3: posa «slide», testa a −10°
      else { const pose = !pl.onGround ? "jump" : (Math.floor(runT * 9) % 2 ? "walk1" : "walk2"); g.drawImage(frames[pose], -SPR_W / 2, -SPR_H, SPR_W, SPR_H); }
      g.restore();
    }
    conf.draw(g);
    g.restore();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.9; g.fillStyle = pat; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  }

  return {
    resize, update, draw,
    restart() { done = false; defeats = 0; reset(true); },
    skipWin() { const got = L.shells.filter(c => c.got).length; done = true; api.win({ stars: 1, detail: `Prosegui comunque · conchiglie ${got}/${L.shells.length}`, skipped: true }); },
    destroy() { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); canvas.removeEventListener("touchstart", ts); canvas.removeEventListener("touchmove", tm); canvas.removeEventListener("touchend", te); },
    _clear() { L.holes = []; L.obs = []; }, // solo test (simulazione della durata): percorso libero
    debug: () => ({ done, x: pl.x, y: pl.y, h: pl.slideT > 0 && pl.onGround ? SLIDE_H : PH, sliding: pl.slideT > 0 && pl.onGround, onGround: pl.onGround, lives, t, end: L.end, shells: L.shells.length, got: L.shells.filter(c => c.got).length,
      obs: L.obs.map(b => ({ kind: b.kind, x: b.x, w: b.w })), holes: L.holes, cps: L.cps.map(c => c.x), cart: L.cart && { x: L.cart.x, got: L.cart.got }, plats: L.plats }),
    _teleport(x) { pl.x = x; pl.y = GY - PH; pl.vy = 0; pl.slideT = 0; },
    _collectAll() { L.shells.forEach(c => { c.got = true; }); if (L.cart) L.cart.got = true; },
  };
}
