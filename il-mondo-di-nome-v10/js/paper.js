// Texture di carta generata nel browser (nessun file esterno) + utilità di disegno «carta ritagliata».
export const COL = { kraft: "#F3E9D7", ink: "#2B2320", terracotta: "#C8553D", salvia: "#6B9A7A", senape: "#E0A526", mare: "#3F7CAC", carta: "#FFFDF7", off: "#6B5E55" };

export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

let texCanvas = null;
export function paperTexture() {
  if (texCanvas) return texCanvas;
  const n = 256, c = document.createElement("canvas"); c.width = c.height = n;
  const g = c.getContext("2d"), r = rng(7);
  const img = g.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const v = 238 + Math.floor(r() * 17); img.data.set([v, v, v - 2, 255], i * 4); }
  g.putImageData(img, 0, 0);
  g.globalAlpha = 0.08; g.strokeStyle = "#7a6a5a"; g.lineWidth = 1;
  for (let i = 0; i < 70; i++) { // fibre
    const x = r() * n, y = r() * n, a = r() * Math.PI, l = 6 + r() * 18;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l / 2 + r() * 4, y + Math.sin(a) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  texCanvas = c; return c;
}
export function applyPageTexture() {
  document.documentElement.style.setProperty("--paper-tex", `url(${paperTexture().toDataURL()})`);
}

