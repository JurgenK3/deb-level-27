// L5 «Pattuglia Cometa» — sparatutto spaziale verticale (motore T, 1ª versione). GDD §2.2.
// Testa del festeggiato nel casco trasparente della navetta. Si sparano stelline; le meteorine «scoppiano» in coriandoli.
import { COL, rng, tornRect, drawPoly, texturePattern, Confetti, drawStarShape } from "./paper.js";

const VW = 480, VH = 560;                    // campo logico verticale
const SHIP_W = 64, SHIP_H = 84, SHIP_Y = VH - 90;
const SHIELD = { passeggiata: Infinity, avventura: 5, sfida: 3 };
const WAVE_FORMATIONS = 10, FORM_GAP = 4.6;   // ≈ 46 s di formazioni per ondata + pausa: ≈ 2,5–3 min in Avventura
const TYPES = [["fila", "v", "zigzag", "colonne"], ["v", "zigzag", "fila", "colonne", "pioggia"], ["zigzag", "colonne", "pioggia", "v", "fila"]];

export function createLevel5(api) {
  const { canvas, head, mode } = api;
  const g = canvas.getContext("2d");
  const pat = texturePattern(g);
  const conf = new Confetti();
  const maxShield = SHIELD[mode.id];
  const dens = mode.id === "passeggiata" ? 0.5 : mode.id === "sfida" ? 1.2 : 1;
  let scale = 1, ox = 0, oy = 0, W = 0, H = 0;
  let ship, bullets, mets, pups, wave, waveT, formIdx, shield, invuln, t = 0, fireCd = 0, dbl = 0, banner = null, done = false, defeats = 0, shieldLost = 0;
  let spawned = 0, popped = 0, pupsTotal = 0, pupsGot = 0, station = null, waveStats = null;
  const keys = { left: false, right: false, up: false, down: false, fire: false };
  const autoKey = "mondo-di-nome-proto-v04-autofire";
  let autoFire = (() => { try { return localStorage.getItem(autoKey) === "1"; } catch { return false; } })();
  const stars = Array.from({ length: 70 }, (_, i) => { const r = rng(i + 5); return { x: r() * VW, y: r() * VH, s: 1 + r() * 2.5, v: 20 + r() * 50 }; });

  function startWave(n, keepStats) {
    wave = n; waveT = -2.5; formIdx = 0; mets = []; bullets = []; pups = [];
    ship = { x: VW / 2, y: SHIP_Y }; shield = maxShield; invuln = 1;
    if (!keepStats) waveStats = { spawned, popped, pupsTotal, pupsGot }; else ({ spawned, popped, pupsTotal, pupsGot } = waveStats);
    banner = { text: `Ondata ${n} di 3`, t: 2.5 };
  }
  function fullReset() { spawned = 0; popped = 0; pupsTotal = 0; pupsGot = 0; shieldLost = 0; station = null; done = false; startWave(1, false); }
  fullReset();

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = canvas.width = Math.round(canvas.clientWidth * dpr); H = canvas.height = Math.round(canvas.clientHeight * dpr);
    const top = 56 * dpr; // spazio per l'intestazione
    scale = Math.min((H - top) / VH, W / VW); ox = (W - VW * scale) / 2; oy = top + (H - top - VH * scale) / 2;
  }

  // formazioni di meteorine
  function spawnFormation(type, idx) {
    const r = rng(wave * 100 + idx), list = [];
    const sp = (60 + wave * 12) * (0.9 + r() * 0.2);
    if (type === "fila") for (let i = 0; i < 6; i++) list.push({ x: 60 + i * 72, y: -30, vy: sp });
    if (type === "v") for (let i = 0; i < 7; i++) list.push({ x: VW / 2 + (i - 3) * 52, y: -30 - Math.abs(i - 3) * 40, vy: sp });
    if (type === "zigzag") for (let i = 0; i < 6; i++) list.push({ x: VW / 2, y: -30 - i * 55, vy: sp, zig: { a: 150, f: 1.4, ph: i * 0.5, cx: 120 + r() * 240 } });
    if (type === "colonne") for (let i = 0; i < 8; i++) list.push({ x: i % 2 ? VW * 0.28 : VW * 0.72, y: -30 - Math.floor(i / 2) * 60, vy: sp * 1.1 });
    if (type === "pioggia") for (let i = 0; i < 8; i++) list.push({ x: 40 + r() * (VW - 80), y: -30 - r() * 260, vy: sp * (0.8 + r() * 0.6) });
    let out = list;
    if (dens < 1) out = list.filter((_, i) => i % 2 === 0);
    if (dens > 1) out = [...list, ...list.filter((_, i) => i % 4 === 1).map(m => ({ ...m, x: Math.min(VW - 30, m.x + 30), y: m.y - 30 }))];
    out.forEach((m, i) => {
      m.r = wave === 3 && i === 0 && type !== "pioggia" ? 26 : 18; m.hp = m.r > 20 ? 2 : 1; m.rot = r() * 6; m.spin = (r() - 0.5) * 2;
      m.vy *= mode.speed; m.alive = true; spawned++;
      // un potenziamento per ondata in più formazioni: doppio colpo o scudo extra (GDD §2.2)
      if (i === 0 && idx % 3 === 1) m.drop = idx % 2 ? "scudo" : "doppio";
    });
    mets.push(...out);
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
  function setAuto(on) { autoFire = on; try { localStorage.setItem(autoKey, on ? "1" : "0"); } catch {} if (tgl) tgl.textContent = `Fuoco automatico: ${on || api.isTouch() ? "sì" : "no"} (F)`; }
  if (tgl) { tgl.classList.remove("hidden"); tgl.onclick = () => setAuto(!autoFire); }
  setAuto(autoFire);
  // touch: si trascina il dito ovunque, la navetta segue con uno scarto verso l'alto (il dito non la copre); fuoco automatico
  let drag = null;
  const toField = e => { const rc = canvas.getBoundingClientRect(), dpr = canvas.width / rc.width; return { x: ((e.clientX - rc.left) * dpr - ox) / scale, y: ((e.clientY - rc.top) * dpr - oy) / scale }; };
  const pd = e => { if (e.pointerType === "mouse") return; drag = toField(e); drag.sx = ship.x; drag.sy = ship.y; try { canvas.setPointerCapture(e.pointerId); } catch {} };
  const pm = e => { if (!drag || e.pointerType === "mouse") return; const p = toField(e); drag.tx = drag.sx + (p.x - drag.x); drag.ty = drag.sy + (p.y - drag.y); };
  const pu = () => { drag = null; };
  canvas.addEventListener("pointerdown", pd); canvas.addEventListener("pointermove", pm); canvas.addEventListener("pointerup", pu); canvas.addEventListener("pointercancel", pu);

  function hit() {
    if (invuln > 0) return;
    invuln = 1.3; conf.burst(ship.x, ship.y, 16, ["#fff", COL.mare, COL.senape]);
    if (maxShield === Infinity) return; // Passeggiata: scudo infinito, solo un lampeggio
    shield--; shieldLost++;
    if (shield <= 0) {
      defeats++;
      api.defeat(defeats, () => { startWave(wave, true); api.resume(); }); // ripartenza dall'inizio dell'ondata in corso
    }
  }

  function update(dtReal) {
    if (done) return;
    const dt = Math.min(dtReal, 1 / 30);
    t += dt; invuln -= dt; fireCd -= dt; dbl -= dt; waveT += dt;
    if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
    for (const s of stars) { s.y += s.v * dt * mode.speed; if (s.y > VH) { s.y -= VH; } }
    // movimento
    const sp = 330;
    if (drag && drag.tx !== undefined) { ship.x += (drag.tx - ship.x) * Math.min(1, dt * 14); ship.y += (drag.ty - ship.y) * Math.min(1, dt * 14); }
    else { ship.x += ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * sp * dt; ship.y += ((keys.down ? 1 : 0) - (keys.up ? 1 : 0)) * sp * dt; }
    ship.x = Math.max(SHIP_W / 2, Math.min(VW - SHIP_W / 2, ship.x)); ship.y = Math.max(VH * 0.45, Math.min(VH - SHIP_H / 2, ship.y));
    // fuoco: Spazio, oppure automatico (sempre sul touch, opzionale da tastiera)
    if ((keys.fire || autoFire || api.isTouch()) && fireCd <= 0 && !station) {
      fireCd = 0.2;
      if (dbl > 0) bullets.push({ x: ship.x - 14, y: ship.y - 40 }, { x: ship.x + 14, y: ship.y - 40 }); else bullets.push({ x: ship.x, y: ship.y - 44 });
    }
    for (const b of bullets) b.y -= 720 * dt;
    bullets = bullets.filter(b => b.y > -20 && !b.dead);
    // ondate
    if (!station && formIdx < WAVE_FORMATIONS && waveT >= formIdx * FORM_GAP) { const ty = TYPES[wave - 1]; spawnFormation(ty[formIdx % ty.length], formIdx); formIdx++; }
    for (const m of mets) {
      if (!m.alive) continue;
      m.y += m.vy * dt; m.rot += m.spin * dt;
      if (m.zig) m.x = m.zig.cx + Math.sin((t + m.zig.ph) * m.zig.f) * m.zig.a * 0.6;
      if (m.y > VH + 40) { m.alive = false; continue; } // le meteorine che passano non fanno danni
      for (const b of bullets) if (!b.dead && Math.abs(b.x - m.x) < m.r + 6 && Math.abs(b.y - m.y) < m.r + 10) {
        b.dead = true; m.hp--;
        if (m.hp <= 0) { m.alive = false; popped++; conf.burst(m.x, m.y, 14, ["#fff", "#c9b6e4", COL.senape, COL.terracotta]); if (m.drop) { pups.push({ x: m.x, y: m.y, kind: m.drop }); pupsTotal++; } }
        break;
      }
      const hr = (mode.tolerance === "alta" ? 0.6 : mode.tolerance === "media" ? 0.75 : 0.9);
      if (m.alive && Math.abs(m.x - ship.x) < (m.r + SHIP_W * 0.35) * hr && Math.abs(m.y - ship.y) < (m.r + SHIP_H * 0.4) * hr) { m.alive = false; conf.burst(m.x, m.y, 10); hit(); }
    }
    mets = mets.filter(m => m.alive);
    for (const p of pups) {
      p.y += 110 * dt;
      if (Math.abs(p.x - ship.x) < 40 && Math.abs(p.y - ship.y) < 50) { p.got = true; pupsGot++; if (p.kind === "doppio") dbl = 12; else if (maxShield !== Infinity) shield = Math.min(maxShield + 1, shield + 1); conf.burst(p.x, p.y, 16, [COL.senape, "#fff"]); banner = { text: p.kind === "doppio" ? "Doppio colpo!" : "Scudo extra!", t: 1.2 }; }
    }
    pups = pups.filter(p => !p.got && p.y < VH + 30);
    // fine ondata: tutte le formazioni uscite e campo vuoto
    if (!station && formIdx >= WAVE_FORMATIONS && !mets.length && !pups.length) {
      if (wave < 3) startWave(wave + 1, false);
      else { station = { y: -160 }; banner = { text: "La stazione delle stelle!", t: 2 }; }
    }
    if (station) {
      station.y = Math.min(110, station.y + 120 * dt);
      if (station.y >= 110) {
        done = true;
        const pct = spawned ? popped / spawned : 1, allP = pupsTotal > 0 && pupsGot >= pupsTotal;
        const st = pct >= 0.8 ? (allP ? 3 : 2) : 1;
        api.win({ stars: st, detail: `Meteorine ${popped}/${spawned} · potenziamenti ${pupsGot}/${pupsTotal}` });
      }
    }
    conf.update(dt);
    api.hud(maxShield === Infinity ? "Scudo ∞" : "Scudo " + "◆".repeat(Math.max(0, shield)), `Ondata ${wave}/3 · Meteorine ${popped}/${spawned}`);
  }

  function drawMet(m) {
    g.save(); g.translate(m.x, m.y); g.rotate(m.rot);
    const pts = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rr = m.r * (0.85 + ((i * 37) % 7) / 25); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    drawPoly(g, pts, m.hp > 1 ? "#9b86c4" : "#c9b6e4", { lw: 3 });
    g.rotate(-m.rot);
    g.fillStyle = COL.ink; g.beginPath(); g.arc(-m.r * .3, -m.r * .1, 2.6, 0, 7); g.arc(m.r * .3, -m.r * .1, 2.6, 0, 7); g.fill();
    g.strokeStyle = COL.ink; g.lineWidth = 2; g.beginPath(); g.arc(0, m.r * .25, m.r * .25, 0.2, Math.PI - 0.2); g.stroke(); // sorrisetto: buffe, mai cattive
    g.fillStyle = "rgba(200,85,61,.35)"; g.beginPath(); g.arc(-m.r * .5, m.r * .2, 3.5, 0, 7); g.arc(m.r * .5, m.r * .2, 3.5, 0, 7); g.fill();
    g.restore();
  }
  function drawShip() {
    g.save(); g.translate(ship.x, ship.y);
    const fl = 10 + Math.sin(t * 30) * 4;
    drawPoly(g, [[-12, 34], [0, 34 + fl + 10], [12, 34]], COL.senape, { lw: 2, shadow: false });
    drawPoly(g, [[-30, 30], [-22, 4], [22, 4], [30, 30]], COL.terracotta); // alette
    drawPoly(g, [[-22, 36], [-28, -8], [0, -50], [28, -8], [22, 36]], COL.carta);
    g.fillStyle = COL.mare; g.fillRect(-18, 22, 36, 6);
    // casco trasparente con la testa (nessun bordo sulla testa: il vetro è disegnato attorno, separato)
    const hh = 56, hw = hh * 0.8;
    g.save(); g.beginPath(); g.ellipse(0, -10, 28, 33, 0, 0, 7); g.fillStyle = "rgba(207,227,234,.55)"; g.fill(); g.clip();
    g.drawImage(head, -hw / 2, -10 - hh / 2, hw, hh); g.restore();
    g.beginPath(); g.ellipse(0, -10, 28, 33, 0, 0, 7); g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.ellipse(-11, -26, 5, 10, -0.4, 0, 7); g.fillStyle = "rgba(255,255,255,.55)"; g.fill(); // riflesso del vetro
    g.restore();
  }

  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = "#2a2f4a"; g.fillRect(0, 0, W, H);
    g.setTransform(scale, 0, 0, scale, ox, oy);
    // campo: cielo notturno di cartoncino
    g.save(); g.beginPath(); g.rect(0, 0, VW, VH); g.clip();
    const sky = g.createLinearGradient(0, 0, 0, VH); sky.addColorStop(0, "#26304f"); sky.addColorStop(1, "#3b4a73"); g.fillStyle = sky; g.fillRect(0, 0, VW, VH);
    g.fillStyle = "#fffdf7"; for (const s of stars) { g.globalAlpha = 0.5 + s.s / 6; g.fillRect(s.x, s.y, s.s, s.s); } g.globalAlpha = 1;
    if (station) { // stazione delle stelle (traguardo)
      g.save(); g.translate(VW / 2, station.y);
      drawPoly(g, tornRect(-90, -30, 180, 60, 12, 3), "#e9e1d2");
      drawPoly(g, tornRect(-150, -12, 60, 24, 13, 2), COL.mare); drawPoly(g, tornRect(90, -12, 60, 24, 14, 2), COL.mare);
      drawStarShape(g, 0, -52, 22, COL.senape);
      g.fillStyle = COL.ink; g.font = '700 16px "Atkinson Hyperlegible", sans-serif'; g.textAlign = "center"; g.fillText("Stazione delle stelle", 0, 6);
      g.restore();
    }
    for (const m of mets) drawMet(m);
    for (const p of pups) { drawStarShape(g, p.x, p.y, 16, p.kind === "doppio" ? COL.senape : "#8fd0b0"); g.fillStyle = COL.ink; g.font = '700 13px "Atkinson Hyperlegible"'; g.textAlign = "center"; g.fillText(p.kind === "doppio" ? "×2" : "+1", p.x, p.y + 30); }
    for (const b of bullets) drawStarShape(g, b.x, b.y, 7, "#fff3b0");
    if (!(invuln > 0 && Math.floor(t * 6) % 2)) drawShip();
    conf.draw(g);
    if (banner) {
      g.fillStyle = COL.carta; g.globalAlpha = Math.min(1, banner.t * 2); drawPoly(g, tornRect(VW / 2 - 140, VH * 0.36, 280, 50, 21, 2), COL.carta);
      g.fillStyle = COL.ink; g.font = '700 24px "Fraunces", serif'; g.textAlign = "center"; g.fillText(banner.text, VW / 2, VH * 0.36 + 34); g.globalAlpha = 1;
    }
    g.restore();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.35; g.fillStyle = pat; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  }

  return {
    resize, update, draw,
    restart() { defeats = 0; fullReset(); },
    skipWin() { done = true; api.win({ stars: 1, detail: `Prosegui comunque · meteorine ${popped}/${spawned}`, skipped: true }); },
    destroy() { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); canvas.removeEventListener("pointerdown", pd); canvas.removeEventListener("pointermove", pm); canvas.removeEventListener("pointerup", pu); canvas.removeEventListener("pointercancel", pu); if (tgl) tgl.classList.add("hidden"); },
    debug: () => ({ ship: { ...ship }, wave, formIdx, mets: mets.length, bullets: bullets.length, shield, maxShield, spawned, popped, pupsTotal, pupsGot, station: !!station, autoFire, scale, ox, oy, t,
      headPx: Math.round(56 * scale / Math.min(2, window.devicePixelRatio || 1)) }),
    _skipToWave(n) { startWave(n, false); waveT = 0; },
    _endWave() { formIdx = WAVE_FORMATIONS; mets = []; pups = []; },
    _popAll() { for (const m of mets) { m.alive = false; popped++; } mets = []; },
    _spawnAtShip() { mets.push({ x: ship.x, y: ship.y - 10, vy: 0, r: 18, hp: 1, rot: 0, spin: 0, alive: true }); spawned++; },
  };
}
