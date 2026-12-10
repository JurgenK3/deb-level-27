// L8 «Il Bruco delle Lettere» — serpente nel labirinto (motore S, 2ª versione). GDD §2.3. Novità v0.5.
// Obiettivo: comporre il nome mangiando le lettere nell'ordine giusto. Labirinto a 4 stanze, un cancello che si apre solo
// se il bruco è abbastanza lungo, due tane collegate. Riusa il bruco di L2 (testa = foto, bordi del campo attraversabili).
// Default da approvare (pacchetto decisioni, sezione v0.5): i muri interni FERMANO il bruco senza togliere vite, per coerenza
// con la decisione di Jurgen del 27/11 («nello Snake i muri non uccidono»); vite solo urtando la propria coda.
import { COL, rng, tornRect, drawPoly, texturePatternStrong, Confetti, softShadow, shade } from "./paper.js";

const COLS = 15, ROWS = 13, GATE_LEN = 6;
// labirinto fisso: # muro, G cancello (si apre con lunghezza ≥ GATE_LEN), O tana (le due tane sono collegate), . libero
export const MAZE = [
  ".......########",
  ".O.....#......#",
  ".......#......#",
  ".......G......#",
  ".......#......#",
  ".......#......#",
  "###.###########",
  ".......#.......",
  ".......#.......",
  ".......#.......",
  ".......#.......",
  ".............O.",
  "...............",
];
// stanza chiusa in alto a destra (x 8–13, y 1–5): ci si entra solo dal cancello; i bordi che la toccano sono muri, così il giro dal bordo non la scavalca
const inLocked = (x, y) => x > 7 && y < 6;
// celle delle lettere: fisse e lontane dal punto di partenza, distribuite tra le stanze (la 2ª stanza si raggiunge dal cancello o dal bordo)
export const LETTER_CELLS = [[2, 9], [11, 8], [4, 1], [11, 2], [9, 4], [12, 10], [5, 11], [10, 4], [2, 4], [12, 7], [5, 8], [13, 1]]; // dalla 4ª lettera in poi alcune sono nella stanza chiusa

export function lettersFor(name, modeId) {
  const raw = [...(name || "").normalize("NFC").toLocaleUpperCase("it")].filter(c => /\p{L}/u.test(c));
  let list = raw.slice(), extra = false;
  if (list.length <= 3) { list = list.concat([..."AUGURI"]); extra = true; }           // GDD: nomi di 2–3 lettere + «AUGURI»
  let cut = false;
  if (list.length > 10 && modeId !== "sfida") { list = list.slice(0, 8); cut = true; } // GDD [DA APPROVARE]: oltre 10 lettere, le prime 8
  if (list.length > LETTER_CELLS.length) list = list.slice(0, LETTER_CELLS.length);
  return { list, extra, cut, full: raw.join("") };
}