/** Poligono «strappato a mano» deterministico per un rettangolo */
export function tornRect(x, y, w, h, seed, j = 3) {
  j = Math.max(j, 4); // v0.9 (rilievo-3d §2.5 R4): strappo più evidente, minimo ±4 u ogni 10 u (solo aspetto: le collisioni non usano questi punti)
  const r = rng(seed), pts = [];
  const step = 10;
  for (let i = 0; i <= w; i += step) pts.push([x + i, y + (r() - 0.5) * j]);
  for (let i = 0; i <= h; i += step) pts.push([x + w + (r() - 0.5) * j, y + i]);
  for (let i = w; i >= 0; i -= step) pts.push([x + i, y + h + (r() - 0.5) * j]);
  for (let i = h; i >= 0; i -= step) pts.push([x + (r() - 0.5) * j, y + i]);
  return pts;
}
// v0.8 «rilievo 3D» (design-system §4) → v0.9 «rilievo a strati» (04-creative/rilievo-3d-v0.8.md §2):
// tre livelli di altezza (E1 lontano, E2 scena, E3 oggetti), ombra di CONTATTO netta + ombra PORTATA morbida, spessore del cartoncino
// in due passi, fibre sul singolo ritaglio, luce radente sul bordo alto-sinistro. Sui fondi scuri (L5, L10, L12 notte) niente ombra
// scura: spessore più chiaro e luce radente (setDarkScene). Tutto generato qui, nessuna risorsa esterna.
export const RELIEF = { shadow: "rgba(43,35,32,.26)", blur: 6, dx: 3, dy: 8, edge: 0.68, light: "rgba(255,253,247,.22)", dark: "rgba(43,35,32,.18)" };
export const ELEV = {
  1: { contact: null, cast: ["rgba(43,35,32,.16)", 3, 1, 3], edge: 2, k: 0.82, fibre: 0.16 },                          // colline lontane, nuvole, cielo
  2: { contact: ["rgba(43,35,32,.34)", 1, 4], cast: ["rgba(43,35,32,.20)", 5, 2, 7], edge: 4, k: 0.68, fibre: 0.26 },   // terreno, piattaforme, case, cartelli
  3: { contact: ["rgba(43,35,32,.42)", 0.75, 3], cast: ["rgba(43,35,32,.26)", 6, 3, 9], edge: 5, k: 0.64, fibre: 0.26 }, // oggetti, nemici, ostacoli, primo piano
};
export const RIM = { light: "rgba(255,253,247,.45)", dark: "rgba(255,253,247,.30)" };
let DARK = false, LITE = false;
/** fondo scuro (L5, L10, L12 notte): niente contatto scuro, spessore × 0,82, luce radente */
export function setDarkScene(on) { DARK = !!on; }
/** modo leggero (§6 punto 4): solo aspetto, nessun cambio di gioco */
export function setLiteRelief(on) { LITE = !!on; }
export function reliefState() { return { dark: DARK, lite: LITE }; }
const k2d = g => { const m = g.getTransform(); return Math.hypot(m.a, m.b) || 1; };
export function shade(hex, f) {
  if (typeof hex !== "string" || !/^#[0-9a-f]{6}$/i.test(hex)) return null;
  const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}
/** Ombra portata morbida (in unità del disegno: si adatta alla scala corrente) */
export function softShadow(g, on = true, k = 1) {
  if (!on || (DARK && on !== "force")) { g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0; return; }
  const s = k2d(g) * k; g.shadowColor = RELIEF.shadow; g.shadowBlur = LITE ? 0 : RELIEF.blur * s; g.shadowOffsetX = RELIEF.dx * s; g.shadowOffsetY = RELIEF.dy * s;
}
/** ombra di contatto netta (nessuna sfocatura): fill di una sagoma già tracciata, spostata di (dx, dy) */
export function contactShadow(g, drawPath, elev = 3, k = 1) {
  if (DARK) return; const E = ELEV[elev] || ELEV[3]; if (!E.contact) return;
  g.save(); g.translate(E.contact[1] * k, E.contact[2] * k); drawPath(); g.fillStyle = E.contact[0]; g.fill(); g.restore();
}
// v0.9 (R3): tessera di fibre di carta trasparente 128×128, generata a runtime (seme 23)
let fibreCanvas = null;
export function fibreTile() {
  if (fibreCanvas) return fibreCanvas;
  const n = 128, c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"), r = rng(23);
  g.lineCap = "round"; g.lineWidth = 1;
  for (let i = 0; i < 46; i++) { const x = r() * n, y = r() * n, a = r() * Math.PI, l = 5 + r() * 14; g.strokeStyle = "rgba(255,253,247,.5)"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l / 2 + r() * 3, y + Math.sin(a) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  for (let i = 0; i < 30; i++) { const x = r() * n, y = r() * n, a = r() * Math.PI, l = 4 + r() * 10; g.strokeStyle = "rgba(122,106,90,.30)"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,253,247,.35)" : "rgba(43,35,32,.10)"; g.fillRect(Math.floor(r() * n), Math.floor(r() * n), 1, 1); }
  fibreCanvas = c; return c;
}
const fibrePats = new WeakMap();
export function fibrePattern(g) { let p = fibrePats.get(g); if (!p) { p = g.createPattern(fibreTile(), "repeat"); fibrePats.set(g, p); } return p; }
/** Ritaglio di carta. elev = 1/2/3 (E1–E3); depth = spessore, volume, fibre e luce radente; shadow = ombre */
export function drawPoly(g, pts, fill, { outline = "#fff", lw = 3, shadow = true, ink = false, depth = true, elev = 2, fibre = true } = {}) {
  const E = ELEV[elev] || ELEV[2], sc = k2d(g);
  const path = () => { g.beginPath(); for (let i = 0; i < pts.length; i++) i ? g.lineTo(pts[i][0], pts[i][1]) : g.moveTo(pts[i][0], pts[i][1]); g.closePath(); };
  let y1 = Infinity, y2 = -Infinity, xa = Infinity, xb = -Infinity; for (const p of pts) { if (p[1] < y1) y1 = p[1]; if (p[1] > y2) y2 = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
  const h = y2 - y1, big = Math.max(h, xb - xa) >= 40; // v0.9 prestazioni (§6): sfocatura solo sulle forme ≥ 40 u
  if (shadow) {
    // 1) ombra portata morbida (sui fondi scuri non si vede: saltata)
    if (!DARK) { const [cc, cb, cx, cy] = E.cast; g.save(); g.shadowColor = cc; g.shadowBlur = LITE || !big ? 0 : cb * sc; g.shadowOffsetX = cx * sc; g.shadowOffsetY = cy * sc; path(); g.fillStyle = outline || fill; g.fill(); g.restore(); }
    // 2) ombra di contatto NETTA: la sagoma (con il suo bordo) spostata, senza sfocatura
    if (!DARK && E.contact) { g.save(); g.translate(E.contact[1], E.contact[2]); path(); g.fillStyle = E.contact[0]; g.fill(); if (outline) { g.lineWidth = lw; g.strokeStyle = E.contact[0]; g.lineJoin = "round"; g.stroke(); } g.restore(); }
  }
  // 3) spessore del cartoncino in due passi: clamp(altezza × 0,08, 2, E.edge) u, tinta × E.k (× 0,82 sui fondi scuri)
  const edge = depth && shadow ? shade(fill, DARK ? 0.82 : E.k) : null;
  if (edge) {
    const eu = Math.max(2, Math.min(E.edge, h * 0.08));
    for (const f of LITE ? [1] : [1, 0.5]) { g.save(); g.translate(0, eu * f); path(); if (outline) { g.lineWidth = f === 1 ? lw : Math.max(1, lw - 1); g.strokeStyle = outline; g.lineJoin = "round"; g.stroke(); } g.fillStyle = edge; g.fill(); g.restore(); }
  }
  // v0.5 (Creative Director, validazione L4–L5 mod. 4): filo d'inchiostro sotto lo sticker bianco per gli oggetti di gioco essenziali
  if (ink) { path(); g.lineWidth = lw + 4; g.strokeStyle = COL.ink; g.lineJoin = "round"; g.stroke(); }
  path(); g.fillStyle = fill; g.fill();
  if (depth) {
    // 4) volume: luce in alto, ombra in basso
    if (h > 6) { const gr = g.createLinearGradient(0, y1, 0, y2); gr.addColorStop(0, RELIEF.light); gr.addColorStop(0.45, "rgba(255,253,247,0)"); gr.addColorStop(1, RELIEF.dark); g.fillStyle = gr; path(); g.fill(); }
    // 5) fibre di carta sul singolo ritaglio (si muovono con il piano)
    if (fibre && !LITE && h > 8 && E.fibre) { g.save(); path(); g.globalAlpha = E.fibre; g.fillStyle = fibrePattern(g); g.fill(); g.restore(); } // v0.9 prestazioni: riempimento diretto, senza clip
    // 6) luce radente sul bordo alto-sinistro: il «labbro» di carta rialzato
    if (h > 14) { g.save(); path(); g.clip(); g.translate(1.5, 1.5); path(); g.lineWidth = 2; g.strokeStyle = DARK ? RIM.dark : RIM.light; g.stroke(); g.restore(); }
  }
  if (outline) { path(); g.lineWidth = lw; g.strokeStyle = outline; g.lineJoin = "round"; g.stroke(); }
}
/** Colline di carta in parallasse (v0.8): una fila di dossi con bordino bianco e ombra morbida. f = fattore di parallasse */
// v0.9 prestazioni (§6, «cache dei ritagli»): un ritaglio statico (ombre sfocate, spessore, fibre) si disegna una volta su un canvas
// fuori schermo alla scala corrente e poi si copia con drawImage. Chiave = forma + colore + scala + scena scura/leggera.
const SPRITES = new Map(); let SPRITE_PX = 0; const SPRITE_BUDGET = 16e6; // ≈ 64 MB al massimo, poi si scartano i più vecchi
export function drawPolyCached(g, key, pts, fill, opts = {}) {
  const sc = k2d(g), pad = 26;
  let xa = Infinity, xb = -Infinity, ya = Infinity, yb = -Infinity; for (const p of pts) { if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
  const k = `${key}|${fill}|${Math.round(sc * 100)}|${DARK ? 1 : 0}${LITE ? 1 : 0}`;
  let sp = SPRITES.get(k);
  if (!sp) {
    const w = Math.ceil((xb - xa + pad * 2) * sc), h = Math.ceil((yb - ya + pad * 2) * sc);
    if (w * h > 2e6 || typeof document === "undefined") return drawPoly(g, pts, fill, opts);
    const c = document.createElement("canvas"); c.width = w; c.height = h; const cg = c.getContext("2d");
    cg.setTransform(sc, 0, 0, sc, (pad - xa) * sc, (pad - ya) * sc); drawPoly(cg, pts, fill, opts);
    sp = { c, x: xa - pad, y: ya - pad, w: w / sc, h: h / sc };
    sp.px = w * h; SPRITE_PX += sp.px;
    while (SPRITE_PX > SPRITE_BUDGET && SPRITES.size) { const [k0, v0] = SPRITES.entries().next().value; SPRITE_PX -= v0.px; SPRITES.delete(k0); }
    SPRITES.set(k, sp);
  }
  g.drawImage(sp.c, sp.x, sp.y, sp.w, sp.h);
}
export function spriteCacheSize() { return SPRITES.size; }
// come drawPolyCached, ma per un disegno qualsiasi in coordinate locali dentro il riquadro (bx, by, bw, bh)
export function drawSprite(g, key, bx, by, bw, bh, fn) {
  const sc = k2d(g), k = `${key}|${Math.round(sc * 100)}|${DARK ? 1 : 0}${LITE ? 1 : 0}`;
  let sp = SPRITES.get(k);
  if (!sp) {
    const w = Math.ceil(bw * sc), h = Math.ceil(bh * sc);
    if (w * h > 2e6 || typeof document === "undefined") { fn(g); return; }
    const c = document.createElement("canvas"); c.width = w; c.height = h; const cg = c.getContext("2d");
    cg.setTransform(sc, 0, 0, sc, -bx * sc, -by * sc); fn(cg);
    sp = { c, x: bx, y: by, w: w / sc, h: h / sc, px: w * h }; SPRITE_PX += sp.px;
    while (SPRITE_PX > SPRITE_BUDGET && SPRITES.size) { const [k0, v0] = SPRITES.entries().next().value; SPRITE_PX -= v0.px; SPRITES.delete(k0); }
    SPRITES.set(k, sp);
  }
  g.drawImage(sp.c, sp.x, sp.y, sp.w, sp.h);
}
export function drawParallaxHills(g, cam, f, { y, h = 110, step = 300, color, alt, seed = 1, x0 = -200, x1 = 1400, elev = 1, lw = 3 } = {}) {
  const off = cam * f;
  const first = Math.floor((x0 + off) / step) - 1, last = Math.ceil((x1 + off) / step) + 1;
  for (let i = first; i <= last; i++) {
    const rr = rng(seed * 977 + i * 31 + 1000), hh = h * (0.75 + rr() * 0.5), cx = i * step + step / 2 - off, w = step * (0.72 + rr() * 0.25);
    const pts = []; for (let a = 0; a <= 16; a++) { const tt = a / 16; pts.push([-w + tt * 2 * w, -Math.sin(tt * Math.PI) * hh]); }
    pts.push([w, 40], [-w, 40]);
    // v0.9: livello di altezza per piano (E1 lontano, E2 vicino); la collina è un ritaglio in cache, spostato con translate
    g.save(); g.translate(cx, y); drawPolyCached(g, `hill|${seed}|${i}|${h}|${step}|${elev}|${lw}`, pts, i % 2 && alt ? alt : color, { lw, depth: true, elev }); g.restore();
  }
}
/** Nuvola di carta in rilievo (v0.8) */
export function drawCloud(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  drawSprite(g, "cloud", -40, -56, 150, 114, cloudBody); // v0.9 prestazioni: nuvola in cache (stessa resa)
  g.restore();
}
function cloudBody(g) {
  g.save();
  const blobs = [[0, 0, 30], [32, -12, 36], [64, 0, 28], [30, 10, 26]];
  { const sc = k2d(g), [cc, cb, cx, cy] = ELEV[1].cast; g.save(); if (!DARK) { g.shadowColor = cc; g.shadowBlur = LITE ? 0 : cb * sc; g.shadowOffsetX = cx * sc; g.shadowOffsetY = cy * sc; } g.fillStyle = "#fff"; for (const [a, b, r] of blobs) { g.beginPath(); g.arc(a, b, r + 3, 0, 7); g.fill(); } g.restore(); } // v0.9: ombra E1 (§3 piano 1)
  g.fillStyle = "#fff"; for (const [a, b, r] of blobs) { g.beginPath(); g.arc(a, b + 2, r + 3, 0, 7); g.fill(); } // v0.9: spessore 2 u del bordo bianco
  g.fillStyle = "#f4efe6"; for (const [a, b, r] of blobs) { g.beginPath(); g.arc(a, b + 2, r, 0, 7); g.fill(); }
  g.fillStyle = "#FFFDF7"; for (const [a, b, r] of blobs) { g.beginPath(); g.arc(a - 1, b - 2, r - 2, 0, 7); g.fill(); }
  g.restore();
}
export function texturePattern(g) { return g.createPattern(paperTexture(), "repeat"); }
// v0.5 (Creative Director, validazione L4–L5 mod. 8): texture più evidente solo per L4 e L5; L1–L3 restano identici
let texStrong = null;
export function paperTextureStrong() {
  if (texStrong) return texStrong;
  const n = 256, c = document.createElement("canvas"); c.width = c.height = n;
  const g = c.getContext("2d"), r = rng(11);
  const img = g.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const v = 226 + Math.floor(r() * 30); img.data.set([v, v, v - 2, 255], i * 4); }
  g.putImageData(img, 0, 0);
  g.globalAlpha = 0.16; g.strokeStyle = "#7a6a5a"; g.lineWidth = 1;
  for (let i = 0; i < 150; i++) {
    const x = r() * n, y = r() * n, a = r() * Math.PI, l = 6 + r() * 18;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l / 2 + r() * 4, y + Math.sin(a) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  texStrong = c; return c;
}
export function texturePatternStrong(g) { return g.createPattern(paperTextureStrong(), "repeat"); }

/** Coriandoli di carta: i nemici «scoppiano» così (mai violenti) */
export class Confetti {
  constructor() { this.p = []; }
  burst(x, y, n = 18, cols = [COL.senape, COL.terracotta, COL.salvia, COL.mare, "#fff"]) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 220;
      this.p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: 0.9 + Math.random() * 0.5, c: cols[i % cols.length], r: Math.random() * 6, s: 4 + Math.random() * 5 });
    }
  }
  update(dt) { for (const q of this.p) { q.vy += 500 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; q.r += dt * 6; } this.p = this.p.filter(q => q.life > 0); }
  draw(g) { for (const q of this.p) { g.save(); g.globalAlpha = Math.min(1, q.life * 2); g.translate(q.x, q.y); g.rotate(q.r); if (q.s > 8 && !DARK) { g.fillStyle = "rgba(43,35,32,.30)"; g.fillRect(-q.s / 2 + 1, -q.s / 4 + 2, q.s, q.s / 2); } g.fillStyle = q.c; g.fillRect(-q.s / 2, -q.s / 4, q.s, q.s / 2); g.restore(); } } // v0.9: contatto netto sui pezzi > 8 u
}

