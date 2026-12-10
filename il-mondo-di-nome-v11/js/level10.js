// L10 «Il Carico delle Stelle» — sparatutto spaziale verticale, motore T (2ª versione). GDD §2.4. Novità v0.7.
// Nuove meccaniche del GDD: (1) raggio traente automatico (si resta sotto una capsula-regalo per 1 s e la si aggancia; trainandola
// la navetta è più lenta e più larga); (2) asteroidi che si dividono (grande → 2 medi → 2 piccoli); (3) boss in tre fasi:
// la Cometa Brontolona, con 3 punti deboli che si illuminano a turno. Testa del festeggiato nel casco, come in L5.
// Default non definiti dal GDD (tempi, numeri, cosa succede se si viene colpiti trainando ecc.): pacchetto decisioni, «Sezione aggiunta v0.7».
import { COL, rng, tornRect, drawPoly, texturePatternStrong, Confetti, drawStarShape, setDarkScene, makeStarLayers, drawStarLayer, drawPaperPlanet } from "./paper.js";

// v0.8: navetta e testa +33% (disegno ×1,3 → ×1,73); hit-box +19% (64×84 → 76×100), navetta 20 u più in alto
export const SHIP_DRAW = 1.73;
const VW = 480, VH = 560, SHIP_W = 76, SHIP_H = 100, SHIP_Y = VH - 110;
const SHIELD = { passeggiata: Infinity, avventura: 5, sfida: 3 };
const NEED = { passeggiata: 1, avventura: 3, sfida: 4 };     // GDD §3.2 «L10: capsule necessarie»
// v0.8 (durata ≈ 1 min): capsule ogni 7 s (prima ogni 18 s), cartolina a 20 s (prima 50 s), 2/3/4 colpi per punto debole (prima 4/6/8) — W3, W4, W7
export const CAPS = 5, CAP_AT = [3, 10, 17, 24, 31], CART_AT = 20;
const LOCK_T = 1, TOW_T = 6;                                    // aggancio (GDD: 1 s) · traino fino al salvataggio (default)
export const BOSS_HP = { passeggiata: 2, avventura: 3, sfida: 4 };     // colpi per punto debole
const SIZES = [11, 18, 30];                                     // raggio piccolo, medio, grande

