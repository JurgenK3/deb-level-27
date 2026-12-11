/* PACINOTTI FIGHTERS - tappa 1 (prima versione giocabile)
   HTML5 Canvas + JavaScript puro, nessuna dipendenza esterna. */
(function () {
'use strict';

// ---------------------------------------------------------------- costanti
var LW = 384, LH = 216;           // risoluzione logica minima
var ARENA_W = 520;                // larghezza della palestra
var STEP = 1000 / 60;             // passo fisso 60 fps
var SPR_K = 0.5;                  // sprite a 2x -> scala logica
var GRAV = 0.27;
var PARAMS = new URLSearchParams(location.search);
var AUTO = PARAMS.get('auto') === '1';           // CPU contro CPU (test)
var SPEED = Math.max(1, Math.min(20, +PARAMS.get('speed') || 1));

var LEVELS = [
  { name: 'FACILE',    think: 30, block: 0.15, aggr: 0.35, spc: 0.10, sup: 0.35, react: 26 },
  { name: 'MEDIO',     think: 16, block: 0.45, aggr: 0.55, spc: 0.22, sup: 0.75, react: 14 },
  { name: 'DIFFICILE', think: 8,  block: 0.75, aggr: 0.75, spc: 0.30, sup: 1.00, react: 6 }
];

var CHARS = [
  { id: 'jurgi', name: 'JURGI', num: 8, full: 'Jurgen Kozdhima', tag: 'CAPITANO', skill: 'Tiratore ad arco',
    st: { vel: 3, pot: 3, por: 5, res: 2 }, jersey: '#f4f4f4', trim: '#2a4fbf', skin: '#c98b5a', hair: '#2a1a10',
    mv: { atk: 'Braccio Lungo', spc: 'Parabola Alta', fwd: 'Parabola Tesa', sup: 'Tutto a Canestro' } },
  { id: 'brollo', name: 'BROLLO', num: 30, full: 'Alberto Brollo', tag: 'VETERANO', skill: 'Esperienza',
    st: { vel: 2, pot: 3, por: 4, res: 4 }, jersey: '#f4f4f4', trim: '#2a4fbf', skin: '#e0a87a', hair: '#8a5a30',
    mv: { atk: 'Colpo Esperto', spc: 'Esperienza', fwd: 'Passaggio del Veterano', sup: 'Lezioni del Vecchio' } },
  { id: 'ab', name: 'AB', num: 9, full: 'Abdoul Seck', tag: 'VELOCISTA', skill: 'Velocista potente',
    st: { vel: 5, pot: 4, por: 2, res: 2 }, jersey: '#f4f4f4', trim: '#2fa84f', skin: '#5a3420', hair: '#120a06',
    mv: { atk: 'Colpo Rapido', spc: 'Contropiede Fulmine', air: 'Schiacciata Potente', sup: 'Velocità e Potenza' } },
  { id: 'sponchia', name: 'SPONCHIA', num: 77, full: 'Alessandro Sponchia', tag: 'DIFENSORE', skill: 'Difensore e rimbalzista',
    st: { vel: 3, pot: 3, por: 4, res: 3 }, jersey: '#f4f4f4', trim: '#2fa84f', skin: '#e3a476', hair: '#4a2a14',
    mv: { atk: 'Braccia Lunghe', spc: 'Muro Difensivo', air: 'Rimbalzo', sup: 'Stoppata e Rimbalzo' } },
  { id: 'bozzo', name: 'BOZZO', num: 91, full: 'Sean Bozzo', tag: 'VETERANO', skill: 'Esperienza e fisico',
    st: { vel: 2, pot: 4, por: 3, res: 4 }, jersey: '#f4f4f4', trim: '#2a4fbf', skin: '#e0a87a', hair: '#3a2a1a',
    mv: { atk: 'Colpo Solido', spc: 'Fisico in Area', fwd: 'Esperienza in Area', sup: 'Il Vecchio Leone' } }
];
CHARS.forEach(function (c) {
  c.hp = 100 + c.st.res * 10;
  c.speed = 0.9 + c.st.vel * 0.25;
  c.reach = 24 + c.st.por * 5;
  c.dmgK = 0.85 + c.st.pot * 0.06;
});

// ---------------------------------------------------------------- canvas
var cv = document.getElementById('gioco');
var ctx = cv.getContext('2d');
var DPR = 1, CW = 0, CH = 0, S = 1, VW = LW, VH = LH, OX = 0, OY = 0, GROUND = 196;
var safe = { l: 0, r: 0, t: 0, b: 0 };
var isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
var portrait = false;

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 3);
  CW = window.innerWidth; CH = window.innerHeight;
  cv.width = Math.round(CW * DPR); cv.height = Math.round(CH * DPR);
  cv.style.width = CW + 'px'; cv.style.height = CH + 'px';
  S = Math.min(cv.width / LW, cv.height / LH);
  VW = cv.width / S; VH = cv.height / S;
  GROUND = VH - 20;
  var cs = getComputedStyle(document.getElementById('safe'));
  safe = { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0,
           b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
  portrait = isTouch && CH > CW;
  document.getElementById('ruota').style.display = portrait ? 'flex' : 'none';
  layoutControls();
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', function () { setTimeout(resize, 200); });

// ---------------------------------------------------------------- sprite
var SPR = {};   // id -> {img, white, frames, ready}
function makeWhite(img, w, h) {
  var c = document.createElement('canvas'); c.width = w; c.height = h;
  var x = c.getContext('2d'); x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  return c;
}
// segnaposto: figura pixel con colori della maglia e numero (se mancano gli sprite)
function makePlaceholder(c) {
  var poses = ['idle', 'walk', 'attack', 'special', 'hit', 'ko'];
  var FW = 96, FH = 176, can = document.createElement('canvas');
  can.width = FW * 6; can.height = FH;
  var g = can.getContext('2d'), frames = {};
  function R(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x * 2, y * 2, w * 2, h * 2); }
  poses.forEach(function (p, i) {
    g.save(); g.translate(i * FW, 0);
    if (p === 'ko') {
      R(4, 76, 40, 10, c.jersey); R(4, 76, 40, 2, c.trim); R(36, 74, 10, 10, c.skin); R(40, 72, 7, 4, c.hair);
      R(0, 80, 6, 6, '#2a4fbf');
    } else {
      var lean = p === 'attack' ? 3 : p === 'hit' ? -3 : 0;
      var lx = p === 'walk' ? -5 : 0, rx = p === 'walk' ? 5 : 0;
      R(16 + lx, 56, 6, 26, c.skin); R(26 + rx, 56, 6, 26, c.skin);        // gambe
      R(14 + lx, 82, 9, 5, '#2a4fbf'); R(25 + rx, 82, 9, 5, '#2a4fbf');    // scarpe
      R(13 + lean, 44, 22, 14, c.jersey); R(13 + lean, 56, 22, 2, c.trim);  // pantaloncini
      R(14 + lean, 20, 20, 26, c.jersey); R(14 + lean, 20, 20, 2, c.trim);  // canotta
      g.fillStyle = c.trim; g.font = 'bold 18px monospace'; g.textAlign = 'center';
      g.fillText(String(c.num), (24 + lean) * 2, 40 * 2);
      R(18 + lean, 6, 12, 14, c.skin); R(18 + lean, 4, 12, 5, c.hair); R(27 + lean, 11, 2, 2, '#000'); // testa
      if (p === 'attack') { R(34 + lean, 24, 14, 5, c.skin); R(46 + lean, 23, 4, 7, c.skin); }
      else if (p === 'special') { R(32 + lean, 12, 5, 14, c.skin); R(31 + lean, 8, 7, 5, c.skin); }
      else { R(9 + lean, 22, 5, 18, c.skin); R(34 + lean, 22, 5, 18, c.skin); R(34 + lean, 38, 6, 5, c.skin); }
    }
    g.restore();
    frames[p] = { x: i * FW, y: 0, w: FW, h: FH, ax: 48 };
  });
  return { img: can, white: makeWhite(can, can.width, can.height), frames: frames, ready: true, placeholder: true };
}
function loadSprites() {
  var data = window.PF_SPRITES || {};
  CHARS.forEach(function (c) {
    var d = data[c.id];
    SPR[c.id] = makePlaceholder(c);
    if (!d) return;
    var img = new Image();
    img.onload = function () {
      SPR[c.id] = { img: img, white: makeWhite(img, img.width, img.height), frames: d.frames, ready: true };
    };
    img.onerror = function () { console.warn('Sprite mancante per ' + c.id + ', uso il segnaposto'); };
    img.src = d.src;
  });
}

// ---------------------------------------------------------------- arena (pixel art disegnata a mano)
var BG = null, BGH = 260;
function buildArena() {
  var c = document.createElement('canvas'); c.width = ARENA_W; c.height = BGH;
  var g = c.getContext('2d');
  function R(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); }
  var rnd = mulberry(7);
  var floorY = BGH - 62; // inizio parquet
  // parete
  R(0, 0, ARENA_W, floorY, '#26305a');
  for (var y = 0; y < 70; y += 8) for (var x = (y / 8) % 2 ? 0 : 12; x < ARENA_W; x += 24) R(x, y, 23, 7, '#2c3768');
  // finestre alte
  for (x = 30; x < ARENA_W; x += 90) { R(x, 10, 50, 22, '#1a2142'); R(x + 2, 12, 46, 18, '#5d7fc0'); R(x + 24, 12, 2, 18, '#1a2142'); R(x + 2, 20, 46, 2, '#1a2142'); }
  // tabellone
  var SBX = ARENA_W * 0.22; R(SBX - 40, 38, 80, 26, '#111'); R(SBX - 38, 40, 76, 22, '#1d1d1d');
  g.fillStyle = '#ff4030'; g.font = 'bold 12px monospace'; g.textAlign = 'center';
  g.fillText('CASA  OSPITI', SBX, 50); g.fillStyle = '#ffd23f'; g.fillText('88 : 88', SBX, 60);
  // striscione
  R(30, 74, ARENA_W - 60, 14, '#f4f4f4'); R(30, 74, ARENA_W - 60, 2, '#2a4fbf'); R(30, 86, ARENA_W - 60, 2, '#2fa84f');
  g.fillStyle = '#2a4fbf'; g.font = 'bold 11px monospace';
  g.fillText('PACINOTTI  MESTRE  -  FORZA  RAGAZZI  -  PACINOTTI  MESTRE', ARENA_W / 2, 85);
  // tribuna: gradoni con pubblico
  var tTop = 94, rows = 5, rh = (floorY - 8 - tTop) / rows;
  for (var r = 0; r < rows; r++) {
    var yy = tTop + r * rh;
    R(0, yy + rh - 4, ARENA_W, 4, r % 2 ? '#4a4f6e' : '#55607f');
    R(0, yy, ARENA_W, rh - 4, '#353c5e');
    for (x = 4 + (r % 2) * 6; x < ARENA_W - 6; x += 12) {
      if (rnd() < 0.25) continue;
      var shirt = ['#c0392b', '#2a4fbf', '#f4f4f4', '#2fa84f', '#e67e22', '#8e44ad', '#ffd23f'][(rnd() * 7) | 0];
      var skin = ['#e3a476', '#c98b5a', '#7a4a2a', '#f0c090'][(rnd() * 4) | 0];
      R(x, yy + rh - 13, 8, 9, shirt); R(x + 2, yy + rh - 19, 5, 6, skin); R(x + 2, yy + rh - 20, 5, 2, '#2a1a10');
    }
  }
  R(0, floorY - 8, ARENA_W, 8, '#1b2040'); // balaustra
  for (x = 0; x < ARENA_W; x += 40) R(x, floorY - 8, 2, 8, '#3b4270');
  // parquet
  for (y = floorY; y < BGH; y += 4) {
    for (x = ((y - floorY) / 4 % 2) * 18; x < ARENA_W; x += 36) {
      var t = rnd();
      R(x, y, 35, 3, t < 0.33 ? '#c98a4b' : t < 0.66 ? '#d4955a' : '#bf8044');
      R(x + 35, y, 1, 4, '#9a6532');
    }
    R(0, y + 3, ARENA_W, 1, '#a86e38');
  }
  // linee del campo
  R(0, floorY + 6, ARENA_W, 2, '#f4f4f4');
  R(ARENA_W / 2 - 1, floorY + 6, 2, BGH - floorY, '#f4f4f4');
  g.strokeStyle = '#f4f4f4'; g.lineWidth = 2;
  g.beginPath(); g.ellipse(ARENA_W / 2, floorY + 30, 40, 14, 0, 0, Math.PI * 2); g.stroke();
  // area pitturata sotto canestro (destra e sinistra)
  [[ARENA_W - 70, 70], [0, 70]].forEach(function (k) {
    g.fillStyle = 'rgba(42,79,191,0.55)'; g.fillRect(k[0], floorY + 8, k[1], BGH - floorY - 8);
    g.strokeRect(k[0] + 1, floorY + 8, k[1] - 2, BGH - floorY - 10);
  });
  // canestri
  function hoop(x, side) {
    var poleX = side > 0 ? x + 34 : x - 38;
    R(poleX, 60, 6, floorY + 20 - 60, '#30364f'); R(poleX - 6, floorY + 14, 18, 8, '#1b1f33');
    var bx = side > 0 ? x + 6 : x - 40;
    R(side > 0 ? x + 12 : x - 34, 66, 24, 6, '#30364f');
    R(bx, 40, 6, 46, '#e8eef8'); R(bx + 1, 41, 4, 44, '#cfd9ea'); // tabellone di profilo
    var rx = side > 0 ? x - 18 : x - 6;
    R(rx, 74, 24, 3, '#e8571e'); // ferro
    for (var i = 0; i < 6; i++) R(rx + 2 + i * 4, 77, 1, 12 - Math.abs(i - 2.5) * 2, '#f4f4f4'); // retina
    R(rx + 3, 82, 18, 1, '#ddd');
  }
  hoop(ARENA_W - 30, 1); hoop(30, -1);
  BG = c;
}
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------------------------------------------------------------- input
function newInput() { return { left: 0, right: 0, up: 0, down: 0, atk: 0, spc: 0, sup: 0, p: { atk: 0, spc: 0, sup: 0 } }; }
var keyIn = newInput(), touchIn = newInput(), cpuIn = [newInput(), newInput()];
var KEYMAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  KeyA: 'atk', KeyZ: 'atk', KeyJ: 'atk', KeyS: 'spc', KeyX: 'spc', KeyK: 'spc', KeyD: 'sup', KeyC: 'sup', KeyL: 'sup' };
var menuKey = null;
window.addEventListener('keydown', function (e) {
  var k = KEYMAP[e.code];
  if (k) { keyIn[k] = 1; e.preventDefault(); }
  if (!e.repeat) menuKey = e.code;
});
window.addEventListener('keyup', function (e) { var k = KEYMAP[e.code]; if (k) keyIn[k] = 0; });
window.addEventListener('blur', function () { for (var k in KEYMAP) keyIn[KEYMAP[k]] = 0; });