/** Candelina da raccogliere (forma: stelo + fiamma a goccia, riconoscibile anche senza colore) */
export function drawCandle(g, x, y, t) {
  g.save(); g.translate(x, y);
  g.save(); softShadow(g, true, 0.6); g.fillStyle = "#fff"; g.fillRect(-7, -12, 14, 32); g.restore(); // v0.8: ombra morbida
  if (!DARK) { g.fillStyle = ELEV[3].contact[0]; g.fillRect(-7 + 0.75, -12 + 3, 14, 32); } // v0.9: contatto netto E3
  g.fillStyle = shade(COL.mare, 0.64); g.fillRect(-5, -10 + 2, 10, 28); // v0.9: spessore 2 u
  g.fillStyle = "#fff"; g.fillRect(-7, -12, 14, 32);
  g.fillStyle = COL.mare; g.fillRect(-5, -10, 10, 28);
  g.fillStyle = "#fff"; for (let i = 0; i < 3; i++) g.fillRect(-5, -6 + i * 9, 10, 3);
  const f = Math.sin(t * 8 + x) * 1.5;
  g.beginPath(); g.moveTo(0, -30 + f); g.quadraticCurveTo(9, -18, 0, -13); g.quadraticCurveTo(-9, -18, 0, -30 + f);
  g.fillStyle = COL.senape; g.fill(); g.lineWidth = 2; g.strokeStyle = COL.ink; g.stroke();
  g.restore();
}