export function createLevel8(api) {
  const { canvas, head, mode } = api;
  const g = canvas.getContext("2d");
  const pat = texturePatternStrong(g); // v0.8: grana di carta/feltro più evidente
  const conf = new Confetti();
  const name = api.name || "";
  const L = lettersFor(name, mode.id);
  const wall = (x, y) => MAZE[y][x] === "#";
  const holes = []; MAZE.forEach((r, y) => [...r].forEach((c, x) => { if (c === "O") holes.push({ x, y }); }));
  const gate = (() => { for (let y = 0; y < ROWS; y++) { const x = MAZE[y].indexOf("G"); if (x >= 0) return { x, y }; } })();
  let cell = 30, ox = 0, oy = 0, W = 0, H = 0, dpr = 1;
  let snake, dir, nextDirs, letters, idx, sweet, lives, defeats = 0, acc = 0, t = 0, done = false, hitFlash = 0, wrongs = 0, livesLost = 0, bump = 0, msg = null;
  const STEP = 0.19;

  function layout() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = canvas.width = Math.round(canvas.clientWidth * dpr); H = canvas.height = Math.round(canvas.clientHeight * dpr);
    const portrait = H > W, PADR = 240 * dpr;
    const top = 118 * dpr /* HUD + barra delle lettere */, bottom = (dpadOn && portrait ? PADR : 20 * dpr), left = (dpadOn && !portrait ? PADR : 20 * dpr), side = 20 * dpr;
    const availW = W - left - side, availH = H - top - bottom;
    cell = Math.floor(Math.min(availW / COLS, availH / ROWS));
    ox = Math.round(left + (availW - COLS * cell) / 2); oy = Math.round(top + (availH - ROWS * cell) / 2);
  }
  const occupied = (x, y) => snake.some(s => s.x === x && s.y === y) || letters.some(l => !l.got && l.x === x && l.y === y) || (sweet && sweet.x === x && sweet.y === y);
  const free = (x, y) => !wall(x, y) && MAZE[y][x] !== "G" && MAZE[y][x] !== "O" && !occupied(x, y);
  function placeSweet() { // un dolcetto alla volta per crescere (serve per il cancello); posizioni a seme fisso
    const r = rng(17 + idx * 31 + (sweet ? sweet.n : 0));
    for (let i = 0; i < 300; i++) { const x = Math.floor(r() * COLS), y = Math.floor(r() * ROWS); if (free(x, y) && !inLocked(x, y)) { sweet = { x, y, n: (sweet ? sweet.n : 0) + 1 }; return; } }
  }
  function placeSnake(len) {
    snake = []; for (let i = 0; i < len; i++) snake.push({ x: Math.max(0, 3 - i), y: 3 });
    dir = { x: 1, y: 0 }; nextDirs = [];
  }
  function reset(full) {
    if (full) { idx = 0; wrongs = 0; livesLost = 0; letters = L.list.map((ch, i) => ({ ch, x: LETTER_CELLS[i][0], y: LETTER_CELLS[i][1], got: false })); placeSnake(3); sweet = null; placeSweet(); }
    lives = mode.lives; acc = 0;
  }
  let dpadOn = false;
  api.bindDpad("touch-l2", d => turn(d), on => { dpadOn = on; if (snake) layout(); });
  reset(true); layout();

  function turn(d) {
    const v = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }[d];
    const last = nextDirs.length ? nextDirs[nextDirs.length - 1] : dir;
    if (v.x === -last.x && v.y === -last.y) return;
    if (v.x === last.x && v.y === last.y) return;
    if (nextDirs.length < 3) nextDirs.push(v);
  }
  const kd = e => { const m = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" }[e.key]; if (m) { turn(m); e.preventDefault(); } };
  window.addEventListener("keydown", kd);
  let sx = null, sy = null;
  const ts = e => { const p = e.touches ? e.touches[0] : e; sx = p.clientX; sy = p.clientY; };
  const tm = e => { if (sx === null) return; const p = e.touches ? e.touches[0] : e; const dx = p.clientX - sx, dy = p.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) { turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up")); sx = p.clientX; sy = p.clientY; } e.preventDefault(); };
  const te = () => { sx = sy = null; };
  canvas.addEventListener("touchstart", ts, { passive: true }); canvas.addEventListener("touchmove", tm, { passive: false }); canvas.addEventListener("touchend", te);

  function hud() {
    api.hud(mode.lives === Infinity ? "♥ ∞" : "♥ " + lives, canvas.clientWidth < 481 ? `Lettere ${idx}/${letters.length}` : `Lettere ${idx}/${letters.length} · Lunghezza ${snake.length}`);
  }
  function crash() {
    hitFlash = 0.6; conf.burst(ox + (snake[0].x + .5) * cell, oy + (snake[0].y + .5) * cell, 16, [COL.salvia, "#fff", COL.senape]);
    if (mode.lives === Infinity) { placeSnake(snake.length); return; }
    lives--; livesLost++;
    if (lives <= 0) { defeats++; api.defeat(defeats, () => { placeSnake(Math.max(3, Math.floor(snake.length / 2))); reset(false); api.resume(); }); return; } // le lettere composte restano (GDD)
    placeSnake(snake.length);
  }
  function step() {
    if (nextDirs.length) dir = nextDirs.shift();
    let h = { x: (snake[0].x + dir.x + COLS) % COLS, y: (snake[0].y + dir.y + ROWS) % ROWS }; // bordi esterni attraversabili come in L2
    const gateOpen = snake.length >= GATE_LEN || inLocked(snake[0].x, snake[0].y); // dall'interno si esce sempre: niente trappole se il bruco si accorcia
    if (wall(h.x, h.y) || (MAZE[h.y][h.x] === "G" && !gateOpen)) { // muro o cancello chiuso: il bruco si ferma, nessuna vita persa
      bump = 0.3; if (MAZE[h.y][h.x] === "G") msg = { text: `Il cancello si apre con ${GATE_LEN} segmenti`, t: 1.6 }; return;
    }
    const hole = holes.find(o => o.x === h.x && o.y === h.y);
    if (hole) { const other = holes.find(o => o !== hole); h = { x: (other.x + dir.x + COLS) % COLS, y: (other.y + dir.y + ROWS) % ROWS }; if (wall(h.x, h.y)) { bump = 0.3; return; } conf.burst(ox + (other.x + .5) * cell, oy + (other.y + .5) * cell, 8, [COL.ink, COL.kraft]); }
    if (snake.slice(0, -1).some(s => s.x === h.x && s.y === h.y)) return crash();
    snake.unshift(h);
    let grow = 0;
    const lt = letters.find(l => !l.got && l.x === h.x && l.y === h.y);
    if (lt) {
      if (lt === letters[idx]) { lt.got = true; idx++; grow = 1; conf.burst(ox + (h.x + .5) * cell, oy + (h.y + .5) * cell, 14); msg = null; }
      else { wrongs++; msg = { text: `Prima la lettera «${letters[idx].ch}»`, t: 1.6 }; if (mode.id !== "passeggiata" && snake.length > 3) snake.pop(); }
    }
    if (sweet && h.x === sweet.x && h.y === sweet.y) { grow += 1; placeSweet(); }
    if (!grow) snake.pop(); else for (let i = 1; i < grow; i++) snake.push({ ...snake[snake.length - 1] });
    if (idx >= letters.length) {
      done = true;
      const stars = wrongs === 0 ? (livesLost === 0 ? 3 : 2) : wrongs <= 2 ? 2 : 1;
      api.win({ stars, detail: `${L.cut ? "Nome composto: " + L.full : "Nome composto"} · lettere fuori ordine ${wrongs}${livesLost === 0 ? " · senza urti" : ""}` });
    }
  }
  function update(dt) {
    if (done) return;
    t += dt; hitFlash -= dt; bump -= dt; if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
    acc += dt * mode.speed;
    while (acc >= STEP && !done) { acc -= STEP; step(); if (api.isPaused()) break; }
    conf.update(dt); hud();
  }
  // v0.9 (rilievo-3d §4.7): il labirinto è statico → prato, cornice, siepi in rilievo (E2: contatto + portata, spessore, fibre) e tane
  // sono pre-renderizzati in un canvas fuori schermo, rifatto solo quando cambiano dimensioni o cella.
  let mazeCache = null, mazeKey = "";
  function staticLayer() {
    const key = [W, H, ox, oy, cell].join();
    if (mazeCache && key === mazeKey) return mazeCache;
    const c = document.createElement("canvas"); c.width = W; c.height = H; const m = c.getContext("2d"), ku = cell / 30;
    m.fillStyle = "#e8efe0"; m.fillRect(0, 0, W, H);
    const fw = COLS * cell, fh = ROWS * cell;
    m.save(); m.lineWidth = Math.max(2, cell * .08); m.setLineDash([cell * .3, cell * .3]);
    m.strokeStyle = "rgba(43,35,32,.16)"; m.strokeRect(ox - m.lineWidth + ku, oy - m.lineWidth + 2 * ku, fw + m.lineWidth * 2, fh + m.lineWidth * 2);
    m.strokeStyle = "rgba(92,138,105,.55)"; m.strokeRect(ox - m.lineWidth, oy - m.lineWidth, fw + m.lineWidth * 2, fh + m.lineWidth * 2); m.restore();
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { m.fillStyle = (x + y) % 2 ? "#a9c9a4" : "#b6d3ae"; m.fillRect(ox + x * cell, oy + y * cell, cell, cell); }
    // siepi dall'alto in basso: le più basse coprono l'ombra delle più alte (disegno in unità: le ombre scalano con la cella)
    m.save(); m.scale(ku, ku);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (MAZE[y][x] !== "#") continue; const px = (ox + x * cell) / ku, py = (oy + y * cell) / ku, cu = cell / ku;
      drawPoly(m, [[px + 1, py + 1], [px + cu - 1, py + 1], [px + cu - 1, py + cu - 1], [px + 1, py + cu - 1]], COL.kraft, { lw: 2, ink: true, elev: 2 });
    }
    m.restore();
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (MAZE[y][x] === "O") { const px = ox + x * cell, py = oy + y * cell;
      m.beginPath(); m.ellipse(px + cell / 2 + ku, py + cell / 2 + 3 * ku, cell * .42, cell * .32, 0, 0, 7); m.fillStyle = "rgba(43,35,32,.42)"; m.fill();
      m.beginPath(); m.ellipse(px + cell / 2, py + cell / 2, cell * .42, cell * .32, 0, 0, 7); m.fillStyle = COL.ink; m.fill(); m.lineWidth = 3; m.strokeStyle = COL.kraft; m.stroke(); }
    mazeCache = c; mazeKey = key; return c;
  }
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(staticLayer(), 0, 0);
    const ku = cell / 30;
    // cancello (dinamico)
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const c = MAZE[y][x], px = ox + x * cell, py = oy + y * cell;
      if (c === "G") {
        g.fillStyle = "rgba(43,35,32,.42)"; g.fillRect(px + 2 + ku, py + 2 + 3 * ku, cell - 4, cell - 4); // v0.9: contatto netto E3
        const open = snake.length >= GATE_LEN;
        g.fillStyle = open ? "rgba(224,165,38,.35)" : COL.senape; g.fillRect(px + 2, py + 2, cell - 4, cell - 4);
        g.strokeStyle = COL.ink; g.lineWidth = Math.max(2, cell * .06); g.strokeRect(px + 2, py + 2, cell - 4, cell - 4);
        g.fillStyle = COL.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${Math.max(16 * dpr, cell * .5)}px "Atkinson Hyperlegible", sans-serif`; g.fillText(open ? "✓" : String(GATE_LEN), px + cell / 2, py + cell / 2 + 1); g.textBaseline = "alphabetic";
      }
    }
    // dolcetto (crescere) e lettere (tessere di carta, ≥ 16 px CSS)
    if (sweet) { const x = ox + (sweet.x + .5) * cell, y = oy + (sweet.y + .5) * cell; g.beginPath(); g.arc(x, y, cell * .3, 0, 7); g.fillStyle = "#f2c4cf"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#fff"; g.stroke(); g.beginPath(); g.arc(x, y - cell * .25, cell * .1, 0, 7); g.fillStyle = COL.terracotta; g.fill(); }
    letters.forEach((l, i) => {
      if (l.got) return;
      const x = ox + l.x * cell, y = oy + l.y * cell, nextOne = i === idx;
      drawPoly(g, [[x + 2, y + 2], [x + cell - 2, y + 2], [x + cell - 2, y + cell - 2], [x + 2, y + cell - 2]], nextOne ? COL.carta : "#e9e1d2", { lw: 2, ink: nextOne, shadow: true, elev: 3 });
      g.fillStyle = COL.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${Math.max(16 * dpr, cell * .62)}px "Fraunces", serif`; g.fillText(l.ch, x + cell / 2, y + cell / 2 + 1); g.textBaseline = "alphabetic";
    });
    // bruco (come L2)
    const flash = hitFlash > 0 && Math.floor(t * 4) % 2;
    for (let i = snake.length - 1; i >= 1; i--) {
      const s = snake[i], x = ox + (s.x + .5) * cell, y = oy + (s.y + .5) * cell, r = cell * (i === snake.length - 1 ? .36 : .46);
      g.save(); softShadow(g, true, cell / 30); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = "#fff"; g.fill(); g.restore(); // v0.8: ombra morbida
      const sc = flash ? "#FFFFFF" : (i % 2 ? COL.salvia : COL.senape); // v0.9: contatto netto e spessore come in L2
      g.beginPath(); g.arc(x + ku, y + 4 * ku, r + Math.max(2, cell * .07) / 2, 0, 7); g.fillStyle = "rgba(43,35,32,.34)"; g.fill();
      g.beginPath(); g.arc(x, y + Math.min(3 * ku, cell / 10), r, 0, 7); g.fillStyle = shade(sc, 0.68); g.fill(); g.lineWidth = Math.max(2, cell * .07); g.strokeStyle = "#fff"; g.stroke();
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = sc; g.fill(); g.lineWidth = Math.max(2, cell * .07); g.strokeStyle = "#fff"; g.stroke();
      g.beginPath(); g.arc(x - r * .25, y - r * .3, r * .45, 0, 7); g.fillStyle = "rgba(255,253,247,.25)"; g.fill(); // v0.8: volume
    }
    const hd = snake[0], hx = ox + (hd.x + .5) * cell + (bump > 0 ? Math.sin(t * 60) * 2 : 0), hy = oy + (hd.y + .5) * cell;
    const hh = Math.max(cell * 2.0, 37 * dpr), hw = hh * 0.8; // v0.8: testa +33% (era max(1,5 celle, 28 px))
    g.save(); g.translate(hx, hy); g.rotate(dir.x * 0.12); g.save(); softShadow(g, true, cell / 30); g.drawImage(head, -hw / 2, -hh / 2, hw, hh); g.restore(); g.restore();
    conf.draw(g);
    // barra delle lettere composte (in alto, sotto l'HUD)
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cw = canvas.clientWidth, n = letters.length, by = 72;
    if (msg) { // l'avviso prende per 1,6 s il posto della barra, così non copre mai il labirinto
      g.font = '700 16px "Atkinson Hyperlegible", sans-serif'; const mw = Math.min(cw - 48, g.measureText(msg.text).width + 28);
      drawPoly(g, tornRect(cw / 2 - mw / 2, by, mw, 40, 33, 2), COL.senape); g.fillStyle = COL.ink; g.textAlign = "center"; g.fillText(msg.text, cw / 2, by + 26);
    } else {
      const bw = Math.min(cw - 48, n * 34 + 16), bx = cw / 2 - bw / 2;
      drawPoly(g, tornRect(bx, by, bw, 40, 29, 2), COL.carta);
      letters.forEach((l, i) => { const x = bx + 8 + (i + .5) * ((bw - 16) / n); g.fillStyle = l.got ? COL.ink : "rgba(43,35,32,.3)"; g.textAlign = "center"; g.font = '700 22px "Fraunces", serif'; g.fillText(l.got ? l.ch : "_", x, by + 28); });
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.45; g.fillStyle = pat; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  }
  return {
    resize: layout, update, draw,
    gridMismatch: () => false, // il labirinto è fisso: ruotare lo schermo non cambia la griglia
    restart() { done = false; defeats = 0; reset(true); layout(); },
    skipWin() { done = true; api.win({ stars: 1, detail: "Prosegui comunque", skipped: true }); },
    destroy() { window.removeEventListener("keydown", kd); canvas.removeEventListener("touchstart", ts); canvas.removeEventListener("touchmove", tm); canvas.removeEventListener("touchend", te); },
    debug: () => ({ len: snake.length, head: snake[0], dir, idx, letters: letters.map(l => ({ ch: l.ch, x: l.x, y: l.y, got: l.got })), lives, wrongs, gate, gateLen: GATE_LEN, holes, cols: COLS, rows: ROWS, cell, dpr, ox, oy, cut: L.cut, extra: L.extra }),
    _setHead(x, y, d) { const len = snake.length; snake = []; for (let i = 0; i < len; i++) snake.push({ x: x - i * d.x, y: y - i * d.y }); dir = d; nextDirs = []; },
    _grow(n) { for (let i = 0; i < n; i++) snake.push({ ...snake[snake.length - 1] }); },
  };
}