export function createLevel10(api) {
  const { canvas, head, mode } = api;
  const g = canvas.getContext("2d");
  const pat = texturePatternStrong(g);
  const conf = new Confetti();
  const maxShield = SHIELD[mode.id], need = NEED[mode.id];
  const dens = mode.id === "passeggiata" ? 0.5 : mode.id === "sfida" ? 1.2 : 1;
  let scale = 1, ox = 0, oy = 0, W = 0, H = 0;
  let ship, bullets, rocks, caps, phase, fieldT, nextCap, spawnT, shield, invuln, t = 0, fireCd = 0, banner = null, done = false, defeats = 0;
  let saved = 0, saved5 = 0, lost = 0, reserves = 0, popped = 0, splits = 0, boss = null, cart = null, cartGot = false, flash = 0;
  const keys = { left: false, right: false, up: false, down: false, fire: false };
  const autoKey = "mondo-di-nome-proto-v11-autofire"; // v0.11: chiave propria; la v10, la v09 e la v08 si leggono soltanto (import), non si riscrivono
  let autoFire = (() => { try { const v = localStorage.getItem(autoKey); return (v !== null ? v : (localStorage.getItem("mondo-di-nome-proto-v10-autofire") ?? localStorage.getItem("mondo-di-nome-proto-v09-autofire") ?? localStorage.getItem("mondo-di-nome-proto-v08-autofire"))) === "1"; } catch { return false; } })();
  const skyL = makeStarLayers(101); // v0.9: stelle lontane e vicine (§4.5)
  const sr = rng(10);
  const stars = Array.from({ length: 70 }, () => ({ u: sr(), v0: sr(), r: 4 + sr() * 5, vy: 20 + sr() * 50, gold: sr() < 0.2 }));
  const R = rng(1010);

  function resetShip() { ship = { x: VW / 2, y: SHIP_Y }; shield = maxShield; invuln = 1.2; bullets = []; }
  function startField(keep) {
    phase = "campo"; rocks = []; spawnT = 1;
    if (!keep) { fieldT = 0; nextCap = 0; caps = []; saved = 0; saved5 = 0; lost = 0; reserves = 0; popped = 0; splits = 0; cart = null; cartGot = false; }
    else { // checkpoint nel campo: le capsule già salvate restano; quella in volo o in traino torna in coda
      const fly = caps.filter(c => c.state === "free" || c.state === "tow");
      caps = caps.filter(c => c.state === "saved");
      nextCap -= fly.length; reserves -= fly.filter(c => c.reserve).length;
      fieldT = nextCap < CAPS ? Math.max(0, CAP_AT[nextCap] - 4) : fieldT;
      if (cart && !cartGot) cart = null;
    }
    resetShip(); boss = null;
    banner = { text: keep ? "Si riparte dal campo di asteroidi" : "Porta in salvo le capsule!", t: 2.2 };
  }
  function startBoss() {
    phase = "boss"; rocks = []; resetShip();
    boss = { x: VW / 2, y: -120, ph: 0, k: 0, hp: BOSS_HP[mode.id], shotT: 2, hitT: 0 };
    banner = { text: "La Cometa Brontolona!", t: 2.2 };
  }
  startField(false);

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = canvas.width = Math.round(canvas.clientWidth * dpr); H = canvas.height = Math.round(canvas.clientHeight * dpr);
    const top = 72 * dpr;
    scale = Math.min((H - top) / VH, W / VW); ox = (W - VW * scale) / 2; oy = top + (H - top - VH * scale) / 2;
  }

  const towing = () => caps.find(c => c.state === "tow");
  function addRock(x, y, size, vx = 0, vy) { rocks.push({ x, y, size, r: SIZES[size], vx, vy: vy ?? (55 + R() * 35) * mode.speed, rot: R() * 6, spin: (R() - 0.5) * 2, alive: true }); }
  function breakRock(m) { // asteroidi che si dividono (GDD §2.4)
    m.alive = false; popped++;
    conf.burst(m.x, m.y, 10 + m.size * 4, ["#fff", "#E9D3A8", COL.senape, COL.terracotta]);
    if (m.size > 0) { splits++; addRock(m.x - 6, m.y, m.size - 1, -70, m.vy * 0.9); addRock(m.x + 6, m.y, m.size - 1, 70, m.vy * 0.9); }
  }
  function launchCap(reserve) {
    caps.push({ x: 70 + R() * (VW - 140), y: -40, vy: 32 * mode.speed, state: "free", lockT: 0, towT: 0, reserve });
    banner = { text: reserve ? "Una capsula di riserva!" : `Capsula ${Math.min(CAPS, nextCap + 1)} di ${CAPS}`, t: 1.4 };
    nextCap++;
  }

  const onKey = (e, down) => {
    const k = e.key;
    if (["ArrowLeft", "a", "A"].includes(k)) keys.left = down;
    else if (["ArrowRight", "d", "D"].includes(k)) keys.right = down;
    else if (["ArrowUp", "w", "W"].includes(k)) keys.up = down;
    else if (["ArrowDown", "s", "S"].includes(k)) keys.down = down;
    else if (k === " ") keys.fire = down;
    else if ((k === "f" || k === "F") && down) setAuto(!autoFire);
    else return;
    e.preventDefault();
  };
  const kd = e => onKey(e, true), ku = e => onKey(e, false);
  window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
  const tgl = document.querySelector("#btn-autofire");
  function setAuto(on) { autoFire = on; try { localStorage.setItem(autoKey, on ? "1" : "0"); } catch {} if (tgl) { const touch = api.isTouch(); tgl.textContent = touch ? "Fuoco automatico: sempre attivo" : `Fuoco automatico: ${on ? "sì" : "no"} (F)`; tgl.classList.toggle("label-only", touch); } }
  if (tgl) { tgl.classList.remove("hidden"); tgl.onclick = () => setAuto(!autoFire); }
  setAuto(autoFire);
  let drag = null; // come L5: si trascina il dito ovunque; il raggio traente è automatico (nessun secondo dito, GDD)
  const toField = e => { const rc = canvas.getBoundingClientRect(), dpr = canvas.width / rc.width; return { x: ((e.clientX - rc.left) * dpr - ox) / scale, y: ((e.clientY - rc.top) * dpr - oy) / scale }; };
  const pd = e => { if (e.pointerType === "mouse") return; drag = toField(e); drag.sx = ship.x; drag.sy = ship.y; try { canvas.setPointerCapture(e.pointerId); } catch {} };
  const pm = e => { if (!drag || e.pointerType === "mouse") return; const p = toField(e); drag.tx = drag.sx + (p.x - drag.x); drag.ty = drag.sy + (p.y - drag.y); };
  const pu = () => { drag = null; };
  canvas.addEventListener("pointerdown", pd); canvas.addEventListener("pointermove", pm); canvas.addEventListener("pointerup", pu); canvas.addEventListener("pointercancel", pu);

  let god = false; // solo test (simulazione della durata): gli urti non contano
  function hit() {
    if (god) return;
    if (invuln > 0) return;
    invuln = 1.3; conf.burst(ship.x, ship.y, 16, ["#fff", COL.mare, COL.senape]);
    const c = towing(); if (c) { c.state = "free"; c.lockT = 0; c.vy = 32 * mode.speed; banner = { text: "La capsula si è sganciata!", t: 1.2 }; } // default: colpiti, si sgancia
    if (maxShield === Infinity) return;
    shield--;
    if (shield <= 0) {
      defeats++;
      const inBoss = phase === "boss";
      api.defeat(defeats, () => { if (inBoss) startBoss(); else startField(true); api.resume(); }); // checkpoint: inizio del campo o del boss
    }
  }

  function update(dtReal) {
    if (done) return;
    const dt = Math.max(0, Math.min(dtReal, 1 / 30));
    t += dt; invuln -= dt; fireCd -= dt; flash -= dt;
    if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
    const tow = towing(), shipW = tow ? SHIP_W * 1.5 : SHIP_W;            // trainando: più lenta e più larga (GDD)
    const sp = 330 * (tow ? 0.65 : 1);
    if (drag && drag.tx !== undefined) { const k = Math.min(1, dt * (tow ? 7 : 14)); ship.x += (drag.tx - ship.x) * k; ship.y += (drag.ty - ship.y) * k; }
    else { ship.x += ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * sp * dt; ship.y += ((keys.down ? 1 : 0) - (keys.up ? 1 : 0)) * sp * dt; }
    ship.x = Math.max(shipW / 2, Math.min(VW - shipW / 2, ship.x)); ship.y = Math.max(VH * 0.45, Math.min(VH - SHIP_H / 2 - (tow ? 40 : 0), ship.y));
    if ((keys.fire || autoFire || api.isTouch()) && fireCd <= 0) { fireCd = 0.2; bullets.push({ x: ship.x, y: ship.y - 70 }); }
    for (const b of bullets) b.y -= 720 * dt;
    bullets = bullets.filter(b => b.y > -20 && !b.dead);
    const hr = mode.tolerance === "alta" ? 0.6 : mode.tolerance === "media" ? 0.75 : 0.9;

    if (phase === "campo") {
      fieldT += dt; spawnT -= dt;
      if (spawnT <= 0) { spawnT = (1.5 + R() * 0.6) / dens; addRock(40 + R() * (VW - 80), -40, R() < 0.45 ? 2 : 1); }
      if (nextCap < CAPS && fieldT >= CAP_AT[nextCap] && !caps.some(c => c.state === "free")) launchCap(false);
      if (!cart && !cartGot && fieldT >= CART_AT) cart = { x: VW * 0.25 + R() * VW * 0.5, y: -40, vy: 40 * mode.speed }; // cartolina del Mondo 4 (GDD §4.1)
      if (cart && !cartGot) { cart.y += cart.vy * dt; if (Math.abs(cart.x - ship.x) < 44 && Math.abs(cart.y - ship.y) < 60) { cartGot = true; conf.burst(cart.x, cart.y, 30); banner = { text: "Cartolina trovata!", t: 1.4 }; } else if (cart.y > VH + 60) cart = { ...cart, y: -40, x: VW * 0.25 + R() * VW * 0.5 }; }
      // capsule: raggio traente automatico
      for (const c of caps) {
        if (c.state === "free") {
          c.y += c.vy * dt;
          const under = !towing() && Math.abs(c.x - ship.x) < 36 && c.y < ship.y - 30 && ship.y - c.y < 240;
          c.lockT = under ? c.lockT + dt : Math.max(0, c.lockT - dt * 2);
          if (c.lockT >= LOCK_T) { c.state = "tow"; c.towT = 0; banner = { text: "Agganciata! Portala in salvo", t: 1.2 }; }
          else if (c.y > VH + 40) { c.state = "lost"; lost++; banner = { text: "Capsula persa…", t: 1.2 }; }
        } else if (c.state === "tow") {
          c.x += (ship.x - c.x) * Math.min(1, dt * 8); c.y += (ship.y + 66 - c.y) * Math.min(1, dt * 8); c.towT += dt;
          if (c.towT >= TOW_T) { c.state = "saved"; saved++; if (!c.reserve) saved5++; flash = 1.2; conf.burst(c.x, c.y, 24, [COL.senape, "#fff", COL.terracotta]); banner = { text: `Capsula in salvo! ${saved5}/${CAPS}`, t: 1.4 }; }
        }
      }
      const pending = caps.some(c => c.state === "free" || c.state === "tow");
      if (nextCap >= CAPS && !pending) {
        if (saved < need) { reserves++; launchCap(true); } // default: capsule di riserva finché non si raggiunge il minimo della modalità
        else startBoss();
      }
    } else if (phase === "boss") {
      boss.y = Math.min(110, boss.y + 90 * dt);
      boss.ph += dt * (0.55 + boss.k * 0.2); boss.x = VW / 2 + Math.sin(boss.ph) * 120; // fase accumulata: nessun salto al cambio di fase
      boss.hitT -= dt; boss.shotT -= dt;
      if (boss.y >= 110 && boss.shotT <= 0) { boss.shotT = (1.8 - boss.k * 0.35) / dens; addRock(boss.x + (R() - 0.5) * 80, boss.y + 60, R() < 0.3 ? 1 : 0, (R() - 0.5) * 80, (110 + boss.k * 25) * mode.speed); }
      const wp = weakPos(boss.k);
      for (const b of bullets) {
        if (b.dead) continue;
        if (Math.hypot(b.x - wp.x, b.y - wp.y) < 22) { b.dead = true; boss.hp--; boss.hitT = 0.15; conf.burst(wp.x, wp.y, 6, [COL.senape, "#fff"]);
          if (boss.hp <= 0) { boss.k++; conf.burst(wp.x, wp.y, 30); if (boss.k >= 3) { win(); return; } boss.hp = BOSS_HP[mode.id]; banner = { text: `Fase ${boss.k + 1} di 3`, t: 1.4 }; } }
        else if (Math.abs(b.x - wp.x) >= 22 && Math.abs(b.x - boss.x) < 80 && Math.abs(b.y - boss.y) < 50) b.dead = true; // il resto della cometa non si scalfisce; v0.8: il colpo allineato al punto debole non viene più assorbito dal corpo prima di arrivarci (in v0.7 i punti laterali erano quasi irraggiungibili)
      }
      if (Math.abs(boss.x - ship.x) < 80 && Math.abs(boss.y - ship.y) < 70) hit();
    }
    // asteroidi
    for (const m of rocks) {
      if (!m.alive) continue;
      m.x += m.vx * dt; m.y += m.vy * dt; m.rot += m.spin * dt;
      if (m.x < m.r || m.x > VW - m.r) m.vx = -m.vx;
      if (m.y > VH + 50) { m.alive = false; continue; }
      for (const b of bullets) if (!b.dead && Math.abs(b.x - m.x) < m.r + 6 && Math.abs(b.y - m.y) < m.r + 10) { b.dead = true; breakRock(m); break; }
      if (!m.alive) continue;
      const tw = towing();
      if (Math.abs(m.x - ship.x) < (m.r + shipW * 0.35) * hr && Math.abs(m.y - ship.y) < (m.r + SHIP_H * 0.4) * hr) { m.alive = false; conf.burst(m.x, m.y, 8); hit(); }
      else if (tw && Math.abs(m.x - tw.x) < (m.r + 22) * hr && Math.abs(m.y - tw.y) < (m.r + 22) * hr) { m.alive = false; conf.burst(m.x, m.y, 8); hit(); } // la capsula trainata allarga la sagoma
    }
    rocks = rocks.filter(m => m.alive);
    conf.update(dt);
    const compact = canvas.clientWidth < 481, sh = Math.max(0, shield);
    const mid = phase === "boss" ? (compact ? `Cometa ${boss.k + 1}/3` : `Capsule ${saved5}/${CAPS} · Cometa: fase ${boss.k + 1}/3`) : `Capsule ${saved5}/${CAPS}` + (saved - saved5 > 0 && !compact ? ` (+${saved - saved5})` : "");
    api.hud(maxShield === Infinity ? (compact ? "◆ ∞" : "Scudo ∞") : (compact ? `◆ ${sh}` : "Scudo " + "◆".repeat(sh)), mid, true);
  }
  function weakPos(k) { const off = [[-52, 18], [0, 42], [52, 18]][Math.min(2, k)]; return { x: boss.x + off[0], y: boss.y + off[1] }; }
  function win() {
    done = true; conf.burst(boss.x, boss.y, 60);
    const st = saved5 >= 5 ? 3 : saved5 >= 4 ? 2 : 1; // 2 = 80% delle capsule, 3 = 5 su 5 (GDD §2.4)
    api.win({ stars: st, detail: `Capsule in salvo ${saved5}/${CAPS}${saved - saved5 ? ` (+${saved - saved5} di riserva)` : ""} · Cometa Brontolona superata${cartGot ? " · cartolina trovata" : ""}`, cartolina: cartGot });
  }

  const SKY = ["#203E56", "#2A5475", "#356A94"];
  function star5(x, y, rr, fill) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? rr * 0.45 : rr; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = fill; g.fill(); }
  function drawRock(m) {
    g.save(); g.translate(m.x, m.y); g.rotate(m.rot);
    const pts = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rr = m.r * (0.82 + ((i * 37) % 7) / 22); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    drawPoly(g, pts, m.size === 2 ? "#F2B8A0" : "#E9D3A8", { lw: 3, ink: true, elev: 3 });
    if (m.size > 0) { g.strokeStyle = COL.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(-0.4 * m.r, -0.4 * m.r); g.lineTo(0, 0); g.lineTo(0.35 * m.r, 0.45 * m.r); g.moveTo(0, 0); g.lineTo(0.5 * m.r, -0.2 * m.r); g.stroke(); } // linee di frattura: si spezza
    g.rotate(-m.rot);
    if (m.size > 0) { g.fillStyle = COL.ink; g.beginPath(); g.arc(-m.r * .28, -m.r * .12, 2.4, 0, 7); g.arc(m.r * .28, -m.r * .12, 2.4, 0, 7); g.fill(); }
    g.restore();
  }
  function drawGift(x, y, s = 1) {
    g.save(); g.translate(x, y); g.scale(s, s);
    drawPoly(g, [[-16, -12], [16, -12], [16, 16], [-16, 16]], COL.carta, { ink: true, lw: 3 });
    g.fillStyle = COL.terracotta; g.fillRect(-4, -12, 8, 28); g.fillRect(-16, -2, 32, 7);
    g.fillStyle = COL.senape; g.beginPath(); g.ellipse(-7, -16, 7, 5, -0.4, 0, 7); g.ellipse(7, -16, 7, 5, 0.4, 0, 7); g.fill();
    g.strokeStyle = COL.ink; g.lineWidth = 2; g.stroke();
    g.restore();
  }
  function drawCap(c) {
    if (c.state === "free" && c.lockT > 0) { // raggio traente (fascio senape trasparente)
      g.fillStyle = `rgba(224,165,38,${0.18 + 0.25 * c.lockT})`; g.beginPath(); g.moveTo(ship.x - 14, ship.y - 40); g.lineTo(ship.x + 14, ship.y - 40); g.lineTo(c.x + 30, c.y + 10); g.lineTo(c.x - 30, c.y + 10); g.closePath(); g.fill();
    }
    if (c.state === "tow") { g.strokeStyle = COL.senape; g.lineWidth = 4; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(ship.x, ship.y + 30); g.lineTo(c.x, c.y - 20); g.stroke(); g.setLineDash([]); }
    g.beginPath(); g.arc(c.x, c.y, 28, 0, 7); g.fillStyle = "rgba(191,227,207,.55)"; g.fill(); g.lineWidth = 3; g.strokeStyle = "#fff"; g.stroke();
    g.beginPath(); g.arc(c.x, c.y, 26.5, 0, 7); g.lineWidth = 2; g.strokeStyle = COL.ink; g.stroke();
    drawGift(c.x, c.y + 2, 0.9);
    if (c.state === "tow") { // avanzamento del traino: arco senape attorno alla capsula
      g.beginPath(); g.arc(c.x, c.y, 33, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, c.towT / TOW_T)); g.strokeStyle = COL.senape; g.lineWidth = 5; g.stroke();
    }
  }
  function drawBoss() {
    const b = boss;
    // coda a strisce di carta
    for (let i = 0; i < 3; i++) drawPoly(g, [[b.x - 40 + i * 10, b.y - 30], [b.x + 40 - i * 10, b.y - 30], [b.x + 20 - i * 6 + Math.sin(t * 2 + i) * 10, b.y - 150 + i * 20], [b.x - 20 + i * 6 + Math.sin(t * 2 + i) * 10, b.y - 150 + i * 20]], i % 2 ? "#F6D7A7" : COL.senape, { lw: 2, shadow: false });
    const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, rr = 72 * (0.92 + ((i * 29) % 5) / 40); pts.push([b.x + Math.cos(a) * rr * 1.15, b.y + Math.sin(a) * rr * 0.8]); }
    drawPoly(g, pts, b.hitT > 0 ? "#fff" : "#E9E1D2", { ink: true, lw: 3, elev: 3 });
    // faccia brontolona (buffa, mai cattiva)
    g.fillStyle = COL.ink; g.beginPath(); g.arc(b.x - 22, b.y - 14, 5, 0, 7); g.arc(b.x + 22, b.y - 14, 5, 0, 7); g.fill();
    g.strokeStyle = COL.ink; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(b.x - 36, b.y - 30); g.lineTo(b.x - 12, b.y - 22); g.moveTo(b.x + 36, b.y - 30); g.lineTo(b.x + 12, b.y - 22); g.stroke();
    g.beginPath(); g.arc(b.x, b.y + 8, 10, Math.PI + 0.5, -0.5); g.stroke(); g.lineCap = "butt";
    for (let k = 0; k < 3; k++) {
      const p = weakPos(k), destroyed = k < b.k, lit = k === b.k;
      g.beginPath(); g.arc(p.x, p.y, 14, 0, 7);
      g.fillStyle = destroyed ? "#C9935F" : lit ? (Math.floor(t * 4) % 2 ? COL.senape : "#FFF3B0") : "#D79A54"; g.fill(); // lampeggio 2 Hz
      g.lineWidth = lit ? 4 : 2; g.strokeStyle = COL.ink; g.stroke();
      if (lit) { g.beginPath(); g.arc(p.x, p.y, 20, 0, 7); g.strokeStyle = "#fff"; g.lineWidth = 3; g.stroke(); }
    }
  }
  function drawShip() {
    const tow = towing();
    g.save(); g.translate(ship.x, ship.y); g.scale(tow ? SHIP_DRAW * 1.15 : SHIP_DRAW, SHIP_DRAW); // trainando la navetta si allarga (aletta di aggancio)
    const fl = 10 + Math.sin(t * 30) * 4;
    drawPoly(g, [[-12, 34], [0, 34 + fl + 10], [12, 34]], COL.senape, { lw: 2, shadow: false });
    drawPoly(g, [[-30, 30], [-22, 4], [22, 4], [30, 30]], COL.terracotta, { elev: 3 });
    drawPoly(g, [[-22, 36], [-28, -8], [0, -50], [28, -8], [22, 36]], COL.carta, { elev: 3 });
    g.fillStyle = COL.salvia; g.fillRect(-18, 22, 36, 6);
    const hh = 56, hw = hh * 0.8;
    g.save(); g.beginPath(); g.ellipse(0, -10, 28, 33, 0, 0, 7); g.fillStyle = "rgba(207,227,234,.55)"; g.fill(); g.clip();
    g.drawImage(head, -hw / 2, -10 - hh / 2, hw, hh); g.restore();
    g.beginPath(); g.ellipse(0, -10, 28, 33, 0, 0, 7); g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.ellipse(-11, -26, 5, 10, -0.4, 0, 7); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();
    g.restore();
  }
  function draw() {
    setDarkScene(true); // v0.9: fondo scuro → luce radente e spessore chiaro al posto delle ombre scure (§2.1)
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = SKY[0]; g.fillRect(0, 0, W, H);
    g.setTransform(scale, 0, 0, scale, ox, oy);
    const x0 = -ox / scale - 20, x1 = (W - ox) / scale + 20, yMin = -oy / scale, yH = H / scale;
    drawPoly(g, tornRect(x0, 190, x1 - x0, 200, 61, 4), SKY[1], { outline: null, shadow: true, elev: 1, fibre: false });
    drawPoly(g, tornRect(x0, 390, x1 - x0, yMin + yH - 390 + 4, 62, 4), SKY[2], { outline: null, shadow: true, elev: 1, fibre: false });
    { const sk = { x0, w: W / scale, yMin, yH, t, speed: mode.speed }; drawStarLayer(g, skyL.far, sk, "rgba(255,253,247,.50)"); // v0.9: stelle lontane
      drawPaperPlanet(g, x0 + 20 + (x1 - x0) * 0.18, yMin + ((90 - yMin + 120 + t * 4 * mode.speed) % (yH + 240)) - 120); // v0.9 (N): pianeta di carta, piano 0,2
      for (const s of stars) star5(x0 + 20 + s.u * (W / scale), yMin + ((s.v0 * yH + t * s.vy * mode.speed) % yH), s.r, s.gold ? COL.senape : "rgba(255,253,247,.8)");
      drawStarLayer(g, skyL.near, sk, "rgba(255,253,247,.85)", star5); } // v0.9: stelle vicine (8, più veloci)
    g.save(); g.beginPath(); g.rect(0, 0, VW, VH); g.clip();
    if (boss) drawBoss();
    if (cart && !cartGot) { g.save(); g.translate(cart.x, cart.y); g.rotate(-0.1); drawPoly(g, tornRect(-26, -32, 52, 62, 71, 1), "#fff", { ink: true }); g.fillStyle = "#c9b8d6"; g.fillRect(-20, -26, 40, 38); drawStarShape(g, 0, -8, 10, COL.senape); g.restore(); }
    for (const m of rocks) drawRock(m);
    for (const c of caps) if (c.state === "free" || c.state === "tow") drawCap(c);
    for (const b of bullets) drawStarShape(g, b.x, b.y, 10, "#FFF3B0");
    if (!(invuln > 0 && Math.floor(t * 4) % 2)) drawShip();
    conf.draw(g);
    g.restore();
    const dpr = W / Math.max(1, canvas.clientWidth), cw = canvas.clientWidth, chh = canvas.clientHeight;
    if (flash > 0) { // capsula salvata: per un attimo l'icona regalo (fallback [S] del GDD: le foto aggiuntive non sono nel prototipo)
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = Math.min(1, flash * 2);
      drawPoly(g, tornRect(cw / 2 - 44, chh * 0.2 - 44, 88, 88, 63, 2), COL.carta); g.setTransform(dpr * 1.6, 0, 0, dpr * 1.6, cw / 2 * dpr, chh * 0.2 * dpr); drawGift(0, 0, 1); g.globalAlpha = 1;
    }
    if (banner) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = Math.min(1, banner.t * 2);
      g.font = '700 24px "Fraunces", serif'; const bw = g.measureText(banner.text).width + 32;
      drawPoly(g, tornRect(cw / 2 - bw / 2, chh * 0.36 - 24, bw, 48, 21, 2), COL.carta);
      g.fillStyle = COL.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(banner.text, cw / 2, chh * 0.36 + 1); g.textBaseline = "alphabetic"; g.globalAlpha = 1;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.8; g.fillStyle = pat; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    setDarkScene(false);
  }

  return {
    resize, update, draw,
    restart() { defeats = 0; startField(false); },
    skipWin() { done = true; api.win({ stars: 1, detail: `Prosegui comunque · capsule in salvo ${saved5}/${CAPS}`, skipped: true }); },
    destroy() { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); canvas.removeEventListener("pointerdown", pd); canvas.removeEventListener("pointermove", pm); canvas.removeEventListener("pointerup", pu); canvas.removeEventListener("pointercancel", pu); if (tgl) tgl.classList.add("hidden"); },
    _god(on = true) { god = on; },
    debug: () => ({ phase, ship: { ...ship }, shield, maxShield, need, saved, saved5, lost, reserves, nextCap, fieldT, popped, splits, cartGot, cart: !!cart,
      caps: caps.map(c => ({ state: c.state, x: Math.round(c.x), y: Math.round(c.y), lockT: c.lockT, towT: c.towT, reserve: c.reserve })),
      bulletsN: bullets.length, rocks: rocks.map(m => ({ size: m.size, x: Math.round(m.x), y: Math.round(m.y) })), boss: boss && { k: boss.k, hp: boss.hp, x: boss.x, y: boss.y }, done,
      headPx: Math.round(56 * SHIP_DRAW * scale / Math.min(2, window.devicePixelRatio || 1)), shipW: towing() ? SHIP_W * 1.5 : SHIP_W, speedK: towing() ? 0.65 : 1 }),
    _launchCap() { fieldT = Math.max(fieldT, CAP_AT[Math.min(nextCap, CAPS - 1)]); if (nextCap < CAPS) launchCap(false); },
    _shipUnderCap() { const c = caps.find(c => c.state === "free"); if (c) { c.y = Math.max(c.y, 200); ship.x = c.x; ship.y = c.y + 150; rocks = []; } },
    _finishTow() { const c = towing(); if (c) c.towT = TOW_T; },
    _saveCaps(n) { for (let i = 0; i < n; i++) { caps.push({ x: 0, y: 0, state: "saved", reserve: false }); saved++; saved5++; } nextCap = Math.max(nextCap, n); },
    _skipField() { nextCap = CAPS; caps = caps.filter(c => c.state === "saved"); rocks = []; },
    _bigRockAt(x, y) { addRock(x, y, 2, 0, 0); },
    _bulletAt(x, y) { bullets.push({ x, y }); },
    _clearRocks() { rocks = []; },
    _hitShip() { invuln = 0; hit(); },
    _hitWeak(n) { if (!boss) return; boss.y = 110; for (let i = 0; i < n && !done; i++) { const p = weakPos(boss.k); bullets.push({ x: p.x, y: p.y }); update(0.001); } },
    _setShip(x, y) { ship.x = x; if (y !== undefined) ship.y = y; },
    _weak() { return boss ? weakPos(boss.k) : null; },
    _getCart() { cart = { x: ship.x, y: ship.y, vy: 0 }; },
  };
}