/** Nuvoletta Brontolone: nuvola di carta grigio-blu con sopracciglia aggrottate */
export function drawGrumpy(g, x, y, w, h, t, dir) {
  g.save(); g.translate(x + w / 2, y + h / 2); g.scale(dir < 0 ? -1 : 1, 1 + Math.sin(t * 6) * 0.04);
  const blobs = [[-w * .25, h * .1, h * .38], [0, -h * .12, h * .45], [w * .25, h * .08, h * .36], [0, h * .18, h * .34]];
  const fillB = (c, o) => { g.fillStyle = c; for (const [bx, by, br] of blobs) { g.beginPath(); g.arc(bx + o, by + o, br, 0, 7); g.fill(); } };
  g.save(); softShadow(g); fillB("#fff", 0); g.restore(); // v0.8: ombra morbida al posto di quella netta
  if (!DARK) { g.fillStyle = ELEV[3].contact[0]; for (const [bx, by, br] of blobs) { g.beginPath(); g.arc(bx + 0.75, by + 3, br, 0, 7); g.fill(); } fillB("#fff", 0); } // v0.9: contatto netto E3
  g.fillStyle = "#7d91a6"; for (const [bx, by, br] of blobs) { g.beginPath(); g.arc(bx, by + 1.5, br - 3, 0, 7); g.fill(); }
  g.fillStyle = "#8fa3b8"; for (const [bx, by, br] of blobs) { g.beginPath(); g.arc(bx - 1, by - 1.5, br - 5, 0, 7); g.fill(); } // v0.8: volume
  g.fillStyle = COL.ink; g.beginPath(); g.arc(-w * .1, -h * .02, 3.5, 0, 7); g.arc(w * .14, -h * .02, 3.5, 0, 7); g.fill();
  g.strokeStyle = COL.ink; g.lineWidth = 3; g.lineCap = "round";
  g.beginPath(); g.moveTo(-w * .2, -h * .2); g.lineTo(-w * .04, -h * .12); g.moveTo(w * .24, -h * .2); g.lineTo(w * .08, -h * .12); g.stroke();
  g.beginPath(); g.arc(w * .02, h * .2, 7, Math.PI + 0.4, -0.4); g.stroke();
  g.restore();
}