// controlli touch (coordinate in px CSS)
var CTRL = { pad: { x: 0, y: 0, r: 0 }, btn: [] };
function layoutControls() {
  var m = 10;
  var px = safe.l + m + 100, py = CH - safe.b - m - 92;
  CTRL.pad = { x: px, y: py, a: 64, gap: 6 };
  var bx = CW - safe.r - m, by = CH - safe.b - m;
  CTRL.btn = [
    { id: 'atk', label: 'ATTACCO', x: bx - 170, y: by - 52, r: 42, col: '#e74c3c' },
    { id: 'spc', label: 'SPECIALE', x: bx - 62, y: by - 92, r: 42, col: '#2a7fff' },
    { id: 'sup', label: 'SUPER', x: bx - 140, y: by - 160, r: 34, col: '#ffb000' }
  ];
}
var pointers = {}; // pointerId -> 'pad' | id pulsante | 'menu'
function padDir(x, y) {
  var dx = x - CTRL.pad.x, dy = y - CTRL.pad.y;
  touchIn.left = dx < -20 ? 1 : 0; touchIn.right = dx > 20 ? 1 : 0;
  touchIn.up = dy < -26 ? 1 : 0; touchIn.down = dy > 26 ? 1 : 0;
}
function recomputeTouch() {
  touchIn.left = touchIn.right = touchIn.up = touchIn.down = 0;
  touchIn.atk = touchIn.spc = touchIn.sup = 0;
  for (var id in pointers) {
    var p = pointers[id];
    if (p.kind === 'pad') {
      var dx = p.x - CTRL.pad.x, dy = p.y - CTRL.pad.y;
      if (dx < -20) touchIn.left = 1; if (dx > 20) touchIn.right = 1;
      if (dy < -26) touchIn.up = 1; if (dy > 26) touchIn.down = 1;
    } else if (p.kind !== 'menu') touchIn[p.kind] = 1;
  }
}
function controlsActive() { return isTouch && game.screen === 'fight'; }
cv.addEventListener('pointerdown', function (e) {
  e.preventDefault();
  if (e.pointerType === 'touch') isTouch = true;
  tapped = true;
  var x = e.clientX, y = e.clientY, kind = null;
  if (controlsActive()) {
    var dp = CTRL.pad, d = Math.hypot(x - dp.x, y - dp.y);
    if (d < dp.a * 1.9 && x < CW / 2) kind = 'pad';
    for (var i = 0; i < CTRL.btn.length && !kind; i++) {
      var b = CTRL.btn[i];
      if (Math.hypot(x - b.x, y - b.y) < b.r + 12) kind = b.id;
    }
    if (!kind) return; // tocchi al centro ignorati durante lo scontro
  } else {
    kind = 'menu';
    menuTap((x * DPR - 0) / S, (y * DPR) / S);
  }
  pointers[e.pointerId] = { kind: kind, x: x, y: y };
  try { cv.setPointerCapture(e.pointerId); } catch (err) {}
  recomputeTouch();
}, { passive: false });
cv.addEventListener('pointermove', function (e) {
  var p = pointers[e.pointerId]; if (!p) return;
  p.x = e.clientX; p.y = e.clientY; recomputeTouch();
});
function release(e) { delete pointers[e.pointerId]; recomputeTouch(); }
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, release); });
['touchstart', 'touchmove', 'touchend', 'gesturestart', 'dblclick', 'contextmenu'].forEach(function (n) {
  document.addEventListener(n, function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
});
document.addEventListener('visibilitychange', function () { pointers = {}; recomputeTouch(); });

var tapped = false;
function vibe(ms) { if (isTouch && tapped && !AUTO && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

// ---------------------------------------------------------------- stato di gioco
var game = {
  screen: 'title', level: 1, sel: 0, p1: 0, p2: 1, t: 0,
  fighters: [], projs: [], fx: [], round: 1, wins: [0, 0], timer: 99, phase: 'intro', phaseT: 0,
  hitstop: 0, shake: 0, cam: 0, banner: null, superFreeze: 0, result: null, menuSel: 0, matches: 0
};
window.PF = { game: game, touchIn: touchIn, keyIn: keyIn, CHARS: CHARS, errors: [] };

function makeFighter(ci, side) {
  var c = CHARS[ci];
  return { c: c, side: side, x: side === 0 ? ARENA_W / 2 - 70 : ARENA_W / 2 + 70, y: 0, vx: 0, vy: 0,
    dir: side === 0 ? 1 : -1, hp: c.hp, meter: 0, state: 'idle', t: 0, mv: null, stun: 0, kb: 0,
    flash: 0, invul: 0, buf: { atk: 0, spc: 0, sup: 0 }, prev: { atk: 0, spc: 0, sup: 0 }, crouch: false,
    lastHitT: 0, hitsTaken: 0, ai: { hold: newInput(), holdT: 0, thinkT: 0, blockT: 0, hist: [] } };
}

function startMatch() {
  game.wins = [0, 0]; game.round = 1; game.matches++;
  startRound();
  game.screen = 'fight';
}
function startRound() {
  game.fighters = [makeFighter(game.p1, 0), makeFighter(game.p2, 1)];
  game.projs = []; game.fx = []; game.timer = 99; game.phase = 'intro'; game.phaseT = 0;
  game.hitstop = 0; game.superFreeze = 0; game.banner = null; game.tick = 0;
}

// ---------------------------------------------------------------- mosse
function fwdHeld(f, inp) { return f.dir > 0 ? inp.right : inp.left; }
function backHeld(f, inp) { return f.dir > 0 ? inp.left : inp.right; }
function other(f) { return game.fighters[1 - f.side]; }

function doMove(f, mv) { f.state = 'move'; f.mv = mv; f.t = 0; mv.hit = false; }

function attackMove(f, low, air) {
  var c = f.c, fast = c.st.vel >= 5;
  return { name: '', pose: 'attack', dur: air ? 999 : (fast ? 18 : 22), air: air,
    upd: function (f, t) {
      var su = fast ? 4 : 6;
      if (t >= su && t < su + 5) hitbox(f, { x0: 4, x1: c.reach, y0: low ? 4 : (air ? 10 : 40), y1: low ? 30 : (air ? 50 : 70),
        dmg: 7, stun: 14, kb: 2.2, low: low });
      if (air && f.y <= 0) endMove(f);
    } };
}
function proj(f, o) {
  var p = { owner: f.side, x: f.x + f.dir * 22, y: o.y || 52, vx: o.vx * f.dir, vy: o.vy || 0, g: o.g || 0,
    dmg: o.dmg, r: o.r || 5, life: o.life || 160, kind: o.kind || 'ball', home: o.home || 0, arc: !!o.arc,
    unblock: !!o.unblock, kd: !!o.kd, name: o.name };
  game.projs.push(p); return p;
}
function arcTo(f, target, T, yStart, yEnd) {
  // vx, vy per cadere sul bersaglio dopo T frame
  var g = 0.2, vx = (target - (f.x + f.dir * 22)) / T;
  var vy = ((yEnd - yStart) - 0.5 * -g * T * T) / T; // altitudine: y cresce verso l'alto
  return { vx: vx * f.dir, vy: vy, g: g };
}
var SPECIALS = {
  jurgi: {
    spc: function (f, inp) {
      if (f.y > 0) return null;
      if (fwdHeld(f, inp)) return { name: 'PARABOLA TESA', pose: 'special', dur: 30, upd: function (f, t) {
        if (t === 9) proj(f, { vx: 5.2, y: 56, dmg: 9, name: 'tesa' }); } };
      return { name: 'PARABOLA ALTA', pose: 'special', dur: 34, upd: function (f, t) {
        if (t === 10) { var o = other(f), a = arcTo(f, o.x, 46, 64, 40);
          proj(f, { vx: a.vx, vy: a.vy, g: a.g, y: 64, dmg: 11, arc: true, name: 'alta' }); } } };
    },
    sup: function (f) {
      return { name: 'TUTTO A CANESTRO', pose: 'special', dur: 64, upd: function (f, t) {
        if (t === 8 || t === 22 || t === 36) { var o = other(f), i = (t - 8) / 14, T = 40 - i * 4;
          var a = arcTo(f, o.x + (i === 2 ? 0 : (i ? 16 : -16) * f.dir), T, 64, 40);
          proj(f, { vx: a.vx, vy: a.vy, g: a.g, y: 64, dmg: i === 2 ? 16 : 10, arc: true, home: i === 2 ? 1 : 0,
            unblock: i === 2, kd: i === 2, r: 6, name: 'super' }); } } };
    }
  },
  brollo: {
    spc: function (f, inp) {
      if (f.y > 0) return null;
      if (fwdHeld(f, inp)) return { name: 'PASSAGGIO DEL VETERANO', pose: 'attack', dur: 32, upd: function (f, t) {
        if (t === 10) proj(f, { vx: 2.4, y: 50, dmg: 10, home: 0.06, life: 200, kind: 'pass', name: 'pass' }); } };
      return { name: 'ESPERIENZA', pose: 'special', dur: 34, counter: [3, 26], upd: function (f, t) {} };
    },
    sup: function (f) {
      return { name: 'LEZIONI DEL VECCHIO', pose: 'attack', dur: 70, upd: function (f, t) {
        if (t === 8 || t === 18 || t === 28) proj(f, { vx: 3, y: 46 + (t % 20), dmg: 7, home: 0.12, life: 200, kind: 'pass', name: 'pass' });
        if (t === 44) { var o = other(f), a = arcTo(f, o.x, 30, 64, 40);
          proj(f, { vx: a.vx, vy: a.vy, g: a.g, y: 64, dmg: 14, arc: true, home: 1, kd: true, r: 6, name: 'tiro' }); }
      } };
    }
  },
  ab: {
    spc: function (f, inp) {
      if (f.y > 0) return { name: 'SCHIACCIATA POTENTE', pose: 'special', dur: 999, air: true, upd: function (f, t) {
        if (t < 6) { f.vx = 0; f.vy = 0.5; } else { f.vx = 3 * f.dir; f.vy = -7; }
        if (t >= 6) hitbox(f, { x0: -6, x1: 30, y0: -4, y1: 50, dmg: 13, stun: 22, kb: 3, kd: true });
        if (t >= 6 && f.y <= 0) { game.shake = 6; endMove(f, 10); } } };
      return { name: 'CONTROPIEDE FULMINE', pose: 'special', dur: 34, upd: function (f, t) {
        if (t >= 6 && t < 22 && !f.mv.hit) { f.vx = 7 * f.dir; trail(f);
          hitbox(f, { x0: 0, x1: 30, y0: 10, y1: 70, dmg: 12, stun: 20, kb: 3.5, chip: 1 }); }
        else f.vx *= 0.7; } };
    },
    sup: function (f) {
      return { name: 'VELOCITÀ E POTENZA', pose: 'special', dur: 70, armor: true, upd: function (f, t) {
        var mv = f.mv;
        if (!mv.lock) {
          if (t >= 8 && t < 44) { f.vx = 8.5 * f.dir; trail(f);
            hitbox(f, { x0: 0, x1: 32, y0: 0, y1: 72, dmg: 6, stun: 60, kb: 0, chip: 1, onHit: function () { mv.lock = t; } }); }
          else f.vx *= 0.7;
        } else {
          var o = other(f), k = t - mv.lock; f.vx = 0;
          if (k === 4) { f.vy = 6; f.y = 1; }
          if (k > 4 && f.y > 0) { o.x += (f.x + f.dir * 20 - o.x) * 0.3; }
          if (k > 12 && f.y <= 0 && !mv.dunk) { mv.dunk = true; game.shake = 12; vibe(60);
            damage(f, o, { dmg: 26, stun: 30, kb: 4, kd: true, unblock: true }, true); mv.end = t + 14; }
          if (mv.end && t >= mv.end) endMove(f);
        } } };
    }
  },
  bozzo: {
    spc: function (f, inp) {
      if (f.y > 0) return null;
      if (fwdHeld(f, inp)) return { name: 'ESPERIENZA IN AREA', pose: 'attack', dur: 34, upd: function (f, t) {
        if (t < 12) f.vx = 2.6 * f.dir; else f.vx *= 0.6;
        if (t >= 12 && t < 18) hitbox(f, { x0: 0, x1: 40, y0: 30, y1: 80, dmg: 13, stun: 22, kb: 3, kd: true }); } };
      // Fisico in Area: zona attorno a lui che spinge via e colpisce chi si avvicina
      return { name: 'FISICO IN AREA', pose: 'special', dur: 44, aura: [4, 38], upd: function (f, t) {
        f.vx = 0; if (t < 4 || t > 38) return;
        var o = other(f), d = o.x - f.x;
        if (Math.abs(d) < 48 && Math.abs(o.y - f.y) < 70 && o.state !== 'ko' && o.state !== 'down') {
          o.x += (d >= 0 ? 1 : -1) * 3.2;
          if (!f.mv.hit && !o.invul) { f.mv.hit = true; damage(f, o, { dmg: 8, stun: 16, kb: 4, chip: 1 }, false); }
        } } };
    },
    sup: function (f) {
      return { name: 'IL VECCHIO LEONE', pose: 'special', dur: 76, armor: true, upd: function (f, t) {
        var mv = f.mv, k = [[8, 16], [22, 30], [36, 44]];
        for (var i = 0; i < 3; i++) if (t === k[i][0]) mv.hit = false;   // tre spallate
        if (t < 46) { f.vx = 3.4 * f.dir; if (t % 14 < 9) trail(f);
          for (i = 0; i < 3; i++) if (t >= k[i][0] && t < k[i][1]) hitbox(f, { x0: 0, x1: 30, y0: 20, y1: 80, dmg: 6, stun: 26, kb: 0.6, chip: 1 }); }
        else f.vx *= 0.6;
        if (t === 50) { mv.hit = false; f.vy = 4; f.y = 1; }
        if (t > 50 && t < 66) hitbox(f, { x0: -4, x1: 38, y0: 0, y1: 90, dmg: 16, stun: 30, kb: 4, kd: true, unblock: true,
          onHit: function () { game.shake = 12; vibe(60); } });
      } };
    }
  },
  sponchia: {
    spc: function (f, inp) {
      if (f.y > 0) return { name: 'RIMBALZO', pose: 'special', dur: 999, air: true, upd: function (f, t) {
        if (t < 8) { f.vy = 1; f.vx *= 0.8; if (t < 8) hitbox(f, { x0: 0, x1: 34, y0: 40, y1: 90, dmg: 9, stun: 18, kb: 1, kd: false }); }
        else { f.vy = -8; hitbox(f, { x0: 0, x1: 34, y0: -10, y1: 50, dmg: 11, stun: 20, kb: 2, kd: true }); }
        if (t >= 8 && f.y <= 0) { game.shake = 5; endMove(f, 10); } } };
      return { name: 'MURO DIFENSIVO', pose: 'special', dur: 36, reflect: [3, 30], upd: function (f, t) {
        if (t > 4 && t < 12) hitbox(f, { x0: 4, x1: 30, y0: 40, y1: 90, dmg: 6, stun: 14, kb: 2 }); } };
    },
    sup: function (f) {
      return { name: 'STOPPATA E RIMBALZO', pose: 'special', dur: 80, armor: true, reflect: [0, 24], upd: function (f, t) {
        var mv = f.mv;
        if (t < 24) { f.vx = 0; return; }
        if (!mv.hit && t < 52) { f.vx = 6.5 * f.dir; trail(f);
          hitbox(f, { x0: 0, x1: 34, y0: 0, y1: 80, dmg: 28, stun: 34, kb: 4.5, kd: true, unblock: true }); }
        else { f.vx *= 0.75; if (mv.hit && !mv.dunked) { mv.dunked = true; game.shake = 12; vibe(60); } }
      } };
    }
  }
};

function endMove(f, recover) {
  f.mv = null; f.state = recover ? 'land' : (f.y > 0 ? 'jump' : 'idle'); f.t = 0; f.stun = recover || 0;
  if (f.y <= 0) { f.vy = 0; if (recover) f.kb = 0; }
}

function trail(f) { if (game.tick % 2 === 0) game.fx.push({ k: 'trail', x: f.x, y: f.y, dir: f.dir, id: f.c.id, pose: 'special', life: 10, t: 0 }); }

function hurt(f) {
  var h = f.crouch ? 56 : 82;
  if (f.state === 'move' && f.mv.pose === 'ko') h = 20;
  return { x0: f.x - 14, x1: f.x + 14, y0: f.y, y1: f.y + h };
}
function hitbox(f, h) {
  if (f.mv && f.mv.hit) return;
  var o = other(f), hx0 = f.dir > 0 ? f.x + h.x0 : f.x - h.x1, hx1 = f.dir > 0 ? f.x + h.x1 : f.x - h.x0;
  var hb = hurt(o);
  if (hx1 < hb.x0 || hx0 > hb.x1 || f.y + h.y1 < hb.y0 || f.y + h.y0 > hb.y1) return;
  if (o.invul || o.state === 'ko' || o.state === 'down') return;
  if (f.mv) f.mv.hit = true;
  damage(f, o, h, false);
}
function counterActive(o) { return o.state === 'move' && o.mv.counter && o.t >= o.mv.counter[0] && o.t <= o.mv.counter[1]; }
function damage(att, o, h, isProj) {
  // Esperienza di Brollo: para e contrattacca
  if (counterActive(o) && !h.unblock) {
    o.mv = { name: 'ESPERIENZA!', pose: 'attack', dur: 26, upd: function (f, t) {
      if (t === 6) { var e = other(f);
        if (Math.abs(e.x - f.x) < 80) { e.state = 'idle'; e.mv = null;
          damage(f, e, { dmg: 13, stun: 22, kb: 4, unblock: true }, false); f.x += (e.x - f.x) * 0.3; }
        else proj(f, { vx: 6, y: 50, dmg: 10, kind: 'pass', name: 'pass' }); } } };
    o.t = 0; o.mv.hit = false; showName(o, 'ESPERIENZA!');
    spark(o.x + o.dir * 14, o.y + 50, '#7fd3ff'); game.hitstop = 8; o.meter = Math.min(100, o.meter + 8);
    return;
  }
  var dmg = Math.round(h.dmg * att.c.dmgK);
  var blocking = o.y <= 0 && !h.unblock && backHeld(o, inputOf(o)) &&
    (o.state === 'idle' || o.state === 'walk' || o.state === 'crouch' || o.state === 'block');
  if (blocking) {
    var chip = h.chip || isProj ? Math.max(1, Math.round(dmg * 0.15)) : 0;
    o.hp = Math.max(1, o.hp - chip); o.state = 'block'; o.t = 0; o.stun = 12; o.kb = -o.dir * 2;
    att.meter = Math.min(100, att.meter + 3); o.meter = Math.min(100, o.meter + 2);
    spark(o.x + o.dir * 12, o.y + 50, '#9fd8ff'); game.hitstop = 3;
    return;
  }
  var armored = o.state === 'move' && o.mv.armor;
  o.hp = Math.max(0, o.hp - (armored ? Math.round(dmg * 0.5) : dmg));
  o.flash = 6; o.hitsTaken++;
  att.meter = Math.min(100, att.meter + dmg * 0.9); o.meter = Math.min(100, o.meter + dmg * 0.6);
  spark(o.x - o.dir * 2, o.y + 48, '#fff2a0');
  game.hitstop = h.kd ? 8 : 5; if (h.kd) { game.shake = Math.max(game.shake, 6); vibe(40); } else vibe(15);
  if (h.onHit) h.onHit();
  if (o.hp <= 0) { o.state = 'ko'; o.t = 0; o.mv = null; o.vy = 4; o.vx = -o.dir * 2.5; o.y = Math.max(o.y, 1); vibe(120); return; }
  if (armored) return;
  if (h.kd || o.y > 0) { o.state = 'down'; o.t = 0; o.mv = null; o.vy = 3.5; o.vx = -o.dir * 2.2; o.y = Math.max(o.y, 1); return; }
  o.state = 'hit'; o.t = 0; o.mv = null; o.stun = h.stun; o.kb = -o.dir * h.kb;
}
function inputOf(f) {
  if (AUTO || f.side === 1) return cpuIn[f.side];
  return mergedPlayerInput();
}
function mergedPlayerInput() {
  var r = newInput();
  ['left', 'right', 'up', 'down', 'atk', 'spc', 'sup'].forEach(function (k) { r[k] = keyIn[k] || touchIn[k]; });
  return r;
}
function showName(f, n) { game.fx.push({ k: 'name', text: n, side: f.side, life: 70, t: 0 }); }
function spark(x, y, col) { for (var i = 0; i < 8; i++) { var a = Math.random() * 6.28, s = 1 + Math.random() * 2.5;
  game.fx.push({ k: 'spark', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, col: col, life: 14, t: 0 }); } }

// ---------------------------------------------------------------- aggiornamento combattente
function updateFighter(f, inp) {
  var o = other(f), c = f.c;
  // pressioni con piccolo buffer
  ['atk', 'spc', 'sup'].forEach(function (k) { if (inp[k] && !f.prev[k]) f.buf[k] = 8; else if (f.buf[k] > 0) f.buf[k]--; f.prev[k] = inp[k]; });
  f.t++;
  if (f.flash > 0) f.flash--;
  if (f.invul > 0) f.invul--;
  var grounded = f.y <= 0;
  var canAct = (f.state === 'idle' || f.state === 'walk' || f.state === 'crouch') && game.phase === 'fight';
  var airAct = f.state === 'jump' && game.phase === 'fight';

  if (canAct) {
    if (o.x !== f.x) f.dir = o.x > f.x ? 1 : -1;
    if (f.buf.sup && f.meter >= 100) {
      f.buf.sup = 0; f.meter = 0; var m = SPECIALS[c.id].sup(f); doMove(f, m); showName(f, m.name);
      game.superFreeze = 36; game.superBy = f.side; vibe(50);
    } else if (f.buf.spc) {
      f.buf.spc = 0; var sm = SPECIALS[c.id].spc(f, inp);
      if (sm) { doMove(f, sm); showName(f, sm.name); }
    } else if (f.buf.atk) {
      f.buf.atk = 0; doMove(f, attackMove(f, !!inp.down, false));
    } else if (inp.up) {
      f.state = 'jump'; f.t = 0; f.vy = 5.4; f.y = 0.1; f.crouch = false;
      f.vx = (inp.right ? 1 : inp.left ? -1 : 0) * c.speed * 1.15;
    } else if (inp.down) {
      f.state = 'crouch'; f.crouch = true; f.vx = 0;
    } else if (inp.left || inp.right) {
      var d = inp.right ? 1 : -1; f.crouch = false;
      if (f.state !== 'walk') { f.state = 'walk'; f.t = 0; }
      f.vx = d * c.speed * (d === f.dir ? 1 : 0.8);
    } else { if (f.state !== 'idle') { f.state = 'idle'; f.t = 0; } f.crouch = false; f.vx = 0; }
  } else if (airAct) {
    if (f.buf.spc && (c.id === 'ab' || c.id === 'sponchia')) { f.buf.spc = 0; var am = SPECIALS[c.id].spc(f, inp); doMove(f, am); showName(f, am.name); }
    else if (f.buf.atk && !f.airAtk) { f.buf.atk = 0; f.airAtk = true; doMove(f, attackMove(f, false, true)); }
  }

  if (f.state === 'move') {
    f.mv.upd(f, f.t);
    if (f.state === 'move' && f.t >= f.mv.dur) endMove(f);
    if (f.state === 'move' && !f.mv.air && f.y <= 0 && f.vy === 0 && !(f.mv.lock)) { /* a terra */ }
  } else if (f.state === 'hit' || f.state === 'block' || f.state === 'land') {
    f.vx = f.kb; f.kb *= 0.85;
    if (--f.stun <= 0) { f.state = 'idle'; f.t = 0; f.kb = 0; f.vx = 0; }
  } else if (f.state === 'down') {
    if (f.y <= 0 && f.t > 6) { f.vx *= 0.8; }
    if (f.t > 56) { f.state = 'idle'; f.t = 0; f.invul = 20; f.vx = 0; }
  } else if (f.state === 'ko') {
    if (f.y <= 0) f.vx *= 0.85;
  }

  // fisica
  var airborne = f.y > 0 || f.vy > 0;
  if (airborne) { f.vy -= GRAV; f.y += f.vy; if (f.y <= 0) { f.y = 0; f.vy = 0;
    if (f.state === 'jump') { f.state = 'land'; f.stun = 4; f.kb = 0; f.t = 0; f.airAtk = false; }
    else if (f.state === 'move' && f.mv.air && f.mv.pose === 'attack') { endMove(f, 4); f.airAtk = false; }
    f.airAtk = false; } }
  f.x += f.vx;
  f.x = Math.max(16, Math.min(ARENA_W - 16, f.x));
}

function separate() {
  var a = game.fighters[0], b = game.fighters[1];
  if (a.state === 'ko' || b.state === 'ko') return;
  var dx = b.x - a.x, min = 34;
  if (Math.abs(dx) < min && Math.abs(a.y - b.y) < 70) {
    var push = (min - Math.abs(dx)) / 2 * (dx >= 0 ? 1 : -1);
    a.x -= push; b.x += push;
    a.x = Math.max(16, Math.min(ARENA_W - 16, a.x)); b.x = Math.max(16, Math.min(ARENA_W - 16, b.x));
  }
  // i due non possono uscire dalla visuale
  var maxSep = Math.min(VW, ARENA_W) - 36;
  if (Math.abs(b.x - a.x) > maxSep) {
    var mid = (a.x + b.x) / 2, s = b.x > a.x ? 1 : -1;
    a.x = mid - s * maxSep / 2; b.x = mid + s * maxSep / 2;
  }
}

function updateProjectiles() {
  for (var i = game.projs.length - 1; i >= 0; i--) {
    var p = game.projs[i], tgt = game.fighters[1 - p.owner];
    p.life--;
    if (p.home && tgt) {
      if (p.arc) p.vx += ((tgt.x - p.x) * 0.02 - p.vx) * 0.08 * p.home;
      else { p.vx += Math.sign(tgt.x - p.x) * 0.02; var ty = tgt.y + 50; p.vy += (ty - p.y) * 0.004 * p.home * 10; p.vy *= 0.9; }
    }
    p.vy -= p.g; p.x += p.vx; p.y += p.vy;
    if (p.y < 2 && p.arc) { p.life = 0; spark(p.x, 4, '#ffb070'); }
    // respinta (Muro Difensivo)
    var rf = tgt.state === 'move' && tgt.mv.reflect && tgt.t >= tgt.mv.reflect[0] && tgt.t <= tgt.mv.reflect[1];
    if (rf && Math.abs(p.x - (tgt.x + tgt.dir * 18)) < 18 + p.r && p.y > tgt.y && p.y < tgt.y + 100) {
      p.owner = tgt.side; p.vx = -p.vx * 1.15; p.vy = Math.abs(p.vy) * 0.3; p.g = p.arc ? p.g : 0; p.home = 0;
      p.arc = false; p.g = 0; p.life = 120;
      spark(p.x, p.y, '#9fffb0'); tgt.meter = Math.min(100, tgt.meter + 6); showName(tgt, 'RESPINTO!'); continue;
    }
    // collisione col bersaglio
    var hb = hurt(tgt);
    if (p.x + p.r > hb.x0 && p.x - p.r < hb.x1 && p.y + p.r > hb.y0 && p.y - p.r < hb.y1 &&
        !tgt.invul && tgt.state !== 'ko' && tgt.state !== 'down') {
      var owner = game.fighters[p.owner];
      damage(owner, tgt, { dmg: p.dmg, stun: 16, kb: 2.5, kd: p.kd, unblock: p.unblock, chip: 1 }, true);
      p.life = 0;
    }
    // proiettili bassi che si scontrano si annullano (quelli ad arco li scavalcano)
    for (var j = 0; j < game.projs.length; j++) {
      var q = game.projs[j];
      if (q !== p && q.owner !== p.owner && !q.arc && !p.arc && q.life > 0 && Math.abs(q.x - p.x) < 10 && Math.abs(q.y - p.y) < 14) {
        q.life = 0; p.life = 0; spark(p.x, p.y, '#fff');
      }
    }
    if (p.life <= 0 || p.x < -20 || p.x > ARENA_W + 20) game.projs.splice(i, 1);
  }
}

// ---------------------------------------------------------------- IA CPU
function attacking(f) { return f.state === 'move' && f.mv.pose !== 'ko'; }
function cpuThink(f, inp, lvl) {
  var o = other(f), ai = f.ai, L = LEVELS[lvl], dist = Math.abs(o.x - f.x), c = f.c;
  inp.atk = inp.spc = inp.sup = 0;
  // memoria con ritardo di reazione
  ai.hist.push(attacking(o) || game.projs.some(function (p) { return p.owner === o.side && Math.abs(p.x - f.x) < 90; }));
  if (ai.hist.length > L.react) ai.hist.shift();
  var threat = ai.hist.length >= L.react && ai.hist[0];
  var back = f.dir > 0 ? 'left' : 'right', fwd = f.dir > 0 ? 'right' : 'left';
  if (game.phase !== 'fight') { inp.left = inp.right = inp.up = inp.down = 0; return; }
  if (ai.blockT > 0) { ai.blockT--; inp[back] = 1; inp[fwd] = 0; inp.up = 0; inp.down = 0; return; }
  if (threat && !ai.decided) { ai.decided = true; if (Math.random() < L.block && dist < 150) { ai.blockT = 20; inp[back] = 1; inp[fwd] = 0; inp.up = 0; return; } }
  if (!threat) ai.decided = false;
  if (f.state === 'jump' && Math.random() < 0.08) { if ((c.id === 'ab' || c.id === 'sponchia') && Math.random() < 0.5) inp.spc = 1; else inp.atk = 1; }
  if (--ai.thinkT > 0) { inp.up = 0; return; }
  ai.thinkT = L.think + ((Math.random() * L.think) | 0);
  inp.left = inp.right = inp.up = inp.down = 0;
  var r = Math.random();
  if (f.meter >= 100 && Math.random() < L.sup && dist < (c.id === 'jurgi' || c.id === 'brollo' ? 260 : 150)) { inp.sup = 1; return; }
  if (dist > 150) {
    if ((c.id === 'jurgi' || c.id === 'brollo') && r < L.spc * 2) { inp.spc = 1; if (c.id === 'brollo') inp[fwd] = 1; return; }
    if (c.id === 'ab' && r < L.spc) { inp.spc = 1; return; }
    inp[fwd] = 1; if (Math.random() < 0.08) inp.up = 1; return;
  }
  if (dist > c.reach + 8) {
    if (r < L.spc) { inp.spc = 1; if (c.id === 'jurgi' && dist < 120) inp[fwd] = 1; return; }
    if (r < L.spc + 0.12) { inp.up = 1; inp[fwd] = 1; return; }
    inp[fwd] = 1; return;
  }
  if (r < L.aggr) { inp.atk = 1; if (Math.random() < 0.3) inp.down = 1; return; }
  if (r < L.aggr + L.spc) { inp.spc = 1; if (c.id === 'bozzo' && Math.random() < 0.4) inp[fwd] = 1; return; }
  if (r < 0.9) { inp[back] = 1; return; }
}

// ---------------------------------------------------------------- ciclo partita
function updateFight() {
  game.tick++;
  if (game.superFreeze > 0) { game.superFreeze--; return; }
  if (game.hitstop > 0) { game.hitstop--; return; }
  var F = game.fighters;
  game.phaseT++;
  if (game.phase === 'intro') {
    game.banner = game.phaseT < 60 ? (game.round === 3 ? 'ROUND FINALE' : 'ROUND ' + game.round) : 'VIA!';
    if (game.phaseT > 95) { game.phase = 'fight'; game.phaseT = 0; game.banner = null; }
  } else if (game.phase === 'fight') {
    if (game.tick % 60 === 0 && game.timer > 0) game.timer--;
    var ko = F[0].state === 'ko' || F[1].state === 'ko';
    if (ko || game.timer <= 0) {
      var w;
      if (F[0].hp <= 0 && F[1].hp <= 0) w = -1;
      else if (F[1].hp <= 0) w = 0; else if (F[0].hp <= 0) w = 1;
      else w = F[0].hp / F[0].c.hp >= F[1].hp / F[1].c.hp ? 0 : 1;
      game.roundWinner = w; if (w >= 0) game.wins[w]++;
      game.phase = 'end'; game.phaseT = 0; game.banner = ko ? 'K.O.' : 'TEMPO!';
      game.projs = [];
    }
  } else if (game.phase === 'end') {
    if (game.phaseT === 70) {
      var rw = game.roundWinner;
      game.banner = rw < 0 ? 'PAREGGIO' : F[rw].c.name + ' VINCE';
      if (rw >= 0) { var wf = F[rw]; if (wf.state !== 'ko') { wf.state = 'win'; wf.t = 0; wf.mv = null; wf.vx = 0; } }
    }
    if (game.phaseT > 170) {
      if (game.wins[0] >= 2 || game.wins[1] >= 2 || game.round >= 5) {
        var p1won = game.wins[0] > game.wins[1];
        game.result = { win: p1won, winner: p1won ? game.p1 : game.p2, loser: p1won ? game.p2 : game.p1 };
        game.screen = 'result'; game.menuSel = 0; game.t = 0;
        console.log('PF_MATCH_END ' + JSON.stringify({ wins: game.wins, p1: CHARS[game.p1].id, p2: CHARS[game.p2].id }));
        return;
      }
      game.round++; startRound(); return;
    }
  }
  // input
  var pin = AUTO ? cpuIn[0] : mergedPlayerInput();
  if (AUTO) cpuThink(F[0], cpuIn[0], game.level);
  cpuThink(F[1], cpuIn[1], game.level);
  var none = newInput();
  var active = game.phase === 'fight';
  updateFighter(F[0], active ? pin : none);
  updateFighter(F[1], active ? cpuIn[1] : none);
  separate();
  updateProjectiles();
  for (var i = game.fx.length - 1; i >= 0; i--) { var e = game.fx[i]; e.t++;
    if (e.k === 'spark') { e.x += e.vx; e.y += e.vy; e.vy -= 0.1; }
    if (e.t >= e.life) game.fx.splice(i, 1); }
  if (game.shake > 0) game.shake--;
  // camera
  var mid = (F[0].x + F[1].x) / 2;
  var target = VW >= ARENA_W ? (ARENA_W - VW) / 2 : Math.max(0, Math.min(ARENA_W - VW, mid - VW / 2));
  game.cam += (target - game.cam) * 0.15;
}

// ---------------------------------------------------------------- menu
var BTN = []; // pulsanti menu correnti in coordinate logiche
function menuTap(lx, ly) {
  for (var i = 0; i < BTN.length; i++) { var b = BTN[i];
    if (lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h) { b.fn(); return; } }
  if (game.screen === 'vs') game.vsT = 999;
}
function goSelect() { game.screen = 'select'; game.t = 0; }
function confirmSelect() {
  game.p1 = game.sel;
  var opts = CHARS.map(function (c, i) { return i; }).filter(function (i) { return i !== game.sel; });
  game.p2 = opts[(Math.random() * opts.length) | 0];
  game.screen = 'vs'; game.vsT = 0;
}
function toggleFull() {
  var d = document.documentElement;
  if (!document.fullscreenElement && d.requestFullscreen) {
    d.requestFullscreen().then(function () { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {}); }).catch(function () {});
  } else if (document.exitFullscreen && document.fullscreenElement) document.exitFullscreen();
}
function handleMenuKeys() {
  var k = menuKey; menuKey = null; if (!k) return;
  var ok = k === 'Enter' || k === 'Space' || k === 'KeyA' || k === 'KeyJ';
  if (game.screen === 'title') {
    if (k === 'ArrowLeft' || k === 'ArrowRight') game.level = (game.level + (k === 'ArrowRight' ? 1 : 2)) % 3;
    if (ok) goSelect();
  } else if (game.screen === 'select') {
    if (k === 'ArrowLeft') game.sel = (game.sel + CHARS.length - 1) % CHARS.length;
    if (k === 'ArrowRight') game.sel = (game.sel + 1) % CHARS.length;
    if (ok) confirmSelect();
    if (k === 'Escape') game.screen = 'title';
  } else if (game.screen === 'vs') { if (ok) game.vsT = 999; }
  else if (game.screen === 'result') {
    if (k === 'ArrowLeft' || k === 'ArrowUp') game.menuSel = (game.menuSel + 2) % 3;
    if (k === 'ArrowRight' || k === 'ArrowDown') game.menuSel = (game.menuSel + 1) % 3;
    if (ok) [startMatch, goSelect, function () { game.screen = 'title'; }][game.menuSel]();
  }
}

function update() {
  if (portrait) return;
  game.t++;
  handleMenuKeys();
  if (game.screen === 'vs') { game.vsT++; if (game.vsT > 120) startMatch(); }
  else if (game.screen === 'fight') updateFight();
  else if (game.screen === 'result' && AUTO) PF.done = 1;
}

// ---------------------------------------------------------------- disegno
function txt(s, x, y, size, col, align, outline) {
  ctx.font = 'bold ' + size + 'px monospace'; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  if (outline !== false) { ctx.lineWidth = Math.max(2, size / 4); ctx.strokeStyle = outline || '#000'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function drawBG(cam) {
  var bgY = GROUND - (BGH - 28); // piedi a 28 px dal fondo dello sfondo
  if (bgY > 0) { ctx.fillStyle = '#26305a'; ctx.fillRect(0, 0, VW, bgY + 1); }
  ctx.drawImage(BG, Math.round(-cam), Math.round(bgY));
  if (VW > ARENA_W) { ctx.fillStyle = '#0b0f24'; ctx.fillRect(0, 0, -cam, VH); ctx.fillRect(ARENA_W - cam, 0, VW, VH); }
}
function frameOf(f) {
  var s = f.state;
  if (s === 'ko') return f.y > 0 || f.t < 10 ? 'hit' : 'ko';
  if (s === 'down') return f.y > 0 || f.t < 8 ? 'hit' : (f.t > 46 ? 'idle' : 'ko');
  if (s === 'hit') return 'hit';
  if (s === 'block') return 'idle';
  if (s === 'walk') return (Math.floor(f.t / 9) % 2) ? 'walk' : 'idle';
  if (s === 'jump') return 'walk';
  if (s === 'move') {
    if (f.mv.counter && f.mv.pose === 'special') return 'special';
    var t = f.t; if (f.mv.pose === 'attack' && !f.mv.air && t < 3) return 'idle';
    return f.mv.pose;
  }
  if (s === 'win') return (Math.floor(f.t / 20) % 2) ? 'special' : 'idle';
  return 'idle';
}
function drawSprite(id, pose, x, yBase, dir, opt) {
  var sp = SPR[id]; if (!sp || !sp.ready) return;
  var fr = sp.frames[pose] || sp.frames.idle;
  var k = SPR_K * (opt.sc || 1), sx = opt.sx || 1, sy = opt.sy || 1;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(yBase));
  if (opt.rot) ctx.rotate(opt.rot * dir);
  ctx.scale(dir * sx, sy);
  if (opt.alpha != null) ctx.globalAlpha = opt.alpha;
  var ax = fr.ax; if (pose === 'ko' && sp.frames.ko) ax = fr.w / 2;
  ctx.drawImage(opt.white ? sp.white : sp.img, fr.x, fr.y, fr.w, fr.h, -ax * k, -fr.h * k, fr.w * k, fr.h * k);
  ctx.restore();
}
function drawFighter(f, cam) {
  var x = f.x - cam, base = GROUND - f.y, pose = frameOf(f), o = { sx: 1, sy: 1, rot: 0 }, t = game.tick;
  // ombra
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; var sw = 22 - Math.min(12, f.y / 6);
  ctx.beginPath(); ctx.ellipse(x, GROUND, sw, 4, 0, 0, 6.28); ctx.fill();
  if (f.state === 'idle' || f.state === 'block') o.sy = 1 + Math.sin(t / 9 + f.side * 2) * 0.012, base += 0;
  if (f.state === 'walk') base -= Math.abs(Math.sin(f.t / 9 * Math.PI)) * 1.5;
  if (f.state === 'crouch') { o.sy = 0.72; o.sx = 1.08; }
  if (f.state === 'move' && f.mv.pose === 'attack' && f.t < 10) o.rot = 0.06;
  if (f.state === 'move' && f.mv.pose === 'attack' && f.mv.air) o.rot = 0.12;
  if (f.state === 'block') { o.rot = -0.08; x -= f.dir * 1; }
  if (f.state === 'hit') { o.rot = -0.1; x += (f.t % 4 < 2 ? 1 : -1); }
  if (f.state === 'land') { o.sy = 0.9; o.sx = 1.06; }
  if (f.state === 'jump') { o.rot = f.vy > 0 ? -0.05 : 0.08; }
  if (f.state === 'move' && f.mv.pose === 'special' && f.t < 6) { o.sy = 0.94; o.sx = 1.04; }
  if (f.state === 'win') o.sy = 1 + Math.abs(Math.sin(f.t / 10)) * 0.04;
  if (f.invul && f.state !== 'ko' && (f.t % 6 < 3)) o.alpha = 0.55;
  drawSprite(f.c.id, pose, x, base, f.dir, o);
  if (f.flash > 0) { o.white = true; o.alpha = 0.75; drawSprite(f.c.id, pose, x, base, f.dir, o); }
  // scudo parata / muro / esperienza
  if (f.state === 'block') { ctx.strokeStyle = 'rgba(140,210,255,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + f.dir * 10, base - 46, 30, f.dir > 0 ? -1 : 2.14, f.dir > 0 ? 1 : 4.14); ctx.stroke(); }
  if (f.state === 'move' && (f.mv.reflect && f.t >= f.mv.reflect[0] && f.t <= f.mv.reflect[1])) {
    ctx.fillStyle = 'rgba(120,255,160,' + (0.25 + 0.15 * Math.sin(t)) + ')'; ctx.fillRect(x + f.dir * 16 - 3, base - 96, 6, 92); }
  if (f.state === 'move' && f.mv.aura && f.t >= f.mv.aura[0] && f.t <= f.mv.aura[1]) {
    ctx.strokeStyle = 'rgba(255,170,60,' + (0.45 + 0.3 * Math.sin(t / 2)) + ')'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, base - 40, 48, 46, 0, 0, 6.28); ctx.stroke(); }
  if (counterActive(f)) { ctx.strokeStyle = 'rgba(120,200,255,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(x - 20, base - 90, 40, 90); }
  if (f.state === 'move' && f.mv.armor) { ctx.strokeStyle = 'rgba(255,200,60,' + (0.5 + 0.4 * Math.sin(t / 2)) + ')'; ctx.lineWidth = 2; ctx.strokeRect(x - 18, base - 92, 36, 92); }
}
function drawBall(x, y, r, kind) {
  var sp = SPR.jurgi, pr = sp && !sp.placeholder && sp.frames.prop0;
  if (pr && kind !== 'pass') { var k = (r * 2.6) / pr.w; ctx.drawImage(sp.img, pr.x, pr.y, pr.w, pr.h, x - pr.w * k / 2, y - pr.h * k / 2, pr.w * k, pr.h * k); return; }
  ctx.fillStyle = kind === 'pass' ? '#e8732a' : '#e8571e'; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); ctx.fill();
  ctx.strokeStyle = '#3a1a08'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
}
function drawHUD() {
  var F = game.fighters, bw = Math.min(150, (VW - 70) / 2), top = 8 + safe.t * DPR / S;
  for (var i = 0; i < 2; i++) {
    var f = F[i], x = i === 0 ? VW / 2 - 24 - bw : VW / 2 + 24, pct = f.hp / f.c.hp;
    ctx.fillStyle = '#000'; ctx.fillRect(x - 1, top - 1, bw + 2, 10);
    ctx.fillStyle = '#8a1010'; ctx.fillRect(x, top, bw, 8);
    ctx.fillStyle = pct > 0.3 ? '#ffd23f' : '#ff7a2a';
    var w = Math.round(bw * pct); ctx.fillRect(i === 0 ? x + bw - w : x, top, w, 8);
    txt(f.c.name + (i === 0 ? '' : ' (CPU)'), i === 0 ? x : x + bw, top + 17, 9, '#fff', i === 0 ? 'left' : 'right');
    for (var r = 0; r < 2; r++) { ctx.fillStyle = game.wins[i] > r ? '#ffd23f' : '#333';
      ctx.fillRect(i === 0 ? x + bw - 8 - r * 10 : x + r * 10 + 2, top + 13, 7, 7); }
    // barra super
    var sw = bw * 0.6, sx = i === 0 ? x : x + bw - sw, sy = top + 25;
    ctx.fillStyle = '#000'; ctx.fillRect(sx - 1, sy - 1, sw + 2, 6);
    ctx.fillStyle = f.meter >= 100 ? (game.tick % 10 < 5 ? '#fff' : '#38d0ff') : '#1f6fd0';
    ctx.fillRect(i === 0 ? sx : sx + sw - sw * f.meter / 100, sy, sw * f.meter / 100, 4);
    if (f.meter >= 100) txt('SUPER!', i === 0 ? sx + sw + 18 : sx - 18, sy + 2, 7, '#38d0ff');
  }
  txt(String(game.timer), VW / 2, top + 6, 16, '#fff');
}
function drawTouchControls() {
  if (!isTouch || game.screen !== 'fight') return;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  var p = CTRL.pad, a = p.a, g = p.gap, inp = touchIn;
  var arrows = [['left', -a - g, 0, '◀'], ['right', a + g, 0, '▶'], ['up', 0, -a - g, '▲'], ['down', 0, a + g, '▼']];
  arrows.forEach(function (ar) {
    var on = inp[ar[0]], x = p.x + ar[1] / 1.05 - a / 2, y = p.y + ar[2] / 1.05 - a / 2;
    ctx.fillStyle = on ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.16)';
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    roundRect(x, y, a, a, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ar[3], x + a / 2, y + a / 2 + 1);
  });
  var f = game.fighters[0];
  CTRL.btn.forEach(function (b) {
    var on = inp[b.id], ready = b.id !== 'sup' || (f && f.meter >= 100);
    var pulse = b.id === 'sup' && ready ? 0.25 + 0.2 * Math.sin(game.tick / 5) : 0;
    ctx.globalAlpha = ready ? 1 : 0.35;
    ctx.fillStyle = hexA(b.col, on ? 0.75 : 0.35 + pulse);
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.28); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold ' + (b.id === 'sup' ? 12 : 12) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x, b.y);
    ctx.globalAlpha = 1;
  });
}
function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function hexA(h, a) { var n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }

function button(label, x, y, w, h, fn, hot) {
  BTN.push({ x: x, y: y, w: w, h: h, fn: fn });
  ctx.fillStyle = hot ? '#ffd23f' : 'rgba(20,28,70,0.92)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = hot ? '#fff' : '#ffd23f'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  txt(label, x + w / 2, y + h / 2 + 0.5, Math.min(11, h * 0.5), hot ? '#111' : '#fff', 'center', false);
}
function logo(y, size) {
  txt('PACINOTTI', VW / 2, y, size, '#ffd23f', 'center', '#7a1010');
  txt('FIGHTERS', VW / 2, y + size * 0.95, size * 0.8, '#ff5a3a', 'center', '#20103a');
}
function drawPortrait(id, x, y, w, h) {
  var sp = SPR[id]; if (!sp) return; var fr = sp.frames.idle, ch = fr.h * 0.38;
  var k = Math.min(w / fr.w, h / ch) * 1.6, dw = fr.w * k, dh = ch * k;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.drawImage(sp.img, fr.x, fr.y, fr.w, ch, x + w / 2 - fr.ax * k, y + 2, dw, dh);
  ctx.restore();
}

function drawTitle() {
  drawBG((ARENA_W - VW) / 2);
  ctx.fillStyle = 'rgba(8,10,30,0.55)'; ctx.fillRect(0, 0, VW, VH);
  var y = VH * 0.24; logo(y, 30);
  txt('PALESTRA PACINOTTI MESTRE', VW / 2, y + 52, 8, '#9fd8ff');
  var t = game.t;
  var TX = [-160, -110, 95, 140, 185]; for (var i = 0; i < CHARS.length; i++) drawSprite(CHARS[i].id, 'idle', VW / 2 + TX[i] * Math.min(1, VW / 420), VH - 6 + Math.sin(t / 12 + i) * 0.6, i < 2 ? 1 : -1, { sc: 0.62, alpha: 0.95 });
  BTN = [];
  var bw = 120, bx = VW / 2 - bw / 2, by = y + 66;
  button('GIOCA', bx, by, bw, 20, goSelect, t % 40 < 26);
  button('CPU: ' + LEVELS[game.level].name, bx, by + 25, bw, 17, function () { game.level = (game.level + 1) % 3; });
  if (document.documentElement.requestFullscreen) button(document.fullscreenElement ? 'ESCI DA SCHERMO INTERO' : 'SCHERMO INTERO', bx, by + 46, bw, 15, toggleFull);
  if (!isTouch) txt('Tastiera: frecce · A attacco · S speciale · D super · Invio', VW / 2, VH - 8, 7, '#ccc');
}
function drawSelect() {
  drawBG((ARENA_W - VW) / 2);
  ctx.fillStyle = 'rgba(8,10,30,0.75)'; ctx.fillRect(0, 0, VW, VH);
  BTN = [];
  txt('SCEGLI IL TUO GIOCATORE', VW / 2, 14, 12, '#ffd23f');
  var n = CHARS.length, gap = 5, cw = Math.min(88, (VW - 16 - gap * (n - 1)) / n), chh = Math.min(150, VH - 62), x0 = VW / 2 - (cw * n + gap * (n - 1)) / 2, y0 = 28;
  for (var i = 0; i < n; i++) (function (i) {
    var c = CHARS[i], x = x0 + i * (cw + gap), on = game.sel === i;
    BTN.push({ x: x, y: y0, w: cw, h: chh, fn: function () { if (game.sel === i && isTouch) confirmSelect(); game.sel = i; } });
    ctx.fillStyle = on ? '#2a3f9a' : '#161d44'; ctx.fillRect(x, y0, cw, chh);
    ctx.strokeStyle = on ? (game.t % 20 < 12 ? '#ffd23f' : '#fff') : '#3a4580'; ctx.lineWidth = on ? 2 : 1; ctx.strokeRect(x + 0.5, y0 + 0.5, cw - 1, chh - 1);
    var ph = chh * 0.42; ctx.fillStyle = '#0c1130'; ctx.fillRect(x + 3, y0 + 3, cw - 6, ph);
    drawPortrait(c.id, x + 3, y0 + 3, cw - 6, ph);
    var ty = y0 + ph + 11;
    txt(c.name, x + cw / 2, ty, c.name.length > 6 ? 9 : 11, on ? '#ffd23f' : '#fff');
    txt('#' + c.num + (c.tag === 'CAPITANO' ? ' · C' : ''), x + cw / 2, ty + 11, 7, '#9fd8ff', 'center', false);
    txt(c.skill, x + cw / 2, ty + 20, c.skill.length > 20 ? 5 : 6, '#ccc', 'center', false);
    var st = [['VEL', c.st.vel], ['POT', c.st.pot], ['POR', c.st.por], ['RES', c.st.res]];
    st.forEach(function (s, j) { var yy = ty + 30 + j * 8;
      if (yy > y0 + chh - 4) return;
      txt(s[0], x + 5, yy, 6, '#aaa', 'left', false);
      for (var q = 0; q < 5; q++) { ctx.fillStyle = q < s[1] ? '#ffd23f' : '#333a60'; ctx.fillRect(x + 22 + q * ((cw - 28) / 5), yy - 2, (cw - 28) / 5 - 1.5, 4); } });
  })(i);
  var c = CHARS[game.sel];
  txt('SPECIALE: ' + c.mv.spc + '  ·  SUPER: ' + c.mv.sup, VW / 2, y0 + chh + 9, 7, '#fff');
  button('SCEGLI ' + c.name, VW / 2 - 60, VH - 22, 120, 17, confirmSelect, true);
}
function drawVS() {
  drawBG((ARENA_W - VW) / 2);
  ctx.fillStyle = 'rgba(8,10,30,0.6)'; ctx.fillRect(0, 0, VW, VH); BTN = [];
  var t = Math.min(1, game.vsT / 25), a = CHARS[game.p1], b = CHARS[game.p2];
  drawSprite(a.id, 'idle', VW / 2 - 90 * t - 10, VH - 30, 1, { sc: 1.1 });
  drawSprite(b.id, 'idle', VW / 2 + 90 * t + 10, VH - 30, -1, { sc: 1.1 });
  txt('VS', VW / 2, VH / 2 - 10, 34, '#ff5a3a', 'center', '#fff');
  txt(a.name, VW / 2 - 90, 22, 14, '#ffd23f'); txt(b.name, VW / 2 + 90, 22, 14, '#ffd23f');
  txt('CPU ' + LEVELS[game.level].name, VW / 2 + 90, 36, 8, '#9fd8ff');
}
function drawFight() {
  var shx = game.shake ? (Math.random() - 0.5) * game.shake : 0, shy = game.shake ? (Math.random() - 0.5) * game.shake * 0.6 : 0;
  ctx.save(); ctx.translate(shx, shy);
  var cam = game.cam;
  drawBG(cam);
  game.fx.forEach(function (e) { if (e.k === 'trail') drawSprite(e.id, e.pose, e.x - cam, GROUND - e.y, e.dir, { alpha: 0.35 * (1 - e.t / e.life) }); });
  var F = game.fighters;
  var order = F[0].state === 'move' ? [1, 0] : [0, 1];
  order.forEach(function (i) { drawFighter(F[i], cam); });
  game.projs.forEach(function (p) { drawBall(p.x - cam, GROUND - p.y, p.r, p.kind); });
  game.fx.forEach(function (e) { if (e.k === 'spark') { ctx.fillStyle = e.col; ctx.fillRect(Math.round(e.x - cam), Math.round(GROUND - e.y), 2, 2); } });
  ctx.restore();
  if (game.superFreeze > 0) { ctx.fillStyle = 'rgba(0,0,0,' + 0.4 * Math.min(1, game.superFreeze / 10) + ')'; ctx.fillRect(0, 0, VW, VH);
    var sf = F[game.superBy]; drawFighter(sf, cam); }
  drawHUD();
  game.fx.forEach(function (e) { if (e.k === 'name') { var a = 1 - e.t / e.life;
    ctx.globalAlpha = Math.min(1, a * 2); txt(e.text, e.side === 0 ? 8 : VW - 8, 58, 10, '#ffd23f', e.side === 0 ? 'left' : 'right'); ctx.globalAlpha = 1; } });
  if (game.banner) { var sz = game.banner.length > 8 ? 22 : 34; txt(game.banner, VW / 2, VH * 0.4, sz, game.banner === 'K.O.' ? '#ff3a2a' : '#ffd23f', 'center', '#000'); }
}
function drawResult() {
  drawBG((ARENA_W - VW) / 2);
  ctx.fillStyle = 'rgba(8,10,30,0.6)'; ctx.fillRect(0, 0, VW, VH); BTN = [];
  var r = game.result, w = CHARS[r.winner], l = CHARS[r.loser];
  txt(r.win ? 'HAI VINTO!' : 'HAI PERSO', VW / 2, 30, 26, r.win ? '#ffd23f' : '#ff5a3a');
  txt(w.name + ' VINCE ' + Math.max(game.wins[0], game.wins[1]) + '-' + Math.min(game.wins[0], game.wins[1]), VW / 2, 54, 10, '#fff');
  drawSprite(w.id, (Math.floor(game.t / 20) % 2) ? 'special' : 'idle', VW / 2 - 90, VH - 24, 1, { sc: 1 });
  drawSprite(l.id, 'ko', VW / 2 + 100, VH - 24, -1, { sc: 1 });
  var bw = 110, bx = VW / 2 - bw / 2, by = 72;
  button('RIVINCITA', bx, by, bw, 20, startMatch, game.menuSel === 0);
  button('CAMBIA GIOCATORE', bx, by + 25, bw, 17, goSelect, game.menuSel === 1);
  button('TITOLO', bx, by + 47, bw, 15, function () { game.screen = 'title'; }, game.menuSel === 2);
}

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#0b0f24'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(S, 0, 0, S, 0, 0);
  ctx.imageSmoothingEnabled = false;
  if (game.screen === 'title') drawTitle();
  else if (game.screen === 'select') drawSelect();
  else if (game.screen === 'vs') drawVS();
  else if (game.screen === 'fight') { BTN = []; drawFight(); }
  else if (game.screen === 'result') drawResult();
  drawTouchControls();
}

// ---------------------------------------------------------------- loop a passo fisso
var last = 0, acc = 0;
function loop(ts) {
  if (!last) last = ts;
  var dt = Math.min(100, ts - last); last = ts; acc += dt * SPEED;
  var n = 0;
  while (acc >= STEP && n < 5 * SPEED) { update(); acc -= STEP; n++; }
  if (n >= 5 * SPEED) acc = 0;
  render();
  requestAnimationFrame(loop);
}
window.addEventListener('error', function (e) { PF.errors.push(String(e.message)); });

resize(); loadSprites(); buildArena();
if (AUTO) { game.p1 = +(PARAMS.get('p1') || 0); game.p2 = +(PARAMS.get('p2') || 1); game.level = +(PARAMS.get('cpu') || 1); startMatch(); }
requestAnimationFrame(loop);
})();