export function drawStarShape(g, x, y, r, fill) {
  const path = (dx = 0, dy = 0) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + dx + Math.cos(a) * rr, y + dy + Math.sin(a) * rr); } g.closePath(); };
  path(); g.save(); softShadow(g, true, 0.5); g.fillStyle = fill; g.fill(); g.restore();
  if (!DARK) { path(0.75, 2); g.fillStyle = ELEV[3].contact[0]; g.fill(); path(); g.fillStyle = fill; g.fill(); } // v0.9: contatto netto
  g.lineWidth = 2; g.strokeStyle = COL.ink; g.stroke();
}

// v0.9 (rilievo-3d §4.5): cielo notturno a tre profondità per L5, L10 e L12 notte — stelle lontane (piccole, lente), medie (quelle
// dei livelli), vicine (grandi, veloci, poche) — e un pianeta di carta decorativo (N) a basso contrasto, senza bordo bianco.
export function makeStarLayers(seed) {
  const r = rng(seed);
  return {
    far: Array.from({ length: 60 }, () => ({ u: r(), v0: r(), r: 1.5 + r(), vy: (20 + r() * 50) * 0.5 })),
    near: Array.from({ length: 8 }, () => ({ u: r(), v0: r(), r: 6 + r() * 2, vy: (20 + r() * 50) * 1.4 })),
  };
}
export function drawStarLayer(g, list, { x0, w, yMin, yH, t, speed = 1 }, fill, starFn) {
  g.fillStyle = fill;
  if (!starFn) { g.beginPath(); for (const s of list) { const x = x0 + 20 + s.u * w, y = yMin + ((s.v0 * yH + t * s.vy * speed) % yH); g.moveTo(x + s.r, y); g.arc(x, y, s.r, 0, 7); } g.fill(); return; }
  for (const s of list) starFn(x0 + 20 + s.u * w, yMin + ((s.v0 * yH + t * s.vy * speed) % yH), s.r, fill);
}
export function drawPaperPlanet(g, x, y, r = 54) {
  g.save(); g.translate(x, y);
  g.strokeStyle = "#3B77A6"; g.lineWidth = 8; g.beginPath(); g.ellipse(0, 0, r * 1.55, r * 0.42, -0.3, Math.PI * 0.98, Math.PI * 2.02); g.stroke(); // anello dietro
  g.fillStyle = shade("#356A94", 0.82); g.beginPath(); g.arc(0, 3, r, 0, 7); g.fill(); // spessore
  g.fillStyle = "#4284B9"; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); g.strokeStyle = RIM.dark; g.lineWidth = 2; g.beginPath(); g.arc(1.5, 1.5, r, 0, 7); g.stroke(); g.restore(); // luce radente
  g.strokeStyle = "#3B77A6"; g.lineWidth = 8; g.beginPath(); g.ellipse(0, 0, r * 1.55, r * 0.42, -0.3, -0.02 * Math.PI, Math.PI * 1.02); g.stroke(); // anello davanti
  g.restore();
}
