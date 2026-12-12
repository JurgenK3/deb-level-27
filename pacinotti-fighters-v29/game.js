/* PACINOTTI FIGHTERS - v0.16 (tappa 1)
   v0.16: due nuovi fighter, MIHALICH #19 (Lancio e Testata / super RISSOSO) e GIAN #13 (Passaggio filtrante / super FACCIAMO UN CONTROLLINO);
          selezione su due righe per 11 giocatori.
   v0.15: Chine ridisegnato sulla foto (fisico piu' asciutto, volto, ritratto della Super).
   v0.14: riequilibrio di Chine, Marcy e Bozzo; nessun pulsante touch durante i cut-in delle super.
   v0.8: GU ha pose dedicate per guardia, accovacciata, sgambetto e calcio volante.
   GU #32: Doppia Mini-tripla e Tripla Catapulta con crollo del muro.
   Novita' v0.6: sesto fighter MELONS (Manuel Meloni, #5, infiltrato): speciale Back-door (teletrasporto alle spalle) e super BACK DOOR
   (5 teletrasporti davanti/dietro con immagine residua, passaggio da fuori schermo alle spalle, ricezione e tiro in testa).
   Novita' v0.5: pallone proporzionato (diametro ~ larghezza della testa) in TUTTE le mosse con palla; Jurgi post basso vero (spalle all'avversario,
   3 palleggi, 2 spallate, giro e gancio); Bozzo: l'avversario tira e Sean lo stoppa, il pallone gli torna addosso.
   Novita' v0.4: pallone grande ben visibile nelle super con palla (Jurgi, AB, Bozzo), Jurgi post basso (2 palleggi + 2 spallate + gancio),
   Brollo riappare piu' distante e lancia un'onda energetica-pallone, super di Sponchia rinominata Sguardo Seducente.
   HTML5 Canvas + JavaScript puro, nessuna dipendenza esterna.
   Novita' v0.3: animazioni dedicate per le 5 super (pose + tempi), super di Sponchia con gigantografia,
   trasformazione di Brollo, pulsanti A/B, 5 campi tematici + scelta del campo. */
(function () {
'use strict';

// ---------------------------------------------------------------- costanti
var VERSION = 'v0.29';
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
    st: { vel: 3, pot: 3, por: 4, res: 2 }, jersey: '#f4f4f4', trim: '#2a4fbf', skin: '#c98b5a', hair: '#2a1a10',
    mv: { atk: 'Braccio Lungo', spc: 'Parabola Alta', fwd: 'Parabola Tesa', sup: 'Gancio del Capitano', supD: 'Spallata che inchioda, poi gancio da basket: il pallone gli cade sulla testa' } },
  { id: 'brollo', name: 'BROLLO', num: 30, full: 'Alberto Brollo', tag: 'VETERANO', skill: 'Esperienza',
    st: { vel: 2, pot: 3, por: 3, res: 3 }, jersey: '#f4f4f4', trim: '#2a4fbf', skin: '#e0a87a', hair: '#8a5a30',
    mv: { atk: 'Colpo Esperto', spc: 'Esperienza', fwd: 'Passaggio del Veterano', sup: 'Colpo visionario', supD: 'Si trasforma in incazzato, scatta, sparisce e riappare dietro l\'avversario' } },
  { id: 'ab', name: 'AB', num: 9, full: 'Abdoul Seck', tag: 'VELOCISTA', skill: 'Velocista potente',
    st: { vel: 5, pot: 4, por: 3, res: 2 }, jersey: '#f4f4f4', trim: '#2fa84f', skin: '#5a3420', hair: '#120a06',
    mv: { atk: 'Colpo Rapido', spc: 'Contropiede Fulmine', air: 'Schiacciata Potente', sup: 'Schiacciata in Testa', supD: 'Salta altissimo e schiaccia il pallone sulla testa dell\'avversario' } },
  { id: 'sponchia', name: 'SPONCHIA', num: 77, full: 'Alessandro Sponchia', tag: 'DIFENSORE', skill: 'Difensore e rimbalzista',
    st: { vel: 3, pot: 4, por: 4, res: 4 }, jersey: '#f4f4f4', trim: '#2fa84f', skin: '#e3a476', hair: '#4a2a14',
    mv: { atk: 'Braccia Lunghe', spc: 'Muro Difensivo', air: 'Rimbalzo', sup: 'Sguardo Seducente', supD: 'Sguardo seducente, gigantografia della faccia e bacio volante: danno e cuoricini' } },
  { id: 'bozzo', name: 'BOZZO', num: 91, full: 'Sean Bozzo', tag: 'VETERANO', skill: 'Esperienza e fisico',
    st: { vel: 2, pot: 4, por: 3, res: 4 }, jersey: '#f4f4f4', trim: '#2a4fbf', skin: '#e0a87a', hair: '#3a2a1a',
    mv: { atk: 'Colpo Solido', spc: 'Fisico in Area', fwd: 'Esperienza in Area', sup: 'Stoppata', supD: 'L\'avversario tira, Sean salta e stoppa: il pallone gli torna addosso' } },
  { id: 'melons', name: 'MELONS', num: 5, full: 'Manuel Meloni', tag: 'INFILTRATO', skill: 'Infiltrato veloce',
    st: { vel: 5, pot: 2, por: 2, res: 2 }, jersey: '#f4f4f4', trim: '#2a4fbf', skin: '#d99a6a', hair: '#2a1a10',
    mv: { atk: 'Colpo Corto', spc: 'Back-door', sup: 'Back Door', supD: 'Si teletrasporta davanti e dietro l\'avversario, riceve il passaggio da dietro e gli tira il pallone in testa' } },
  { id: 'gu', name: 'GU', num: 32, full: 'GU', tag: 'TIRATORE', skill: 'Tiratore tecnico',
    st: { vel: 3, pot: 3, por: 5, res: 4 }, jersey: '#f4f4f4', trim: '#2a4fbf', skin: '#c38a62', hair: '#221913',
    mv: { atk: 'Colpo Corto', spc: 'Doppia Mini-tripla', sup: 'Tripla Catapulta', supD: 'Tiro da dietro la testa: sfonda il muro e fa piovere mattoni' } },
  { id: 'marcy', name: 'MARCY', num: 11, full: 'MARCY', tag: 'VICE CAPITANO', skill: 'Lettura di gioco',
    st: { vel: 3, pot: 3, por: 4, res: 3 }, jersey: '#f4f4f4', trim: '#2a4fbf', skin: '#d2976a', hair: '#37281f',
    mv: { atk: 'Colpo Corto', spc: 'Doppia Stampellata', sup: 'Addetto ai Rooster',
      supD: 'Cappello da cowboy: spalanca tre gabbie e libera i galli' } },
  { id: 'chine', name: 'CHINE', num: 23, full: 'CHINE', tag: 'DIFENSORE', skill: 'Pressione difensiva',
    st: { vel: 4, pot: 3, por: 3, res: 3 }, jersey: '#f4f4f4', trim: '#2a4fbf', skin: '#c08760', hair: '#2e2119',
    mv: { atk: 'Colpo Corto', spc: 'Palleggio e Spallata', sup: 'Pressing alto', supD: 'Si sdoppia in difesa e stringe il cerchio attorno all’avversario' } },
  { id: 'mihalich', name: 'MIHALICH', num: 19, full: 'Marco Mihalich', tag: 'PICCHIATORE', skill: 'Rissoso generoso',
    st: { vel: 3, pot: 4, por: 3, res: 3 }, jersey: '#f4f4f4', trim: '#2a4fbf', skin: '#e2a57c', hair: '#3a2618',
    mv: { atk: 'Colpo Corto', spc: 'Lancio e Testata', sup: 'Rissoso', supD: 'Si butta nella mischia: raffica di pugni a ripetizione' } },
  { id: 'gian', name: 'GIAN', num: 13, full: 'Gianmario Iadicicco', tag: 'REGISTA', skill: 'Passaggi filtranti',
    st: { vel: 4, pot: 3, por: 4, res: 2 }, jersey: '#f4f4f4', trim: '#2a4fbf', skin: '#d39a70', hair: '#1a1410',
    mv: { atk: 'Colpo Corto', spc: 'Passaggio filtrante', sup: 'Facciamo un controllino', supD: 'Chiama la Guardia di Finanza: la motovedetta investe l\'avversario' } },
  { id: 'phil', name: 'PHIL', num: 22, full: 'PHIL', tag: 'TIRATORE', skill: 'Tiro da 3 infallibile',
    st: { vel: 4, pot: 3, por: 4, res: 3 }, jersey: '#f4f4f4', trim: '#2a4fbf', skin: '#e5a582', hair: '#342421',
    mv: { atk: 'Colpo Corto', spc: 'Doppia Tripla a Sorpresa', sup: 'Fadeaway da Tre',
      supD: 'Salta all’indietro: la tripla entra nel canestro apparso sopra il rivale e gli piomba in testa' } },
  { id: 'cippo', name: 'CIPPO', num: 24, full: 'CIPPO', tag: 'NINJA', skill: 'Inventiva e sana follia',
    st: { vel: 4, pot: 3, por: 4, res: 4 }, jersey: '#f4f4f4', trim: '#2a4fbf', skin: '#d39d7b', hair: '#38281f',
    mv: { atk: 'Colpo Corto', spc: 'Scatto Ninja', sup: 'Raffica No Look',
      supD: 'Dà le spalle al rivale e lancia cinque palloni all’indietro sopra la testa' } },
  { id: 'edo', name: 'EDO AR', num: 2, full: 'EDO AR', tag: 'TORO', skill: 'Fisico imponente',
    st: { vel: 3, pot: 3, por: 3, res: 4 }, jersey: '#f4f4f4', trim: '#2a4fbf', skin: '#dea075', hair: '#221b19',
    mv: { atk: 'Colpo Corto', spc: 'Carica del Toro', sup: 'Antiparabola',
      supD: 'Tripla dritta in salita: manda in pezzi due torri gemelle di pietra inventate' } },
  { id: 'edo1', name: 'EDO BA', num: 1, full: 'EDO BA', tag:'TIRATORE', skill:'Tecnica e leggerezza',
    st:{vel:4,pot:3,por:3,res:3}, jersey:'#f4f4f4', trim:'#2a4fbf', skin:'#d29a74', hair:'#282020',
    mv:{atk:'Colpo Corto', spc:'Doppia Sospensione', sup:'Big labbroni',
      supD:'Soffia un bacio gigante che attraversa il campo'} },
  { id: 'lollo', name: 'LOLLO', num: 20, full: 'Lorenzo Grava', tag:'REGISTA', skill:'Regia e palleggio',
    st:{vel:4,pot:3,por:3,res:3}, jersey:'#f4f4f4', trim:'#2a4fbf', skin:'#c58d66', hair:'#25201e',
    mv:{atk:'Colpo Corto',spc:'Penetrazione Lampo',sup:'Dribbling da Papere',
      supD:'Crossover sul posto: rompe la guardia, blocca il rivale e appaiono le paperelle'} },
  { id: 'dscover', name: 'DSCOVER',num:7,full:'Diego Secchieri',tag:'TIRATORE',skill:'Efficace da freddo',
    st:{vel:3,pot:3,por:4,res:3},jersey:'#f4f4f4',trim:'#2a4fbf',skin:'#d59770',hair:'#25211d',
    mv:{atk:'Colpo Corto',spc:'Selfie di Spalle',sup:'Tiro da Freddo',
      supD:'Si trasforma in ghiaccio e spara tre palloni verso la testa del rivale'} },
  { id: 'simo', name: 'SIMO', num: 14, full: 'Simone Rizzo', tag:'ESPLOSIVO', skill:'Esplosivita e palleggio',
    st:{vel:4,pot:3,por:3,res:3},jersey:'#f4f4f4',trim:'#2b53b9',skin:'#d19a76',hair:'#413227',
    mv:{atk:'Colpo Corto',spc:'Arresto e Tiro',sup:'Provocazione',
      supD:'Scompare, ricompare alle spalle, provoca e tira alla testa'} },
  { id: 'paolo', name: 'PAOLO', num: 33, full: 'Paolo Zorzi', tag:'MARATONETA', skill:'Resistenza e corsa',
    st:{vel:4,pot:3,por:3,res:4},jersey:'#f4f4f4',trim:'#2752af',skin:'#db9c72',hair:'#6b4931',
    mv:{atk:'Colpo Corto',spc:'Doppio Passaggio',sup:'42km',
      supD:'Parte come in pista e attraversa il rivale tre volte'} },
  { id: 'nosky', name: 'NOSKY', num: 4, full: 'Gianluca Baldan', tag:'CONTROLLORE', skill:'Tempo e distanza',
    st:{vel:4,pot:3,por:4,res:3},jersey:'#f4f4f4',trim:'#2c53bf',skin:'#d49d7b',hair:'#514139',
    mv:{atk:'Colpo Corto',spc:'Scatto e Tiro',sup:'Sveglia alle 5:00',
      supD:'La sveglia paralizza, poi si presenta alle spalle in divisa'} },
  { id: 'carbonari', name: 'CARBONARI', num: 17, full: 'Amos Carbonari', tag:'TECNICO', skill:'Tecnica e furore',
    st:{vel:3,pot:4,por:3,res:3},jersey:'#f4f4f4',trim:'#2b52b3',skin:'#d8a077',hair:'#463220',
    mv:{atk:'Colpo Corto',spc:'Tabellone in Testa',sup:'Quale schema?',
      supD:'Pensa a meta campo, diventa rosso e scaglia il rivale in alto'} }
];
var MEL_K = 2.2;   // v0.7: moltiplicatore dei danni di Melons (colpi normali e Back-door; la super e' esclusa)
var BRO_K = 1.02;   // v0.7: piccola spinta ai danni di Brollo
var BOZ_K = 0.96;   // v0.14: leggero ridimensionamento dei danni di Bozzo (era oltre il 60%)
CHARS.forEach(function (c) {
  c.hp = 100 + c.st.res * 10;
  c.speed = 0.9 + c.st.vel * 0.25;
  c.reach = 24 + c.st.por * 5;
  c.dmgK = 0.85 + c.st.pot * 0.06;
  if (c.id === 'melons') { c.dmgBase = c.dmgK; c.dmgK *= MEL_K; }   // dmgBase: senza moltiplicatore, usato dalla super   // v0.7: compensa la Back-door rallentata, parabile e con ricarica
  if (c.id === 'brollo') c.dmgK *= BRO_K;
  if (c.id === 'bozzo') c.dmgK *= BOZ_K;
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
var FACES = {}; // gigantografie dei cut-in delle super (Sponchia, Melons)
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
    if (d.face) { var fi = new Image(); fi.onload = function () { FACES[c.id] = fi; }; fi.onerror = function () { console.warn('Gigantografia mancante'); }; fi.src = d.face.src; }
    var img = new Image();
    img.onload = function () {
      SPR[c.id] = { img: img, white: makeWhite(img, img.width, img.height), frames: d.frames, ready: true };
      if (d.srcL) {   // foglio gia' rivolto a sinistra, con i numeri della maglia leggibili
        var imL = new Image();
        imL.onload = function () { SPR[c.id].imgL = imL; SPR[c.id].whiteL = makeWhite(imL, imL.width, imL.height); };
        imL.onerror = function () { console.warn('Foglio sinistro mancante per ' + c.id + ', specchio il destro'); };
        imL.src = d.srcL;
      }
    };
    img.onerror = function () { console.warn('Sprite mancante per ' + c.id + ', uso il segnaposto'); };
    img.src = d.src;
  });
}

// ---------------------------------------------------------------- arena (pixel art disegnata a mano)
var BG = null, BGH = 260;
// v0.3: campi. 0 = palazzetto originale (disegnato), 1-5 = sfondi tematici 16:9 (assets/campi/*.webp) con il campo da basket in basso
var FIELDS = [
  { id: 'palazzetto', name: 'PALAZZETTO' },
  { id: 'isola', name: 'ISOLA TROPICALE' }, { id: 'vulcano', name: 'VULCANO' }, { id: 'luna', name: 'LUNA' },
  { id: 'ghiacciaio', name: 'GHIACCIAIO' }, { id: 'venezia', name: 'VENEZIA' },
  { id: 'barPaolo', name: 'BAR DEI CINESI DA PAOLO' }
];
function loadField(i) {
  var F=FIELDS[i];if(i===0||!F||F.img)return;
  var src=(window.PF_CAMPI||{})[F.id];if(!src)return;
  F.img = new Image();
  F.img.onload = function () { F.ready = true; };
  F.img.onerror = function () { F.failed = true; console.warn('Sfondo campo mancante: ' + F.id); };
  F.img.src = src;
}
function loadFields() { for (var i = 1; i < FIELDS.length; i++) loadField(i); }
function fieldOk(i) { return i === 0 || !!(FIELDS[i] && FIELDS[i].ready); }
// sfondo a tutta altezza: i piedi (GROUND) cadono nel parquet dell'immagine (circa a meta' della fascia del parquet, che occupa il 26% in basso)
function drawFieldBG(F, cam) {
  var Hd = 236, Wd = Math.max(500, VW + 8), top = GROUND + 22 - Hd, im = F.img;
  if(F.id==='barPaolo'){Hd=218;Wd=VW;top=GROUND+22-Hd;}
  var off = VW >= ARENA_W ? -(Wd - VW) / 2 : -(Wd - VW) * (cam / (ARENA_W - VW));
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  if (top > 0) ctx.drawImage(im, 0, 0, im.width, 3, 0, 0, VW, top + 1);   // sopra l'immagine: prolunga la prima riga (cielo)
  ctx.drawImage(im, 0, 0, im.width, im.height, off, top, Wd, Hd);
  ctx.imageSmoothingEnabled = false;
}
function drawFieldThumb(i, x, y, w, h) {
  var F = FIELDS[i];
  if (i === 0) { var sw = 380, sh = sw * h / w; ctx.drawImage(BG, 70, BGH - sh - 4, sw, sh, x, y, w, h); return; }
  if (F.ready) { ctx.imageSmoothingEnabled = true; ctx.drawImage(F.img, x, y, w, h); ctx.imageSmoothingEnabled = false; }
  else { ctx.fillStyle = '#18204a'; ctx.fillRect(x, y, w, h); txt('...', x + w / 2, y + h / 2, 9, '#9fd8ff'); }
}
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

// ---------------------------------------------------------------- audio (WebAudio sintetizzato, nessun file esterno)
// Il contesto audio nasce solo dopo il primo tocco/tasto (obbligatorio su iPhone). Nei test automatici resta spento.
var AU = { ctx: null, master: null, sfx: null, mus: null, noise: null, ready: false, muted: false, music: true, step: 0, nextT: 0, timer: 0 };
try { var _sv = JSON.parse(localStorage.getItem('pf_audio') || '{}'); if (_sv.muted) AU.muted = true; if (_sv.music === false) AU.music = false; } catch (e) {}
function auSave() { try { localStorage.setItem('pf_audio', JSON.stringify({ muted: AU.muted, music: AU.music })); } catch (e) {} }
function auSetup(ctx) {
  AU.ctx = ctx;
  AU.master = ctx.createGain(); AU.master.gain.value = AU.muted ? 0 : 0.8; AU.master.connect(ctx.destination);
  AU.sfx = ctx.createGain(); AU.sfx.gain.value = 0.9; AU.sfx.connect(AU.master);
  AU.mus = ctx.createGain(); AU.mus.gain.value = AU.music ? 0.2 : 0; AU.mus.connect(AU.master);
  var n = Math.floor(ctx.sampleRate), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  AU.noise = buf;
}
function auOn() { return !!AU.ctx && !AU.muted; }
function auUnlock() {
  if (AUTO) return;
  if (AU.ready) { if (AU.ctx && AU.ctx.state !== 'running') { try { AU.ctx.resume(); } catch (e) {} } return; }
  var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try {
    var c = new C(); auSetup(c);
    if (c.resume) c.resume();
    var b = c.createBuffer(1, 1, 22050), sr = c.createBufferSource(); sr.buffer = b; sr.connect(c.destination); sr.start(0); // sblocco iOS
    AU.ready = true; auMusicRestart();
  } catch (e) { AU.ctx = null; }
}
['touchend', 'pointerup', 'click', 'keydown'].forEach(function (n) { window.addEventListener(n, auUnlock, true); });
document.addEventListener('visibilitychange', function () {
  if (!AU.ctx || !AU.ctx.suspend) return;
  try { if (document.hidden) AU.ctx.suspend(); else if (AU.ready) AU.ctx.resume(); } catch (e) {}
});
function auApply() {
  if (!AU.ctx) return;
  AU.master.gain.value = AU.muted ? 0 : 0.8;
  AU.mus.gain.value = AU.music ? 0.2 : 0;
  auMusicRestart();
}
function toggleMute() { AU.muted = !AU.muted; auSave(); auApply(); }
function toggleMusic() { AU.music = !AU.music; auSave(); auApply(); }

function tone(f0, f1, dur, type, vol, delay, dst) {
  if (!auOn()) return;
  var c = AU.ctx, t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(f0, t);
  if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dst || AU.sfx); o.start(t); o.stop(t + dur + 0.03);
}
function noise(dur, vol, f0, f1, ftype, delay, dst) {
  if (!auOn()) return;
  var c = AU.ctx, t = c.currentTime + (delay || 0), s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
  s.buffer = AU.noise; s.loop = true;
  fl.type = ftype || 'lowpass'; fl.frequency.setValueAtTime(f0, t); if (f1) fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(dst || AU.sfx); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.03);
}
// voce da cabinato: sega filtrata da due formanti. sil = [[F1, F2, durata s], ...]
function voice(sil, delay, f0, vol) {
  if (!auOn()) return;
  var c = AU.ctx, t = c.currentTime + (delay || 0), tot = 0, i;
  sil.forEach(function (q) { tot += q[2]; });
  var o = c.createOscillator(), b1 = c.createBiquadFilter(), b2 = c.createBiquadFilter(), g = c.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * 0.86, t + tot);
  b1.type = 'bandpass'; b2.type = 'bandpass'; b1.Q.value = 7; b2.Q.value = 9;
  var acc = 0;
  for (i = 0; i < sil.length; i++) { b1.frequency.setValueAtTime(sil[i][0], t + acc); b2.frequency.setValueAtTime(sil[i][1], t + acc); acc += sil[i][2]; }
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.5), t + 0.03);
  g.gain.setValueAtTime(Math.max(0.0002, vol || 0.5), t + tot - 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + tot);
  o.connect(b1); o.connect(b2); b1.connect(g); b2.connect(g); g.connect(AU.sfx); o.start(t); o.stop(t + tot + 0.03);
}
function mtof(n) { return 440 * Math.pow(2, (n - 69) / 12); }
var SFX = {
  swingP: function () { noise(0.08, 0.16, 1800, 5000, 'highpass'); },
  swingK: function () { noise(0.13, 0.22, 900, 3500, 'bandpass'); tone(160, 90, 0.08, 'triangle', 0.1); },
  hitP: function () { noise(0.07, 0.5, 3000, 700, 'bandpass'); tone(230, 70, 0.1, 'square', 0.32); },
  hitK: function () { noise(0.14, 0.62, 2200, 250, 'lowpass'); tone(150, 38, 0.18, 'sawtooth', 0.4); tone(90, 40, 0.2, 'square', 0.25); },
  block: function () { tone(880, 520, 0.06, 'square', 0.2); noise(0.05, 0.3, 4000, 2500, 'bandpass'); },
  jump: function () { tone(240, 640, 0.13, 'square', 0.16); },
  land: function () { noise(0.06, 0.18, 700, 200, 'lowpass'); },
  special: function () { tone(280, 1100, 0.3, 'sawtooth', 0.22); tone(560, 1700, 0.26, 'square', 0.1, 0.05); noise(0.25, 0.12, 800, 4000, 'bandpass'); },
  super: function () { [262, 330, 392, 523, 659, 784, 1046].forEach(function (f, i) { tone(f, f, 0.09, 'square', 0.17, i * 0.055); });
    tone(130, 32, 0.7, 'sawtooth', 0.42, 0.1); noise(0.6, 0.35, 400, 6000, 'bandpass', 0.05); },
  ko: function () { noise(0.55, 0.6, 3200, 200, 'lowpass'); tone(520, 40, 0.95, 'sawtooth', 0.35); voice([[500, 1900, 0.13], [500, 900, 0.3]], 0.15, 120, 0.4); },
  round: function (n) { [392, 523, 659].forEach(function (f, i) { tone(f, f, 0.1, 'square', 0.16, i * 0.09); });
    voice([[800, 1250, 0.18], [350, 800, 0.28]], 0.02, 125, 0.45); },
  fight: function () { tone(523, 523, 0.14, 'square', 0.18); tone(659, 659, 0.14, 'square', 0.14); tone(784, 784, 0.3, 'square', 0.16, 0.12);
    voice([[300, 2300, 0.12], [800, 1300, 0.34]], 0, 135, 0.55); },
  win: function () { [523, 659, 784, 1046, 784, 1046].forEach(function (f, i) { tone(f, f, 0.14, 'square', 0.17, i * 0.12); }); },
  rage: function () { tone(70, 160, 0.75, 'sawtooth', 0.42); tone(140, 320, 0.55, 'square', 0.16, 0.12); noise(0.75, 0.32, 300, 3200, 'bandpass');
    voice([[300, 1500, 0.2], [200, 900, 0.45]], 0.1, 95, 0.55); },
  cutin: function () { tone(1568, 1568, 0.6, 'sine', 0.22); tone(2349, 2349, 0.5, 'sine', 0.14, 0.07); tone(3136, 3136, 0.45, 'sine', 0.08, 0.14);
    noise(0.55, 0.16, 1800, 700, 'bandpass', 0.35); tone(520, 330, 0.5, 'triangle', 0.12, 0.3); },
  kiss: function () { tone(900, 1700, 0.09, 'sine', 0.22); noise(0.04, 0.22, 4500, 3000, 'highpass'); tone(1700, 2300, 0.1, 'sine', 0.16, 0.08); },
  heartHit: function () { [784, 988, 1319, 1568].forEach(function (f, i) { tone(f, f, 0.12, 'sine', 0.18, i * 0.06); }); noise(0.1, 0.3, 3000, 600, 'bandpass'); },
  dribble: function () { tone(170, 62, 0.09, 'sine', 0.42); noise(0.05, 0.2, 400, 120, 'lowpass'); },
  ballHit: function () { tone(210, 70, 0.12, 'sine', 0.45); noise(0.08, 0.35, 1500, 300, 'bandpass'); },
  wave: function () { tone(180, 900, 0.35, 'sawtooth', 0.22); tone(360, 1500, 0.3, 'square', 0.1, 0.03); noise(0.35, 0.2, 600, 5000, 'bandpass'); },
  meterUp: function () { tone(660, 990, 0.09, 'sine', 0.2); tone(990, 1320, 0.12, 'sine', 0.16, 0.07); },
  roosterDoor: function () {
    noise(.09,.25,1000,3100,'bandpass');tone(870,590,.12,'triangle',.23);
  },
  roosterCluck: function () {
    tone(480,660,.09,'square',.12);tone(870,710,.115,'triangle',.15,.075);
  },
  nosAlarm: function () {
    for(var i=0;i<6;i++){
      tone(1400+i%2*320,1210,.09,'triangle',.25,i*.049);
      tone(2210+i%2*380,2040,.065,'sine',.12,.007+i*.049);
    }
  },
  nosRequest: function () {
    voice([[510,1290,.105],[420,1700,.095],[590,1200,.10],[360,1740,.10],[470,1150,.135]],.01,121,.37);
  },
  paoStart: function () { tone(610,1050,.11,'triangle',.23);tone(920,1320,.15,'sine',.16,.08); },
  simoCall: function (n) {
    if(n)voice([[440,1540,.105],[525,1770,.105],[620,1150,.135]],.012,158,.39);
    else voice([[520,1600,.13],[360,2040,.105]],.012,178,.41);
  },
  bdTell: function () { noise(0.3, 0.25, 600, 3000, 'bandpass'); tone(700, 1400, 0.18, 'sine', 0.14); },
  meterDown: function () { tone(330, 150, 0.16, 'sawtooth', 0.2); noise(0.08, 0.12, 900, 200, 'lowpass'); },
  click: function () { tone(660, 880, 0.05, 'square', 0.12); }
};
function sfx(name, a) { if (!AU.ctx || AU.muted) return; try { SFX[name](a); } catch (e) {} }

// musichetta a 8 bit in loop (sequencer con anticipo): 64 passi da 1/16, giro Am-F-C-G-Am-F-G-E
var MUS_CH = [57, 53, 48, 55, 57, 53, 55, 52];            // radici (MIDI) dei 8 accordi
var MUS_MIN = [1, 0, 0, 0, 1, 0, 0, 0];                    // 1 = terza minore, 0 = maggiore (E maggiore = dominante)
var MUS_ARP = [0, 1, 2, 3, 2, 1, 2, 1];
function musStep(step, t) {
  var c = AU.ctx, ch = (step >> 3) & 7, s = step & 7, root = MUS_CH[ch], third = root + (MUS_MIN[ch] ? 3 : 4);
  var tones = [root + 12, third + 12, root + 19, root + 24];
  function nt(f, d, type, vol, dst) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(AU.mus); o.start(t); o.stop(t + d + 0.02);
  }
  nt(mtof(tones[MUS_ARP[s]]), 0.1, 'square', 0.22);                               // arpeggio
  if (s === 0 || s === 3 || s === 6) nt(mtof(root - 12 + (s === 3 ? 12 : 0)), 0.16, 'triangle', 0.5); // basso
  if ((step & 7) === 0 || (step & 15) === 10) { var o = c.createOscillator(), g = c.createGain();                // cassa
    o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.09);
    g.gain.setValueAtTime(0.6, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11); o.connect(g); g.connect(AU.mus); o.start(t); o.stop(t + 0.13); }
  if (s === 4 || (step & 1)) { var ns = c.createBufferSource(), fl = c.createBiquadFilter(), gg = c.createGain(), sn = s === 4;      // rullante / charleston
    ns.buffer = AU.noise; fl.type = sn ? 'bandpass' : 'highpass'; fl.frequency.value = sn ? 1800 : 7000;
    gg.gain.setValueAtTime(sn ? 0.45 : 0.1, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + (sn ? 0.12 : 0.03));
    ns.connect(fl); fl.connect(gg); gg.connect(AU.mus); ns.start(t, Math.random() * 0.4); ns.stop(t + 0.15); }
}
function auPump() {
  if (!AU.ctx || AU.ctx.state !== 'running') return;
  var dt = 60 / 148 / 4;
  if (AU.nextT < AU.ctx.currentTime) AU.nextT = AU.ctx.currentTime + 0.05;
  while (AU.nextT < AU.ctx.currentTime + 0.25) { musStep(AU.step, AU.nextT); AU.nextT += dt; AU.step = (AU.step + 1) & 63; }
}
function auMusicRestart() {
  if (AU.timer) { clearInterval(AU.timer); AU.timer = 0; }
  if (AU.ctx && AU.music && !AU.muted && AU.ready) { AU.nextT = 0; AU.timer = setInterval(auPump, 60); auPump(); }
}

// ---------------------------------------------------------------- input
function newInput() { return { left: 0, right: 0, up: 0, down: 0, pun: 0, kck: 0, spc: 0, sup: 0 }; }
var keyIn = newInput(), touchIn = newInput(), cpuIn = [newInput(), newInput()];
// Tastiera: frecce = direzioni; A = pulsante A (pugno), S = pulsante B (calcio), D speciale, F super (in alternativa J, K, L, ;)
var KEYMAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  KeyA: 'pun', KeyJ: 'pun', KeyS: 'kck', KeyK: 'kck', KeyD: 'spc', KeyL: 'spc', KeyF: 'sup', Semicolon: 'sup' };
var menuKey = null;
window.addEventListener('keydown', function (e) {
  var k = KEYMAP[e.code];
  if (k) { keyIn[k] = 1; e.preventDefault(); }
  if (!e.repeat) {
    menuKey = e.code;
    if (e.code === 'KeyM') toggleMusic();
    if (e.code === 'KeyN') toggleMute();
  }
});
window.addEventListener('keyup', function (e) { var k = KEYMAP[e.code]; if (k) keyIn[k] = 0; });
window.addEventListener('blur', function () { for (var k in KEYMAP) keyIn[KEYMAP[k]] = 0; });

// controlli touch (coordinate in px CSS)
var CTRL = { pad: { x: 0, y: 0, r: 0 }, btn: [] };
function layoutControls() {
  var m = 10;
  var ring=Math.max(45,Math.min(64,Math.round(CH*.16)));
  CTRL.pad = {x:safe.l+ring+25,y:CH-safe.b-ring-20,r:ring,kx:0,ky:0,sector:-1};
  clearTouch();
  // 4 pulsanti a rombo a destra: A (sinistra, = pugno), B (basso, = calcio), SPECIALE (destra), SUPER (alto). Diametro >= 68 px.
  var r = Math.max(34, Math.round(CH * 0.088)), d = Math.round((2 * r + 7) / Math.SQRT2);
  var cx = CW - safe.r - m - d - r, cy = CH - safe.b - m - d - r;
  CTRL.btn = [
    { id: 'pun', label: 'A',       x: cx - d, y: cy,     r: r, col: '#e74c3c' },
    { id: 'kck', label: 'B',       x: cx,     y: cy + d, r: r, col: '#e67e22' },
    { id: 'spc', label: 'SPECIALE', x: cx + d, y: cy,    r: r, col: '#2a7fff' },
    { id: 'sup', label: 'SUPER',   x: cx,     y: cy - d, r: r, col: '#ffb000' }
  ];
}
var pointers = {}, joyPointer=null;  // Un pollice per il joystick, a destra il multi-touch rimane libero.
function padDir(pt){
  var p=CTRL.pad,dx=pt.x-p.x,dy=pt.y-p.y,d=Math.hypot(dx,dy);
  var zone=p.r*(pt.engaged?.12:.19);
  if(d<zone){pt.engaged=false;return;}
  pt.engaged=true;
  var ax=dx/d,ay=dy/d,gate=.365;
  if(ax < -gate) touchIn.left=1; if(ax>gate) touchIn.right=1;
  if(ay < -gate) touchIn.up=1; if(ay>gate) touchIn.down=1;
  touchIn.joySlide=touchIn.down&&(touchIn.left||touchIn.right);
  p.kx=ax*Math.min(d,p.r*.62);p.ky=ay*Math.min(d,p.r*.62);
  p.sector=(Math.round(Math.atan2(touchIn.down-touchIn.up,touchIn.right-touchIn.left)*4/Math.PI)+8)%8;
}
function recomputeTouch(){
  touchIn.left=touchIn.right=touchIn.up=touchIn.down=0;
  touchIn.pun=touchIn.kck=touchIn.spc=touchIn.sup=touchIn.joySlide=0;
  CTRL.pad.kx=CTRL.pad.ky=0;CTRL.pad.sector=-1;
  if(joyPointer!==null&&pointers[joyPointer])padDir(pointers[joyPointer]);
  for(var id in pointers){
    var p=pointers[id];
    if(p.kind!=='pad'&&p.kind!=='menu')touchIn[p.kind]=1;
  }
}
function clearTouch(){pointers={};joyPointer=null;recomputeTouch();}
function controlsActive(){return isTouch&&!portrait&&game.screen==='fight';}
cv.addEventListener('pointerdown', function (e) {
  e.preventDefault();
  if (e.pointerType === 'touch') isTouch = true;
  tapped = true;
  var x = e.clientX, y = e.clientY, kind = null;
  if (audioTap((x * DPR) / S, (y * DPR) / S)) return;
  if (controlsActive()) {
    var dp = CTRL.pad, d = Math.hypot(x - dp.x, y - dp.y);
    if (joyPointer===null&&d<dp.r+20&&x<CW/2) { kind='pad';joyPointer=e.pointerId; }
    var bestD = 1e9;
    for (var i = 0; i < CTRL.btn.length && kind !== 'pad'; i++) {   // il pulsante piu' vicino entro raggio + margine
      var b = CTRL.btn[i], dd = Math.hypot(x - b.x, y - b.y);
      if (dd < b.r + 8 && dd < bestD) { bestD = dd; kind = b.id; }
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
function release(e) { if(e.pointerId===joyPointer)joyPointer=null;delete pointers[e.pointerId];recomputeTouch(); }
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, release); });
['touchstart', 'touchmove', 'touchend', 'gesturestart', 'dblclick', 'contextmenu'].forEach(function (n) {
  document.addEventListener(n, function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
});
document.addEventListener('visibilitychange',clearTouch);
window.addEventListener('blur',clearTouch);

var tapped = false;
function vibe(ms) { if (isTouch && tapped && !AUTO && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

// ---------------------------------------------------------------- stato di gioco
var game = {
  screen: 'title', level: 1, sel: 0, p1: 0, p2: 1, t: 0,
  mode:'free', titleMode:0, arcade:null,
  fighters: [], projs: [], fx: [], round: 1, wins: [0, 0], timer: 99, phase: 'intro', phaseT: 0,
  hitstop: 0, shake: 0, cam: 0, banner: null, superFreeze: 0, result: null, menuSel: 0, matches: 0,
  field: 0, fieldSel: 0, cutin: null, flash: 0,
  cnt: [{}, {}]   // contatori per i test: mosse usate / parate
};
window.PF = { version: VERSION, game: game, touchIn: touchIn, keyIn: keyIn, CHARS: CHARS, errors: [], AU: AU };

function makeFighter(ci, side) {
  var c = CHARS[ci];
  return { c: c, side: side, x: side === 0 ? ARENA_W / 2 - 70 : ARENA_W / 2 + 70, y: 0, vx: 0, vy: 0,
    dir: side === 0 ? 1 : -1, hp: c.hp, meter: 0, state: 'idle', t: 0, mv: null, stun: 0, kb: 0,
    bdCd: 0, guCd: 0, philCd: 0, dsCd: 0, paoloCd: 0, nosCd: 0, carCd: 0, flash: 0, invul: 0, buf: { pun: 0, kck: 0, spc: 0, sup: 0 }, prev: { pun: 0, kck: 0, spc: 0, sup: 0 }, crouch: false, guard: false, blockLow: false,
    lastHitT: 0, hitsTaken: 0, hearts: 0, landPose: null, ai: { hold: newInput(), holdT: 0, thinkT: 0, blockT: 0, hist: [] } };
}

function startMatch() {
  game.wins = [0, 0]; game.round = 1; game.matches++;
  startRound();
  game.screen = 'fight';
}
function startRound() {
  game.fighters = [makeFighter(game.p1, 0), makeFighter(game.p2, 1)];
  game.projs = []; game.fx = []; game.timer = 99; game.phase = 'intro'; game.phaseT = 0;
  game.hitstop = 0; game.superFreeze = 0; game.banner = null; game.tick = 0; game.cutin = null; game.flash = 0;
}

// ---------------------------------------------------------------- mosse
function fwdHeld(f, inp) { return f.dir > 0 ? inp.right : inp.left; }
function backHeld(f, inp) { return f.dir > 0 ? inp.left : inp.right; }
function other(f) { return game.fighters[1 - f.side]; }

function count(f, k) { var c = game.cnt[f.side]; c[k] = (c[k] || 0) + 1; }
function doMove(f, mv) {
  f.state = 'move'; f.mv = mv; f.t = 0; mv.hit = false; f.guard = false;
  f.crouch = mv.pose === 'sweep';
  if (!mv.air && f.y <= 0) f.vx = 0;
  count(f, mv.stat || mv.pose);
  if (mv.pose === 'attack') sfx('swingP'); else if (mv.pose === 'kick' || mv.pose === 'sweep' || mv.pose === 'jumpkick') sfx('swingK');
}

// Mosse normali. kind: 'pun' | 'kck'. low = tenendo giu' -> sgambetto (colpisce basso: si para solo accovacciati).
// air = in salto -> calcio volante (colpisce alto: si para solo in piedi).
function normalMove(f, kind, low, air) {
  var c = f.c, fast = c.st.vel >= 5, K = kind === 'kck';
  if (air) {
    return { name: '', pose: 'jumpkick', stat: 'jumpkick', dur: 999, air: true,
      upd: function (f, t) {
        if (t >= 2) hitbox(f, { x0: 6, x1: c.reach + (K ? 12 : 4), y0: -8, y1: 46, dmg: K ? 9 : 7, stun: 16, kb: 2.6, lvl: 'high' });
        if (f.y <= 0) endMove(f);
      } };
  }
  if (low) {
    var sl = (K ? 8 : 5) - (fast ? 1 : 0);
    return { name: '', pose: 'sweep', stat: 'sweep', low: true, dur: K ? 30 : 22,
      upd: function (f, t) {
        if (t >= sl && t < sl + 5) hitbox(f, { x0: 4, x1: c.reach + 4, y0: 0, y1: 22, dmg: K ? 8 : 5, stun: K ? 20 : 13, kb: K ? 3 : 1.6, lvl: 'low' });
      } };
  }
  if (K) {
    var sk = fast ? 7 : 9;
    return { name: '', pose: 'kick', stat: 'kick', dur: fast ? 27 : 31,
      upd: function (f, t) {
        if (t >= sk && t < sk + 5) hitbox(f, { x0: 4, x1: c.reach + 10, y0: 22, y1: 82, dmg: 10, stun: 18, kb: 3.2 });
      } };
  }
  var su = fast ? 4 : 6;
  return { name: '', pose: 'attack', stat: 'punch', dur: fast ? 18 : 22,
    upd: function (f, t) {
      if (t >= su && t < su + 5) hitbox(f, { x0: 4, x1: c.reach, y0: 40, y1: 70, dmg: 7, stun: 14, kb: 2.2 });
    } };
}
function proj(f, o) {
  var p = { owner: f.side, x: f.x + f.dir * 22, y: o.y || 52, vx: o.vx * f.dir, vy: o.vy || 0, g: o.g || 0,
    dmg: o.dmg, r: o.r || 5, life: o.life || 160, kind: o.kind || 'ball', home: o.home || 0, arc: !!o.arc,
    unblock: !!o.unblock, kd: !!o.kd, name: o.name, stun: o.stun || 16, hearts: o.hearts || 0, bounce: !!o.bounce,
    noBoost: !!o.noBoost, big: !!o.big, highArc: !!o.highArc, radiusVisual: o.radiusVisual || 0, trail: (o.kind || 'ball') === 'kiss' ? null : [], hitDone: false };
  if (f.mv && f.mv.spcTok && f.mv.spcTok.res === null) { p.spcTok = f.mv.spcTok; p.spcTok.proj++; }   // proiettile di una SPECIALE: l'esito conta per la barra
  game.projs.push(p); return p;
}
function arcTo(f, target, T, yStart, yEnd) {
  // vx, vy per cadere sul bersaglio dopo T frame
  var g = 0.2, vx = (target - (f.x + f.dir * 22)) / T;
  var vy = ((yEnd - yStart) - 0.5 * -g * T * T) / T; // altitudine: y cresce verso l'alto
  return { vx: vx * f.dir, vy: vy, g: g };
}
function clampN(v, a, b) { return Math.max(a, Math.min(b, v)); }
// Super "in testa": salta sull'avversario e lo colpisce dall'alto (stoppata di Bozzo, schiacciata di AB). Pose dedicate:
// k.pre = carica, k.up = salita, k.poseSlam = discesa/colpo, k.down (opz.) = dopo l'impatto, k.land = atterraggio; k.slam = velocita' di discesa.
var BIG_R = 6.5;                  // v0.5: raggio del pallone: diametro 13 px logici = ~0,9 volte la larghezza della testa (12-16 px)
// Super "in testa": salta sull'avversario e lo colpisce dall'alto (stoppata di Bozzo, schiacciata di AB). Pose dedicate:
// k.pre = carica, k.up = salita, k.poseSlam = discesa/colpo, k.down (opz.) = dopo l'impatto, k.land = atterraggio; k.slam = velocita' di discesa.
// v0.4: k.ball = posizione del pallone grande (dx, altezza) per ogni posa; segue la mano e all'impatto colpisce la testa con un lampo e rimbalza via.
function headSuper(name, k) {
  return { name: name, pose: k.pre, stat: 'super', dur: 150, armor: true, nopush: true, freeze: k.cutin ? 0 : undefined,
    upd: function (f, t) {
      var mv = f.mv, o = other(f);
      if (t === 0 && k.cutin) {
        game.cutin = { side: f.side, id: k.cutin }; game.superFreeze = CUTIN_N; game.superBy = f.side; sfx('cutin');
      }
      if (mv.flash > 0) mv.flash--;
      if (t < k.wind) { f.vx = 0; mv.pose = k.pre; mv.ball = k.ball[k.pre] ? function () { return k.ball[k.pre]; } : null; return; }
      if (t === k.wind) { f.vy = k.vy; f.y = 1; f.vx = 0; }
      if (!mv.slam) {
        var tr = f.vy > 0 ? Math.max(3, f.vy / GRAV) : 3;                    // v0.5: arriva sopra la testa dell'avversario esattamente all'apice del salto
        f.vx = clampN((o.x - f.dir * 28 - f.x) / tr, -8, 8);
        mv.pose = k.up;
        if (f.vy <= 0 && (Math.abs(o.x - f.x) < 30 || f.vy < -3.5)) { mv.slam = true; f.vy = -k.slam; f.vx *= 0.2; mv.pose = k.poseSlam; }
      } else {
        mv.pose = (mv.hit && k.down) ? k.down : k.poseSlam;
        hitbox(f, { x0: -20, x1: 20, y0: -74, y1: 8, dmg: k.dmg, stun: 40, kb: 0, kd: true, unblock: true,
          onHit: function () { game.shake = 12; vibe(60); spark(o.x, o.y + 80, '#ffe070'); mv.flash = 8; sfx('ballHit');
            game.fx.push({ k: 'flash', x: o.x, y: o.y + 80, life: 9, t: 0 });
            if (k.hop) { f.vy = 3.2; f.vx = -f.dir * 2; } } });
      }
      // v0.5: pallone proporzionato sovrapposto a quello dello sprite, resta in mano fino all'atterraggio (niente doppio pallone)
      var pos = k.ball[mv.pose];
      mv.ball = pos ? function () { return pos; } : null;
      if (f.y <= 0 && t > k.wind + 4) { if (mv.slam) game.shake = Math.max(game.shake, 5); endMove(f, 12, k.land); }
    } };
}
// v0.5: colpo con direzione esplicita (Jurgi di spalle all'avversario colpisce all'indietro: f.dir e' girato per il disegno)
function hitToward(f, td, box) { var d = f.dir; f.dir = td; hitbox(f, box); f.dir = d; }
// v0.6: teletrasporto di Melons: lascia un'immagine residua nel punto di partenza, una scia luminosa verso l'arrivo e un lampo
function bdJump(f, o, nx, pose) {
  var ox = f.x;
  game.fx.push({ k: 'ghost', id: f.c.id, pose: pose || 'bdStart', x: ox, y: f.y, dir: f.dir, life: 22, t: 0 });
  game.fx.push({ k: 'streak', x0: ox, x1: nx, y: f.y + 44, life: 12, t: 0 });
  for (var i = 0; i < 8; i++) spark(ox, f.y + 20 + i * 8, '#bfe9ff');
  f.x = nx; f.dir = o.x > f.x ? 1 : -1;
  game.fx.push({ k: 'flash', x: nx, y: f.y + 44, life: 9, t: 0 });
  for (i = 0; i < 8; i++) spark(nx, f.y + 20 + i * 8, '#ffffff');
  sfx('special');
}
// GU: i tiri rapidi puntano alla testa all'uscita; la super colpisce
// solo nella zona visibile di caduta dei mattoni, non con il pallone.
var GU_FLIGHT = 43, GU_RAIN = 21, GU_BREAK_Y = 118, GU_WIDTH = 44;
function guMini(f) {
  var o = other(f), T = 19, startX = f.x + f.dir * 16, startY = f.y + 90, g = 0.30;
  var endX = clampN(o.x + (o.vx + o.kb) * 6, 16, ARENA_W - 16);
  var p = proj(f, { kind: 'guMini', vx: ((endX - startX) / T) * f.dir,
    vy: (o.y + 76 - startY) / T + g * (T + 1) / 2, y: startY, g: g,
    arc: true, highArc: true, radiusVisual: 4.6, dmg: 6, r: 5, life: 38, stun: 10, bounce: true, name: 'mini-tripla' });
  p.x = startX;
  sfx('swingP');
}
function guCatapult(f) {
  var o = other(f);
  var x = clampN(o.x, 18, ARENA_W - 18);
  game.fx.push({ k: 'guCatapult', owner: f.side, x: x, y: GU_BREAK_Y, fromX: f.x + f.dir * 20,
    fromY: f.y + 93, life: GU_FLIGHT + GU_RAIN + 32, t: 0, dir: f.dir, debris: [] });
  sfx('swingP');
}
function guArc(e, t) {
  var u = clampN(t / GU_FLIGHT, 0, 1);
  return { x: e.fromX + (e.x - e.fromX) * u, y: e.fromY + (e.y - e.fromY) * u + 4 * 77 * u * (1 - u) };
}
function updateGuCatapult(e) {
  var a = e.t - GU_FLIGHT;
  if (a === 0) {
    var impact = guArc(e, GU_FLIGHT);
    for (var i = 0; i < 18; i++) {
      var j = i % 6, row = Math.floor(i / 6);
      e.debris.push({ x: impact.x - 20 + j * 8, y: impact.y - row * 8,
        vx: (j - 2.5) * 0.43, vy: 2.5 + (i % 4) * 0.35, spin: (i % 2 ? -1 : 1) * (0.08 + (i % 3) * 0.03), shade: i % 3 });
    }
    game.shake = Math.max(game.shake, 10);
    game.fx.push({ k: 'flash', x: e.x, y: GU_BREAK_Y, life: 10, t: 0, red: true });
    spark(e.x, GU_BREAK_Y, '#ffc183'); sfx('ballHit'); sfx('hitK'); vibe(40);
  }
  if (a >= 0) for (var i = 0; i < e.debris.length; i++) {
    var b = e.debris[i];
    if (b.y > 3 || b.vy > 1) { b.vy -= 0.36; b.x += b.vx; b.y += b.vy; if (b.y <= 3) { b.y = 3; b.vy *= -0.29; b.vx *= 0.45; } }
  }
  if (game.phase === 'fight' && a >= GU_RAIN && a <= GU_RAIN + 9 && !e.struck) {
    var f = game.fighters[e.owner], o = other(f), head = hurt(o).y1;
    // Una sola collisione, durante la pioggia; salto, scatto o guardia alta danno una difesa.
    if (!o.invul && o.state !== 'ko' && o.state !== 'down' && Math.abs(o.x - e.x) <= 29 && head <= 102 && head >= 52) {
      e.struck = true;
      damage(f, o, { dmg: 25, stun: 28, kb: 3, kd: true, lvl: 'high', onHit: function () {
        game.shake = Math.max(game.shake, 13); sfx('ballHit'); spark(o.x, head, '#ffc183');
      } }, true);
    }
  }
}
var BOZZO_AURA_RADIUS = 56;  // portata orizzontale: v0.9 era 48
var MARCY_T1 = 9, MARCY_T2 = 20, MARCY_D1 = 5, MARCY_D2 = 6;   // v0.14: Doppia Stampellata piu' lenta e corta (v0.13: frame 7 e 17, danni 6+7, portata 40/47)
var VICE_THROW = 27, VICE_FLIGHT = 34;
function viceBoardPos(e) {
  var t = e.t, u = clampN(t / VICE_FLIGHT, 0, 1);
  return { x: e.fromX + (e.x - e.fromX) * u,
    y: Math.min(GROUND - 10, e.fromY + (e.targetY - e.fromY) * u + 4 * 67 * u * (1 - u)) };
}
function releaseViceBoard(f) {
  var o = other(f);
  game.fx.push({ k: 'viceBoard', owner: f.side, x: clampN(o.x, 16, ARENA_W - 16), fromX: f.x + f.dir * 21,
    fromY: f.y + 47, targetY: hurt(o).y1 + 2, life: VICE_FLIGHT + 14, t: 0, dir: f.dir, struck: false });
  sfx('swingP');
}
function updateViceBoard(e) {
  if (e.struck || game.phase !== 'fight') return;
  var f = game.fighters[e.owner], o = other(f);
  if (o.state === 'ko') { e.life = 0; return; }
  // Il bersaglio non è una posizione fissa: anche l'ultimo fotogramma segue la testa.
  e.x = o.x;
  e.targetY = o.state === 'down' && o.y <= 0 ? 20 : hurt(o).y1 + 2;
  if (e.t < VICE_FLIGHT) return;
  e.struck = true; e.hitX = e.x; e.hitY = e.targetY; e.hitT = e.t; e.life = e.t + 10;
  damage(f, o, { dmg: 24, stun: 28, kb: 2.7, kd: true, lvl: 'high', unblock: true, onHit: function () {
    game.shake = Math.max(game.shake, 9); sfx('ballHit'); spark(e.hitX, e.hitY, '#fff3a2');
  } }, true);
}
var CH_RUN = 8, CH_DUR = 25, CH_VX = 5.0, CH_DMG = 15;   // v0.14: Palleggio e Spallata piu' rapida (era 17 frame di corsa, 36 totali)
function chineOrbitPos(x, t, copy) {
  var theta = (t - 10) * Math.PI / 15 - Math.PI / 2 + copy * Math.PI;
  var depth = Math.sin(theta);
  return { x: clampN(x + Math.cos(theta) * 44, 16, ARENA_W - 16), depth: depth, dir: Math.cos(theta) < 0 ? 1 : -1 };
}
// v0.16 MIHALICH: lancio del pallone in testa e testata; super RISSOSO = raffica di pugni (8 colpi, ~25 danni)
var MI_THROW = 8, MI_DUR = 46, MI_VX = 5.5, MI_BALL = 4, MI_HEAD = 6, RS_HITS = 8;
// v0.16 GIAN: passaggio filtrante a rimbalzo; super = motovedetta della Guardia di Finanza (24 danni base, non parabile, si evita saltando)
var GI_REL = 8, GI_DMG = 10, BOAT_V = 5.4, BOAT_LEN = 118, BOAT_DMG = 24, BOAT_DUR = 56;
function boatRider(e) {
  var f = game.fighters[e.owner];
  return e.riding && f.state === 'move' && f.mv && f.mv.gdfLaunch === e.launch ? f : null;
}
function updateGdfBoat(e) {
  e.x += e.dir * BOAT_V;
  if (e.x < -260 || e.x > ARENA_W + 260) { e.life = 0; return; }
  if (game.phase !== 'fight') { e.riding = false; return; }
  var f = game.fighters[e.owner], o = other(f), front = e.x + e.dir * BOAT_LEN / 2;
  var helm = e.x - e.dir * 9;
  if (!e.boarded && f.state === 'move' && f.mv && f.mv.gdfLaunch === e.launch &&
      (helm - f.x) * e.dir >= -3) {
    e.riding = e.boarded = true; f.y = 0; f.vy = 0;
  }
  if (boatRider(e)) {
    // A bordo non può attraversare il rivale: scende prima del sorpasso o alla fine della Super.
    if ((o.x - helm) * e.dir < 25 || helm < 13 || helm > ARENA_W - 13) e.riding = false;
    else { f.x = helm; f.dir = o.x >= helm ? 1 : -1; f.y = 0; f.vy = 0; }
  }
  if (e.struck || o.invul || o.state === 'ko' || o.state === 'down') return;
  if ((e.dir > 0 ? front >= o.x - 8 : front <= o.x + 8) && Math.abs(e.x - o.x) < BOAT_LEN && o.y < 46) {
    e.struck = true;
    damage(f, o, { dmg: BOAT_DMG, stun: 30, kb: 5, kd: true, unblock: true, lvl: 'mid', onHit: function () {
      game.shake = Math.max(game.shake, 12); vibe(60); sfx('ballHit'); spark(o.x, o.y + 40, '#bfe9ff');
      game.fx.push({ k: 'flash', x: o.x, y: o.y + 40, life: 9, t: 0 }); } }, true);
  }
}
// Phil: mini triple parabili, poi un fadeaway con canestro visibile e schiacciata verticale del pallone.
var PHIL_GAP = 71, PHIL_FLY = 29, PHIL_DROP = 28;
function philBehind(f, o) {
  var side = o.x >= f.x ? 1 : -1;
  var room = side > 0 ? ARENA_W - 16 - o.x : o.x - 16;
  if (room < 34) side = -side;     // quando il muro non lascia spazio, mantiene la distanza dall'altro lato
  return clampN(o.x + side * PHIL_GAP, 16, ARENA_W - 16);
}
function philMini(f) {
  var o = other(f), x = f.x + f.dir * 16, y = f.y + 84, T = 16, g = 0.38;
  var aim = clampN(o.x + (o.vx + o.kb) * 5, 16, ARENA_W - 16);
  var p = proj(f, { kind: 'philMini', vx: (aim - x) * f.dir / T, y: y, g: g,
    vy: (o.y + 73 - y) / T + g * (T + 1) / 2, arc: true, highArc: true,
    radiusVisual: 4.9, dmg: 5, r: 5, life: 32, stun: 9, name: 'mini-tripla di Phil' });
  p.x = x; sfx('swingP');
}
function philHoopStart(f, o) {
  var h = { k: 'philHoop', owner: f.side, x: o.x, rim: 124, fromX: f.x, fromY: 78,
    ballX: f.x, ballY: 78, state: 'appear', t: 0, life: 108, shotT: 0, prevY: 78, path: [] };
  game.fx.push(h); return h;
}
function updatePhilHoop(e) {
  if (game.phase !== 'fight') { e.life = 0; return; }
  var f = game.fighters[e.owner], o = other(f);
  if (e.state === 'appear' || e.state === 'arc') {
    e.x = o.x;
    e.rim = Math.min(Math.max(136, o.y + 111), GROUND - 37);
  }
  if (e.state === 'appear') {
    if (!f.mv || f.mv.philHoop !== e || f.state !== 'move') e.life = 0;
    return;
  }
  if (e.state === 'arc') {
    var p = Math.min(1, ++e.shotT / PHIL_FLY);
    e.path.push([e.ballX,e.ballY]);
    if (e.path.length > 8) e.path.shift();
    e.ballX = e.fromX + (e.x - e.fromX) * p;
    e.ballY = e.fromY + (e.rim - e.fromY) * p + Math.sin(Math.PI * p) * Math.min(39, Math.max(23, GROUND - e.rim - 12));
    if (p >= 1) { e.state = 'net'; e.dropT = 0; e.prevY = e.rim; e.path.length = 0; sfx('dribble'); spark(e.x, e.rim, '#fbcd69'); }
    return;
  }
  if (e.state === 'net') {
    e.dropT++;
    e.ballY = e.rim - e.dropT * 4;
    if (e.dropT === 3) { e.state = 'drop'; e.prevY = e.ballY; }
    return;
  }
  if (e.state === 'drop') {
    var oldY = e.ballY; e.ballY -= PHIL_DROP; e.prevY = oldY;
    var head = hurt(o).y1 - 3;
    if (!o.invul && o.state !== 'ko' && o.state !== 'down' && Math.abs(o.x - e.x) < 19 &&
        e.ballY <= head + BIG_R && oldY >= head - BIG_R) {
      e.state = 'rebound'; e.ballY = head; e.rv = 3.8; e.rx = f.dir * 1.9;
      damage(f, o, { dmg: 24, stun: 29, kb: 3.9, kd: true, unblock: true, lvl: 'high', onHit: function () {
        spark(e.x, head, '#fff08c'); game.fx.push({ k: 'flash', x: e.x, y: head, life: 9, t: 0 });
        game.shake = Math.max(game.shake, 10); sfx('ballHit');
      } }, true);
    } else if (e.ballY < BIG_R) {
      e.state = 'rebound'; e.ballY = BIG_R; e.rv = 2.6; e.rx = f.dir; spark(e.x, 3, '#ffd878');
    }
    return;
  }
  if (e.state === 'rebound') { e.ballX += e.rx; e.rv -= 0.31; e.ballY += e.rv; if (e.ballY < BIG_R) { e.state = 'done'; e.life = Math.min(e.life, e.t + 8); } }
}
// Cippo #24: kip-up con appoggio delle mani e vera posa di schiena per la Super.
var CIP_FIRST = 8, CIP_SHOTS = 5, CIP_STEP = 7;
function cippoBall(f, noLook, dir) {
  var o = other(f), y = f.y + (noLook ? 99 : 57), start = f.x + dir * (noLook ? 20 : 21);
  var aim = clampN(o.x + (o.vx + o.kb) * (noLook ? 5 : 3), 16, ARENA_W - 16);
  var span = Math.max(14, (aim - start) * dir);
  var T = noLook ? clampN(Math.round(span / 9), 9, 38) : clampN(Math.round(span / 8), 7, 38);
  var g = noLook ? 0.41 : 0.09, end = noLook ? Math.max(31, Math.min(94, o.y + 50)) : Math.max(32, Math.min(72, o.y + 48));
  var p = proj(f, { kind: noLook ? 'cipNoLook' : 'cipNinja', vx: (span / T) * dir * f.dir,
    y: y, vy: (end - y) / T + g * (T + 1) / 2, g: g, arc: true, highArc: noLook,
    dmg: noLook ? 5 : 11, r: 6, life: T + 9, stun: noLook ? 12 : 18,
    unblock: noLook, radiusVisual: noLook ? 5.5 : 6.2, name: noLook ? 'pallonata no look' : 'pallonata ninja' });
  p.x = start; sfx('swingP');
  spark(p.x, y, noLook ? '#ffda83' : '#b9ffe2');
}
// Edo: tiro rettilineo su due torri gemelle immaginarie e pioggia di pixel sull'area marcata.
var EDO_FALL = 18, EDO_DMG = 24;
function edoTowers(f, o) {
  var e = { k:'edoPair', owner:f.side, x:clampN(o.x,25,ARENA_W-25), top: Math.min(153,GROUND-33),
    sz:31, state:'ready', life:104, t:0, pf:0, debris:[] };
  game.fx.push(e); return e;
}
function edoShatter(e) {
  e.state='fall'; e.fall=0;
  for(var i=0;i<16;i++) e.debris.push({
    x:e.x+(i<8?-15:15)+(i%4-1.5)*3.3, y:e.top-(i%7)*3.3, vx:(i%7-3)*0.47,
    vy:1.35+(i%5)*.47, spin:(i%5-2)*.051, ang:i, size:5+i%5, col:['#d5c3ac','#ab8c7b','#dfceb3','#92746e','#bfaa97'][i%5]
  });
  game.shake=Math.max(game.shake,8);spark(e.x,e.top,'#fff2b2');sfx('ballHit');
}
function updateEdoPair(e) {
  if(game.phase!=='fight'){e.life=0;return;}
  var f=game.fighters[e.owner], o=other(f);
  if(e.state==='ready'){if(f.state!=='move'||!f.mv||f.mv.edoPair!==e)e.life=0;return;}
  if(e.state==='flight'){
    e.pf++;
    var p=Math.min(1,e.pf/e.flight);
    e.bx=e.startX+(e.x-e.startX)*p;e.by=e.startY+(e.top-e.startY)*p;
    if(p===1)edoShatter(e);
    return;
  }
  if(e.state==='fall'){
    e.fall++;
    for(var i=0;i<e.debris.length;i++){var b=e.debris[i];b.x+=b.vx;b.y+=b.vy;b.vy-=.48;b.ang+=b.spin;
      if(b.y<b.size*.5){b.y=b.size*.5;b.vy=Math.max(0,-b.vy*.32);b.vx*=.73;}}
    if(e.fall===EDO_FALL && Math.abs(o.x-e.x)<=48 && !o.invul && o.state!=='ko' && o.state!=='down' && o.y<48){
      damage(f,o,{dmg:EDO_DMG,stun:26,kb:3.1,kd:true,lvl:'high',unblock:true,onHit:function(){
        game.shake=Math.max(game.shake,10);spark(o.x,o.y+70,'#ffdb83');sfx('ballHit');
      }},true);
    }
    if(e.fall>32)e.life=Math.min(e.life,e.t+1);
  }
}
var EB_HANG = 27, EB_SHOT1 = 17, EB_SHOT2 = 31;
function ebBasket(f) {
  var o=other(f), x=f.x+f.dir*18, y=f.y+83, dst=clampN(o.x+(o.kb+o.vx)*3,16,ARENA_W-16);
  var span=Math.max(12,(dst-x)*f.dir), T=clampN(Math.round(span/8),8,31), g=.26;
  var end=o.y+54;
  var p=proj(f,{kind:'ebHangBall',vx:span/T,y:y,g:g,vy:(end-y)/T+g*(T+1)/2,arc:true,highArc:true,
    life:T+13,dmg:6,r:6,stun:11,radiusVisual:5.8,name:'doppio tiro in sospensione'});
  p.x=x;sfx('swingP');spark(x,y,'#d1ecff');
}
// Lollo resta sul lato di partenza: niente teletrasporto o attraversamento.
function lolloAdvance(f, o, gap, speed) {
  f.dir = o.x >= f.x ? 1 : -1;
  f.vx = f.dir * clampN(Math.abs(o.x - f.x) - gap, 0, speed);
}
// La Speciale è una penetrazione lineare, non un crossover sul posto.
function lolloDriveDribble(f,t) {
  var p=(t%5)/5,m=f.mv;
  m.pose='lolloDrive';m.ball=function(){return [28+4*p,BIG_R+27*4*p*(1-p),true];};
  if(t%5===0){
    sfx('dribble');
    game.fx.push({k:'lolloBounce',x:f.x+f.dir*29,y:f.y+2,t:0,life:10});
  }
  if(Math.abs(f.vx)>3&&t%3===0)trail(f);
}
// Nella Super i piedi restano piantati: ampio crossover da una mano all'altra.
function lolloStationaryCross(f,t){
  var m=f.mv,z=t-20,phase=(z%7)/7;
  m.pose='lolloCross';m.lolloSway=2.5*Math.sin(z*Math.PI/7);
  m.ball=function(){return [5+29*Math.cos(z*Math.PI/7),BIG_R+42*4*phase*(1-phase)];};
  if(z%7===0){
    sfx('dribble');
    var bx=f.x+f.dir*(5+29*Math.cos(z*Math.PI/7));
    game.fx.push({k:'lolloBounce',x:bx,y:f.y+3,t:0,life:10,superCross:true});
  }
}
function lolloDizzy(o,n){
  o.ducks=Math.max(o.ducks||0,n);
  if(o.hp>0){o.state='hit';o.t=0;o.mv=null;o.stun=Math.max(24,o.stun||0);o.vx=0;o.kb=0;}
}
function dsColdBall(f,i) {
  var o=other(f),x=f.x+f.dir*21,y=f.y+85;
  var d=clampN(Math.abs(o.x-x),9,500), T=clampN(Math.round(d/9.4),3,54),g=.19;
  var alt=Math.max(0,o.y+o.vy*Math.min(T,8)-GRAV*6), end=alt+73;
  var p=proj(f,{kind:'dsIce',vx:d/T,y:y,vy:(end-y)/T+g*(T+1)/2,g:g,arc:true,highArc:true,
    life:T+19,dmg:i===2?9:8,r:7.5,radiusVisual:7.5,stun:16,name:'tiro da freddo'});
  p.x=x;p.iceSlot=i;sfx('swingP');spark(x,y,'#b8f5ff');
}
var SIMO_STOP=20, SIMO_RELEASE=30, SIMO_TAUNT=10, SIMO_THROW=37;
function simoShot(f,isSuper){
  var o=other(f),side=o.x>=f.x?1:-1;f.dir=side;
  var x=f.x+f.dir*21,y=f.y+(isSuper?108:92),d=Math.max(6,Math.abs(o.x-x)),T=clampN(Math.round(d/(isSuper?8.3:8.7)),isSuper?8:5,49);
  var end=Math.max(0,o.y+o.vy*Math.min(T,7)-2)+(isSuper?75:64),g=.16;
  var p=proj(f,{kind:isSuper?'simoTauntBall':'simoStopBall',y:y,vx:d/T,vy:(end-y)/T+g*(T+1)/2,g:g,
    arc:true,highArc:!!isSuper,life:T+17,dmg:isSuper?25:13,r:isSuper?8.5:6.8,radiusVisual:isSuper?8.5:6.8,
    stun:isSuper?33:17,name:isSuper?'provocazione':'arresto e tiro'});
  p.x=x;
  // Contact and shot are one Special: award the meter once, not twice.
  p.noMeterSide=!isSuper&&f.mv.spcTok&&f.mv.spcTok.res==='hit'?f.side:null;
  sfx('swingP');spark(x,y,isSuper?'#ffd586':'#beeaff');
}
function simoPhase(f,o,dir){
  var gap=44, original=o.x, nx=clampN(original-dir*gap,16,ARENA_W-16);
  if(Math.abs(original-nx)<gap)o.x=nx+dir*gap; // all'angolo lascia giusto lo spazio per comparire alle spalle.
  bdSmoke(f.x,f.y,9); f.x=nx; f.dir=dir; f.vx=0; f.kb=0; bdSmoke(nx,f.y,10);sfx('bdTell');
}
var PAO_READY=12, PAO_GAP=44;
function paoHit(f,o,dmg,source,special,first){
  var tok=special?f.mv.spcTok:null;
  damage(f,o,{tok:tok,dmg:dmg,stun:special?11:10,kb:special?.45:0,lvl:'mid',
    awayBlock:true,attackX:source,deferMeterOnBlock:!!(special&&first),
    noOwnerMeter:!!(tok&&tok.res==='hit'),onHit:function(){
      game.shake=Math.max(game.shake,special?3:4);spark(o.x,o.y+(special?49:37),special?'#ffd17c':'#76e7ff');
    }},false);
}
function paoRun(f,o,t){
  var m=f.mv,d=m.paoDir;
  if(t===PAO_READY)sfx('paoStart');
  if(m.paoTurns){m.paoTurns--;m.pose='paoReady';return;}
  if(!m.paoPast&&Math.abs(o.x-f.x)>2&&(o.x-f.x)*d<0)d=m.paoDir=-d;
  m.pose=t%8<4?'paoRun':'paoRun2';f.dir=d;
  var prev=f.x;
  // L'ultimo tratto di pista ha spazio anche a ridosso dell'angolo.
  if(!m.paoPast&&Math.abs(o.x-f.x)<73)o.x=clampN(o.x,39,ARENA_W-39);
  var dest=clampN(o.x+d*PAO_GAP,16,ARENA_W-16);
  var stride=clampN(Math.abs(dest-prev)*.34,8.5,22);
  var next=prev+d*clampN((dest-prev)*d,0,stride);
  if(!m.paoPast&&(prev-o.x)*d<=0&&(next-o.x)*d>=0){
    m.paoPast=true;m.paoCrossings++;
    if(!o.invul&&o.state!=='down'&&o.state!=='ko'&&o.y<25)paoHit(f,o,8,prev,false,false);
    sfx('swingK');
  }
  f.x=next;
  if(t%2===0)trail(f);
  if((dest-f.x)*d<.2){
    m.paoLeg++;
    if(m.paoLeg>=3){m.paoDone=t;m.pose='guard';f.dir=o.x>=f.x?1:-1;}
    else {m.paoDir=-d;m.paoPast=false;m.paoTurns=4;f.dir=-d;}
  }
}
function paoPass(f,t){
  var m=f.mv,o=other(f),e=m.paoPass,t0=e.begin;
  if(t<t0){m.pose='paoPass';return;}
  var leg=t<t0+e.flight?0:t<t0+e.flight+5?-1:1;
  if(t>=t0+e.flight*2+5){m.pose='guard';e.ball=null;return;}
  var d=e.dir,start=e.orig+d*20,end=e.clone-d*18;
  if(leg===-1){m.pose='paoReceive';e.ball=[end,54];return;}
  var n=leg?t-(t0+e.flight+5):t-t0,p=(n+1)/e.flight,ax=leg?end:start,bx=leg?start:end;
  var x=ax+(bx-ax)*p,y=54+10*4*p*(1-p),past=n===0?ax:e.ball[0];
  e.ball=[x,y];e.leg=leg;
  m.pose=leg?'paoReceive':'paoPass';
  if(n===0)sfx('swingP');
  var hb=hurt(o);
  if(!e.hit[leg]&&Math.min(x,past)-6<hb.x1&&Math.max(x,past)+6>hb.x0&&y+6>hb.y0&&y-6<hb.y1&&
      !o.invul&&o.state!=='ko'&&o.state!=='down'){
    e.hit[leg]=true;paoHit(f,o,6,ax,true,leg===0);
  }
}
var NOS_RING=10,NOS_PORT=24,NOS_WORDS=29,NOS_END=48,NOS_FIRE=20;
function nosFire(f,o){
  f.dir=o.x>=f.x?1:-1;
  var x=f.x+f.dir*17,y=f.y+101,d=Math.max(6,Math.abs(o.x-x)),T=clampN(Math.round(d/10),6,55),g=.17;
  var end=Math.max(0,o.y+o.vy*Math.min(T,7)-3)+56;
  var p=proj(f,{kind:'nosShot',y:y,vx:d/T,vy:(end-y)/T+g*(T+1)/2,g:g,arc:true,
    life:T+16,dmg:13,r:7,radiusVisual:7,stun:17,name:'scatto e tiro'});
  p.x=x;sfx('swingP');spark(x,y,'#c3e9ff');
}
var CAR_THINK=14,CAR_FURY=33,CAR_CHASE=42;
var CAR_PRESS=17,CAR_BREAK=25;
function carCreateBackboard(f,o,m){
  var d=o.x>=f.x?1:-1;
  var x=clampN(f.x+d*clampN(Math.abs(o.x-f.x),44,165),21,ARENA_W-21);
  var e={k:'carBackboard',owner:f.side,t:0,life:84,x:x,y:150,dir:d,phase:'approach',part:[],tok:m.spcTok,settled:false};
  if(e.tok)e.tok.proj++;
  game.fx.push(e);return e;
}
function carFinishBoard(e){
  if(!e.settled&&e.tok){e.settled=true;e.tok.proj--;spcSettle(e.tok);}
}
function carBreakBoard(f,o,e){
  e.phase='broken';e.broke=e.t;
  var x=e.x,y=e.y,dx=clampN(o.x-x,-22,22)*.047;
  e.part=[{x:x,y:y,vy:-1.1,vx:dx,w:37,h:17,rot:0,spin:.073,main:true}];
  var colors=['#bed9eb','#84b4d0','#fff2d2','#9fcbe3','#cfdfeb','#de835c'];
  for(var i=0;i<6;i++){
    var dir=i%2===0?-1:1,h=i+1;
    e.part.push({x:x+dir*(9+i*2),y:y+(i-2)*3,vx:dir*(1.3+i*.50),vy:.2+(i%3)*.9,
      w:6+(i%3)*5,h:5+i%4*2,rot:.19*i,spin:dir*(.09+i*.026),color:colors[i]});
  }
  e.rebound={x:x-e.dir*4,y:y,vy:2.4,vx:-e.dir*2.7};
  sfx('ballHit');spark(x,y,'#e4f8ff');game.shake=Math.max(game.shake,5);
}
function updateCarBackboard(e){
  var owner=game.fighters[e.owner],o=game.fighters[1-e.owner];
  if(e.phase==='approach'||e.phase==='pressed'){
    if(owner.mv?.carBoard!==e){
      e.phase='fade';e.life=Math.min(e.life,e.t+9);carFinishBoard(e);
    }
    return;
  }
  if(e.phase!=='broken')return;
  for(var i=0;i<e.part.length;i++){
    var b=e.part[i],prior=b.y;
    if(b.y>3){b.x+=b.vx;b.vy-=.34;b.y=Math.max(3,b.y+b.vy);b.rot+=b.spin;}
    if(b.main&&!e.hit&&b.y<prior){
      var head=o.y+(o.crouch?54:73);
      if(prior>=head&&b.y<=head&&Math.abs(b.x-o.x)<31&&o.state!=='ko'&&o.state!=='down'&&!o.invul){
        e.hit=true;
        damage(owner,o,{tok:e.tok,dmg:12,stun:17,kb:1.8,lvl:'high',chip:true,awayBlock:true,attackX:owner.x,onHit:function(){
          spark(o.x,head,'#c4efff');game.shake=Math.max(game.shake,5);
        }},false);
      }
      if(e.hit||b.y<=3)carFinishBoard(e);
    }
  }
  var r=e.rebound;
  if(r&&r.y>3){r.x+=r.vx;r.vy-=.37;r.y=Math.max(3,r.y+r.vy);}
  if(e.t>=e.life-1)carFinishBoard(e);
}
function carLift(f,o,m,t){
  m.carGrip=t;m.carVictim=o.side;
  o.carHold=16;o.state='hit';o.mv=null;o.guard=o.crouch=false;
  o.kb=o.vx=o.vy=0;
  sfx('hitP');
}
function carLaunch(f,o,m){
  o.carHold=0;o.y=Math.max(o.y,24);
  damage(f,o,{dmg:25,stun:30,kb:1.5,kd:true,lvl:'mid',unblock:true,onHit:function(){
    spark(o.x,o.y+51,'#ff8051');game.shake=Math.max(game.shake,9);
  }},false);
  if(o.state!=='ko'){o.state='down';o.t=0;o.mv=null;}
  o.vy=13.9;o.vx=f.dir*.75;o.carAir=true;
  game.fx.push({k:'carSky',target:o.side,t:0,life:76});sfx('swingK');
  m.carThrown=true;
}
var ROOSTER_SNAP=[8,16,24];
function roosterPen(f,o){
  var left=clampN(game.cam+37,32,ARENA_W-100);
  var pen={k:'roosterPen',owner:f.side,t:0,life:118,dir:1,screenLeft:game.cam,cages:[],birds:[],hit:[false,false,false]};
  for(var j=0;j<3;j++)pen.cages.push({x:left+j*34,y:j%2*5,opened:null});
  game.fx.push(pen);return pen;
}
function roosterOpen(pen,i){
  var c=pen.cages[i];c.opened=pen.t;sfx('roosterDoor');
  for(var j=0;j<2;j++)pen.birds.push({g:i,x:c.x,y:c.y,age:0,delay:j*4,dir:pen.dir,tint:(i+j)%3,lane:j*4,out:false});
  spark(c.x+pen.dir*13,c.y+13,'#ffd380');
}
function updateRoosters(e){
  var me=game.fighters[e.owner],o=game.fighters[1-e.owner];
  for(var j=0;j<e.birds.length;j++){
    var b=e.birds[j];if(b.delay>0){b.delay--;continue;}
    b.age++;if(b.age>74)continue;
    var prev=b.x,dist=Math.abs(o.x-b.x);
    if(!b.out&&dist>1)b.dir=o.x>=b.x?1:-1;
    var dv=b.out?5.0:clampN(dist*.32,4.8,10.8);
    b.x=clampN(b.x+dv*b.dir,12,ARENA_W-12);
    var q=b.age%15/15;
    b.y=b.lane+4*Math.sin(Math.PI*q)+(dist<42&&!b.out?11*Math.sin(Math.PI*q):0);
    var h=hurt(o);
    if(!b.out&&Math.min(prev,b.x)-12<=h.x1&&Math.max(prev,b.x)+12>=h.x0&&b.y+24>h.y0&&b.y+4<h.y1){
      b.out=true;
      if(!e.hit[b.g]&&!o.invul&&o.state!=='ko'&&o.state!=='down'){
        e.hit[b.g]=true;
        damage(me,o,{dmg:8,stun:12,kb:.8,lvl:'mid',awayBlock:true,attackX:prev,noOwnerMeter:true,onHit:function(){
          spark(o.x,o.y+20,'#ffe2a0');game.shake=Math.max(game.shake,3);sfx('roosterCluck');
        }},false);
      }
    }else if(!b.out&&Math.abs(o.x-b.x)<12&&o.y>b.y+26)b.out=true;
  }
}
var SPECIALS = {
  carbonari:{
    spc:function(){
      return {name:'TABELLONE IN TESTA',pose:'carBlock',stat:'special',dur:58,nopush:true,upd:function(f,t){
        var m=f.mv,o=other(f);f.vx=0;
        if(t===0){m.carBoard=carCreateBackboard(f,o,m);f.dir=m.carBoard.dir;}
        var e=m.carBoard;f.dir=e.dir;
        if(t===2){f.y=.1;f.vy=6.7;sfx('jump');}
        if(t>=2&&t<CAR_PRESS){
          f.vx=f.dir*clampN((e.x-f.x)*f.dir-25,0,9.2);
          if(t%3===0&&Math.abs(f.vx)>2)trail(f);
        }
        if(t===CAR_PRESS){e.phase='pressed';sfx('swingP');}
        if(t>=CAR_PRESS&&t<CAR_BREAK)e.y=f.y+78;
        if(t===CAR_BREAK)carBreakBoard(f,o,e);
        m.pose=t<35?'carBlock':'guard';
      }};
    },
    sup:function(){
      return {name:'QUALE SCHEMA?',pose:'guard',stat:'super',dur:94,freeze:0,armor:true,nopush:true,upd:function(f,t){
        var m=f.mv,o=other(f);f.vx=0;
        if(t===0){
          m.carMidStart=f.x;game.cutin={side:f.side,id:'carbonari'};game.superFreeze=CUTIN_N;game.superBy=f.side;sfx('cutin');
        }
        if(t<CAR_THINK){
          var z=t/(CAR_THINK-1);f.x=m.carMidStart+(ARENA_W/2-m.carMidStart)*z;
          f.dir=o.x>=f.x?1:-1;m.pose='walk';
        }else if(t<CAR_FURY){
          f.x=ARENA_W/2;f.dir=o.x>=f.x?1:-1;m.pose='carThink';
          if(t===CAR_THINK)game.fx.push({k:'carQuestion',owner:f.side,t:0,life:19});
        }else if(t<CAR_CHASE){
          m.carFury=true;m.pose='carRage';if(t===CAR_FURY)sfx('rage');
        }else if(m.carGrip==null && t<73){
          f.dir=o.x>=f.x?1:-1;m.pose='carGrab';
          if(Math.abs(o.x-f.x)>32){f.vx=f.dir*clampN(Math.abs(o.x-f.x)-32,0,15.2);trail(f);}
          if(Math.abs(o.x-f.x)<=44&&o.y<=25&&!o.invul&&o.state!=='ko'&&o.state!=='down')carLift(f,o,m,t);
        }
        if(m.carGrip!=null&&!m.carThrown){
          var held=game.fighters[m.carVictim],dt=t-m.carGrip;
          f.vx=0;m.pose=dt<9?'carGrab':'carThrow';
          held.x=clampN(f.x+f.dir*(27-dt*.6),16,ARENA_W-16);
          held.y=Math.max(held.y,8+dt*2.2);held.vy=held.vx=held.kb=0;held.dir=-f.dir;
          if(dt>=12)carLaunch(f,held,m);
        }
        if(m.carThrown){m.pose=t-m.carGrip<24?'carThrow':'guard';if(t-m.carGrip>=24)m.carFury=false;if(t-m.carGrip>=32)endMove(f);}
        else if(m.carGrip==null && t>=73){m.pose='guard';m.carFury=false;}
      }};
    }
  },
  nosky:{
    spc:function(){
      return {name:'SCATTO E TIRO',pose:'nosBack',stat:'special',dur:39,upd:function(f,t){
        var m=f.mv,o=other(f);f.vx=0;
        if(t===0){m.retreatFace=o.x>=f.x?1:-1;sfx('jump');}
        if(t<NOS_FIRE){
          f.dir=m.retreatFace;
          if(t>=2&&t<15){
            var dest=f.dir>0?16:ARENA_W-16;
            f.vx=-f.dir*Math.min(Math.abs(f.x-dest),5.7);
            if(t%2===0&&Math.abs(f.vx)>2)trail(f);
          }
          m.pose=t<18?'nosBack':'nosShoot';m.ball=function(){return [17,103];};
        }else{
          m.ball=null;m.pose=t<29?'nosShoot':'guard';
          if(t===NOS_FIRE)nosFire(f,o);
        }
      }};
    },
    sup:function(){
      return {name:'SVEGLIA ALLE 5:00',pose:'guard',stat:'super',dur:69,freeze:0,armor:true,nopush:true,upd:function(f,t){
        var m=f.mv,o=other(f);f.vx=0;
        if(t===0){game.cutin={side:f.side,id:'nosky'};game.superFreeze=CUTIN_N;game.superBy=f.side;sfx('cutin');}
        if(t===5){m.nosAlarm={k:'nosAlarm',target:o.side,t:0,life:54,ring:false};game.fx.push(m.nosAlarm);}
        if(t===NOS_RING){
          sfx('nosAlarm');m.nosAlarm.ring=true;
          if(Math.abs(o.x-f.x)<=286&&!o.invul&&o.state!=='ko'&&o.state!=='down'){
            m.nosCaught=true;m.nosFace=o.dir;o.nosLock=51;
            o.state='hit';o.t=0;o.mv=null;o.crouch=false;o.guard=false;o.kb=o.vx=o.vy=0;
            spark(o.x,o.y+85,'#ffe66d');
          }else showName(f,'FUORI PORTATA');
        }
        if(!m.nosCaught)return;
        if(t>=19&&t<NOS_PORT)m.fade=.25;
        if(t===NOS_PORT){simoPhase(f,o,m.nosFace);m.fade=null;m.nosUniform=true;sfx('click');}
        if(t>=NOS_PORT&&t<56){
          f.dir=o.x>=f.x?1:-1;
          m.pose=t<38?'nosInspect':t<48?'nosPassport':'nosRead';
        }else if(t>=56){m.pose='guard';m.nosUniform=false;}
        if(t===NOS_WORDS){
          game.fx.push({k:'nosWords',owner:f.side,t:0,life:23});sfx('nosRequest');
        }
        if(t===NOS_END&&o.nosLock>0&&o.state!=='ko'){
          o.nosLock=0;
          damage(f,o,{dmg:24,stun:18,kb:2.2,lvl:'mid',unblock:true,onHit:function(){
            if(m.nosAlarm)m.nosAlarm.fin=true;
            game.shake=Math.max(game.shake,5);spark(o.x,o.y+85,'#ffe98b');
          }},false);
        }
      }};
    }
  },
  paolo:{
    spc:function(){
      return {name:'DOPPIO PASSAGGIO',pose:'paoPass',stat:'special',dur:68,upd:function(f,t){
        var m=f.mv,o=other(f);f.vx=0;
        if(t===0){
          var d=o.x>=f.x?1:-1;f.dir=d;
          var clone=clampN(o.x+d*49,16,ARENA_W-16);
          if(Math.abs(clone-o.x)<36&&Math.abs(o.x-f.x)<170)o.x=clone-d*36;
          m.paoPass={dir:d,clone:clone,orig:f.x,begin:10,flight:clampN(Math.round(Math.abs(clone-f.x)/12),9,22),
            hit:[false,false],leg:0,ball:null};
          bdSmoke(clone,0,6);sfx('bdTell');
        }
        paoPass(f,t);
      }};
    },
    sup:function(){
      return {name:'42km',pose:'paoReady',stat:'super',dur:116,freeze:0,armor:true,nopush:true,upd:function(f,t){
        var m=f.mv,o=other(f);f.vx=0;
        if(t===0){
          m.paoDir=o.x>=f.x?1:-1;m.paoCrossings=0;m.paoLeg=0;m.paoPast=false;m.paoTurns=0;m.paoTrack=true;
          game.cutin={side:f.side,id:'paolo'};game.superFreeze=CUTIN_N;game.superBy=f.side;sfx('cutin');
        }
        if(t<PAO_READY){f.dir=m.paoDir;m.pose='paoReady';return;}
        if(m.paoDone!=null||o.state==='ko'){
          m.paoTrack=false;if(m.paoDone==null||t-m.paoDone>=13)endMove(f);
          return;
        }
        paoRun(f,o,t);
      }};
    }
  },
  simo:{
    spc:function(){
      return {name:'ARRESTO E TIRO',pose:'simoDrive',stat:'special',dur:46,upd:function(f,t){
        var m=f.mv,o=other(f);f.vx=0;f.dir=o.x>=f.x?1:-1;
        if(t<SIMO_STOP){
          var q=t%5/5,dd=Math.abs(o.x-f.x);
          m.pose='simoDrive';
          f.vx=f.dir*clampN(dd-48,0,t<2?0:6.4);
          m.ball=function(){return [29,BIG_R+34*4*q*(1-q),true];};
          // Un solo contatto durante la penetrazione, prima del rilascio.
          if(t>=2&&o.y<14)hitbox(f,{x0:11,x1:39,y0:9,y1:57,dmg:3,
            stun:8,kb:.45,lvl:'mid',deferMeterOnBlock:true,onHit:function(){
              game.shake=Math.max(game.shake,2);spark(o.x-f.dir*11,o.y+35,'#ffbc62');
            }});
          if(t%5===0){sfx('dribble');spark(f.x+f.dir*24,f.y+5,'#ffb85b');}
          if(Math.abs(f.vx)>3&&t%2===0)trail(f);
        }else if(t<SIMO_RELEASE){
          m.pose=t<26?'simoStop':'simoShoot';
          m.ball=function(){return t<26?[15,48]:[20,89];};
          if(t===SIMO_STOP){
            for(var i=0;i<3;i++)game.fx.push({k:'simoBrake',x:f.x+f.dir*(12-i*9),y:f.y+3+i,dir:f.dir,t:0,life:14+i*2});
            sfx('land');
          }
        }else if(t<39){
          m.pose='simoShoot';m.ball=null;if(t===SIMO_RELEASE)simoShot(f,false);
        }else{m.pose='guard';m.ball=null;}
      }};
    },
    sup:function(){
      return {name:'PROVOCAZIONE',pose:'guard',stat:'super',dur:57,freeze:0,armor:true,nopush:true,upd:function(f,t){
        var o=other(f),m=f.mv;f.vx=0;
        if(t===0){
          m.behindFacing=o.dir;
          game.cutin={side:f.side,id:'simo'};game.superFreeze=CUTIN_N;game.superBy=f.side;sfx('cutin');
        }
        if(t>=5&&t<10)m.fade=.26;
        if(t===SIMO_TAUNT){
          simoPhase(f,o,m.behindFacing);m.fade=null;
        }
        if(t>=SIMO_TAUNT&&t<SIMO_THROW){
          f.dir=o.x>=f.x?1:-1;m.pose='simoMegaphone';
          if(t===11||t===23){
            game.fx.push({k:'simoWords',owner:f.side,t:0,life:15,line:t===11?'EHI!':'TI SEI PERSO?'});
            sfx('simoCall',t===23);
          }
        }
        if(t>=SIMO_THROW&&t<49){
          m.pose='simoThrow';if(t===SIMO_THROW)simoShot(f,true);
        }
        if(t>=49)m.pose='guard';
      }};
    }
  },
  dscover:{
    spc:function(){
      return {name:'SELFIE DI SPALLE',pose:'dsSelfie',stat:'special',dur:40,upd:function(f,t){
        var m=f.mv,o=other(f);f.vx=0;
        if(t===0)m.backDir = o.x>=f.x?-1:1;
        if(t<29){
          f.dir=m.backDir;m.pose='dsSelfie';m.dsStick=clampN(t/9,0,1);
          // Un passo indietro per far entrare il rivale nell'inquadratura.
          if(t>=3&&t<12)f.vx=-f.dir*clampN(Math.abs(o.x-f.x)-58,0,3.3);
        }else{m.pose='guard';m.dsStick=null;f.dir=o.x>=f.x?1:-1;}
        if(t===17){
          sfx('click');
          var inFrame=(o.x-f.x)*f.dir<0&&Math.abs(o.x-f.x)<=124&&Math.abs(o.y-f.y)<69;
          var photo={k:'dsPhoto',x:f.x,y:f.y,t:0,life:38,dir:f.dir,inFrame:inFrame,
            actor:f.c.id,target:o.c.id,targetPose:frameOf(o),targetDir:o.dir};
          game.fx.push(photo);
          if(inFrame)hitbox(f,{x0:-120,x1:-12,y0:14,y1:83,dmg:11,stun:22,kb:-1.65,lvl:'mid',onHit:function(){
            game.shake=Math.max(game.shake,3);spark(o.x,o.y+75,'#fff1bc');
          }});
        }
      }};
    },
    sup:function(){
      return {name:'TIRO DA FREDDO',pose:'dsIceShot',stat:'super',dur:52,freeze:0,armor:true,upd:function(f,t){
        var o=other(f),m=f.mv;f.vx=0;
        if(t===0){game.cutin={side:f.side,id:'dscover'};game.superFreeze=CUTIN_N;game.superBy=f.side;sfx('cutin');}
        if(t<38){f.dir=o.x>=f.x?1:-1;m.dsFrozen=true;}else{m.dsFrozen=false;m.pose='guard';m.ball=null;}
        if(t===4||t===25||t===38)for(var k=0;k<6;k++){
          var a=k*1.047+t*.13;game.fx.push({k:'spark',x:f.x+f.dir*8,y:f.y+48,vx:Math.cos(a)*2.2,vy:Math.sin(a)*2.1,col:'#a9edff',life:13,t:0});
        }
        m.ball=(t<10||t>=14&&t<21||t>=25&&t<32)?function(){return [21,85];}:null;
        if(t===10||t===21||t===32)dsColdBall(f,t===10?0:t===21?1:2);
      }};
    }
  },
  lollo: {
    spc:function(){
      return { name:'PENETRAZIONE LAMPO',pose:'lolloDrive',stat:'special',dur:38,upd:function(f,t){
        var m=f.mv,o=other(f); f.vx=0;
        if(t<29){
          lolloAdvance(f,o,36,t<3?0:6.4);
          lolloDriveDribble(f,t);
          if(t===13||t===21||t===28)m.hit=false;
          if(t>=13&&t<29)hitbox(f,{x0:12,x1:44,y0:8,y1:66,dmg:t>=28?6:4,
            stun:13,kb:.65,lvl:'mid'});
        } else {m.pose='guard';m.ball=null;}
      }};
    },
    sup:function(){
      return {name:'DRIBBLING DA PAPERE',pose:'lolloCross',stat:'super',dur:68,freeze:0,upd:function(f,t){
        var m=f.mv,o=other(f);f.vx=0;
        if(t===0){game.cutin={side:f.side,id:'lollo'};game.superFreeze=CUTIN_N;game.superBy=f.side;sfx('cutin');}
        if(t<20){
          lolloAdvance(f,o,36,t<3?0:6.7);
          m.pose=(t>=3&&Math.abs(f.vx)>.1)?'walk':'guard';m.ball=null;
        }else if(t<56){
          lolloStationaryCross(f,t);
          if(t===22||t===33||t===44)m.hit=false;
          var opener=t>=22&&t<=26, middle=t>=33&&t<=37, end=t>=44&&t<=48;
          if((opener||m.lolloConnected&&(middle||end))&&o.y<18){
            hitbox(f,{x0:9,x1:56,y0:11,y1:83,dmg:end?14:6,stun:end?38:22,kb:end?1.8:0,
              lvl:'mid',unblock:true,onHit:function(){
                m.lolloConnected=true;lolloDizzy(o,opener?83:middle?72:68);
                game.shake=Math.max(4,game.shake);spark(o.x,o.y+89,'#ffe76a');sfx('heartHit');
              }});
          }
        }else{m.pose='guard';m.ball=null;m.lolloSway=null;}
      }};
    }
  },
  edo1:{
    spc:function(){
      return {name:'DOPPIA SOSPENSIONE',pose:'edo1Shot',stat:'special',dur:56,nopush:true,
        upd:function(f,t){
          var m=f.mv,o=other(f); f.vx=0;
          if(t<=EB_SHOT2)f.dir=o.x>=f.x?1:-1;
          if(t===0){f.vy=4.0;f.y=.1;sfx('jump');}
          if(t>=12&&t<12+EB_HANG)f.vy=GRAV;
          if(t===12+EB_HANG)f.vy=-3.1;
          m.pose=t<12+EB_HANG?'edo1Shot':'guard';
          m.ball=((t>=7&&t<EB_SHOT1)||(t>=24&&t<EB_SHOT2))?function(){return [18,83];}:null;
          if(t===EB_SHOT1||t===EB_SHOT2)ebBasket(f);
        }};
    },
    sup:function(){
      return {name:'BIG LABBRONI',pose:'edo1Kiss',stat:'super',dur:43,freeze:0,armor:true,
        upd:function(f,t){
          var o=other(f);f.vx=0;
          if(t===0){game.cutin={side:f.side,id:'edo1'};game.superFreeze=CUTIN_N;game.superBy=f.side;sfx('cutin');}
          if(t<8)f.dir=o.x>=f.x?1:-1;
          if(t===8){
            var p=proj(f,{kind:'ebLipPulse',vx:7.7,y:63,dmg:24,unblock:true,r:11,life:64,stun:28,kd:true,name:'big labbroni'});
            p.dir=f.dir;sfx('heartHit');spark(p.x,p.y,'#ffa4b1');
          }
        }};
    }
  },
  edo:{
    spc:function(){
      return {name:'CARICA DEL TORO',pose:'edoCharge',stat:'special',dur:38,upd:function(f,t){
        var o=other(f),m=f.mv;f.vx=0;
        if(t<10)f.dir=o.x>=f.x?1:-1;
        m.edoBull = t >= 3 && t < 35;
        if(t===3||t===35) for(var k=0;k<7;k++) {
          var a=k*6.2832/7; game.fx.push({k:'spark',x:f.x+f.dir*17,y:f.y+67,vx:Math.cos(a)*2.2,vy:Math.sin(a)*2.2,col:'#fbd1a1',life:12,t:0});
        }
        var stomp=(t>=4&&t<7)||(t>=9&&t<12);
        m.pose=m.edoBull?(stomp?'edoBullKick':'edoBullCharge'):(stomp?'kick':'edoCharge');
        if(t===6||t===11){spark(f.x+f.dir*15,3,'#ffcf8d');sfx('dribble');}
        if(t>=12 && t<27 && !m.hit){
          f.vx=f.dir*4.8;
          if(t%3===0) trail(f);
          hitbox(f,{x0:4,x1:46,y0:10,y1:83,dmg:12,stun:18,kb:4.2,lvl:'mid',onHit:function(){
            game.shake=Math.max(game.shake,6);spark(o.x,o.y+52,'#ffce82');
          }});
          if(m.hit)f.vx=0;
        }
      } };
    },
    sup:function(){
      return {name:'ANTIPARABOLA',pose:'edoShot',stat:'super',dur:57,freeze:0,armor:true,upd:function(f,t){
        var o=other(f),m=f.mv;f.vx=0;
        if(t===0){game.cutin={side:f.side,id:'edo'};game.superFreeze=CUTIN_N;game.superBy=f.side;sfx('cutin');}
        if(t<9) f.dir=o.x>=f.x?1:-1;
        if(t===5)m.edoPair=edoTowers(f,o);
        if(t===6){f.vy=3.2;f.y=0.1;sfx('jump');}
        m.pose=t<28?'edoShot':'guard';
        m.ball=t<10?function(){return [29,89];}:null;
        if(t===10){
          var e=m.edoPair; e.state='flight';e.startX=e.bx=f.x+f.dir*29;e.startY=e.by=f.y+89;
          e.flight=clampN(Math.round(Math.hypot(e.x-e.startX,e.top-e.startY)/11),8,24);
          sfx('swingP');
        }
      } };
    }
  },
  cippo: {
    spc: function () {
      return { name: 'SCATTO NINJA', pose: 'cipFloor', stat: 'special', dur: 33, upd: function (f, t) {
        var o = other(f), mv = f.mv; f.vx = 0;
        if (t <= 15) f.dir = o.x >= f.x ? 1 : -1;
        if (t < 5) mv.pose = 'cipFloor';
        else if (t < 12) mv.pose = 'cipFlick';
        else if (t < 16) mv.pose = 'cipLand';
        else mv.pose = 'cipThrow';
        f.crouch = t < 16;
        if (t === 5) { spark(f.x - f.dir * 13, 3, '#b9eafa'); sfx('jump'); }
        if (t === 12) { spark(f.x + f.dir * 10, 3, '#ccf4ff'); sfx('land'); }
        mv.ball = t >= 16 && t < 19 ? function () { return [17,57]; } : null;
        if (t === 19) cippoBall(f, false, f.dir);
      } };
    },
    sup: function () {
      return { name: 'RAFFICA NO LOOK', pose: 'cipBack', stat: 'super', dur: 57, armor: true, freeze: 0, upd: function (f, t) {
        var o = other(f), mv = f.mv; f.vx = 0;
        if (t === 0) {
          mv.throwDir = o.x >= f.x ? 1 : -1; f.dir = -mv.throwDir;
          game.cutin = { side: f.side, id: 'cippo' }; game.superFreeze = CUTIN_N; game.superBy = f.side; sfx('cutin');
        }
        if (t < CIP_FIRST + CIP_SHOTS * CIP_STEP) f.dir = -mv.throwDir;
        else f.dir = o.x >= f.x ? 1 : -1;
        var elapsed = t - CIP_FIRST, slot = elapsed % CIP_STEP;
        if (elapsed >= 0 && elapsed < CIP_SHOTS * CIP_STEP && slot === 0) cippoBall(f, true, mv.throwDir);
        // Il profilo resta rivolto lontano dal rivale: braccia e palla passano dalla fronte
        // alla nuca sopra la testa. Cambiano solo sprite e palla impugnata, non i proiettili.
        mv.ball = null;
        if (elapsed >= CIP_SHOTS * CIP_STEP) mv.pose = 'guard';
        else if (elapsed >= 0 && slot < 3) mv.pose = 'cipRelease';
        else {
          var wind = elapsed < 0 ? Math.min(7,t) : slot;
          mv.pose = wind >= 5 ? 'cipArc' : 'cipBack';
          var over = elapsed < 0 ? clampN((t - 3) / 5, 0, 1) : clampN((slot - 3) / 4, 0, 1);
          mv.ball = function () { return [12 - 32 * over, 94 + 5 * over + 6 * Math.sin(over * Math.PI)]; };
        }
      } };
    }
  },
  phil: {
    spc: function () {
      return { name: 'DOPPIA TRIPLA A SORPRESA', pose: 'guard', stat: 'special', dur: 36, upd: function (f, t) {
        var o = other(f), mv = f.mv; f.vx = 0;
        if (t === 0) game.fx.push({ k: 'tell', x: f.x, y: 103, life: 8, t: 0 });
        if (t === 7) { bdJump(f, o, philBehind(f, o), 'guard'); f.invul = 3; }
        if (t >= 7) f.dir = o.x >= f.x ? 1 : -1;
        mv.pose = t < 9 ? 'guard' : 'philShot';
        mv.ball = ((t >= 9 && t < 13) || (t >= 22 && t < 27)) ? function () { return [16,84]; } : null;
        if (t === 13 || t === 27) philMini(f);
      } };
    },
    sup: function () {
      return { name: 'FADEAWAY DA TRE', pose: 'philShot', stat: 'super', dur: 56, freeze: 0, armor: true, upd: function (f, t) {
        var o = other(f), mv = f.mv;
        f.vx = 0;
        if (t === 0) { game.cutin = { side: f.side, id: 'phil' }; game.superFreeze = CUTIN_N; game.superBy = f.side; sfx('cutin'); }
        if (t <= 14) f.dir = o.x >= f.x ? 1 : -1;
        if (t === 5) mv.philHoop = philHoopStart(f, o);
        if (t === 10) { f.vy = 4.4; f.y = 0.1; sfx('jump'); }
        if (t >= 10 && t < 31) { mv.pose = 'philFade'; f.vx = -f.dir * 1.4; }
        else mv.pose = t < 10 ? 'philShot' : 'guard';
        mv.ball = t < 14 ? function () { return [t < 10 ? 16 : 9, t < 10 ? 84 : 85]; } : null;
        if (t === 14) {
          var h = mv.philHoop;
          h.state = 'arc'; h.fromX = h.ballX = f.x + f.dir * 9; h.fromY = h.ballY = f.y + 85; h.shotT = 0;
          sfx('swingP');
        }
      } };
    }
  },
  mihalich: {
    spc: function (f) {
      if (f.y > 0) return null;
      return { name: 'LANCIO E TESTATA', pose: 'mihThrow', stat: 'special', dur: MI_DUR, upd: function (f, t) {
        var mv = f.mv, o = other(f);
        if (t === 0) mv.driveDir = o.x >= f.x ? 1 : -1;
        f.dir = mv.driveDir;
        if (t < MI_THROW) { f.vx = 0; mv.pose = 'mihThrow'; mv.ball = function () { return [17, 76]; }; }
        else if (t === MI_THROW) { f.vx = 0; mv.ball = null; sfx('swingP');
          proj(f, { kind: 'ball', vx: 7.5, y: f.y + 76, dmg: MI_BALL, r: 6, life: 40, stun: 24, bounce: true, name: 'pallone in testa', radiusVisual: BIG_R }); }
        else if (t < MI_THROW + 2) f.vx = 0;
        else if (mv.spcTok && mv.spcTok.res === 'miss') { f.vx = 0; endMove(f, 6); }   // pallone parato o perso: niente carica a vuoto
        else {   // corre dietro al pallone e chiude con la testata
          mv.pose = 'mihHead';
          f.vx = t < MI_THROW + 32 && !mv.hit && Math.abs(o.x - f.x) > 30 ? f.dir * MI_VX : 0;
          if (t === MI_THROW + 3) sfx('swingK');
          if (t >= MI_THROW + 3 && t <= MI_THROW + 34) hitbox(f, { x0: 4, x1: 40, y0: 50, y1: 92, dmg: MI_HEAD, stun: 20, kb: 3.4, lvl: 'mid',
            onHit: function () { game.shake = Math.max(game.shake, 6); spark(o.x, o.y + 78, '#ffe070'); } });
        }
      } };
    },
    sup: function () {
      return { name: 'RISSOSO', pose: 'mihHead', stat: 'super', dur: 76, armor: true, nopush: true, freeze: 0, upd: function (f, t) {
        var mv = f.mv, o = other(f), dd = Math.abs(o.x - f.x);
        if (t === 0) { game.cutin = { side: f.side, id: 'mihalich' }; game.superFreeze = CUTIN_N; game.superBy = f.side; sfx('cutin'); mv.k = 0; }
        f.dir = o.x > f.x ? 1 : -1;
        if (!mv.engaged) {
          mv.pose = 'mihHead'; f.vx = dd > 32 ? f.dir * 6.5 : 0;
          if (dd <= 38 && o.state !== 'down' && o.state !== 'ko') mv.engaged = t; else if (t > 26) endMove(f, 14);
          return;
        }
        var u = t - mv.engaged; f.vx = 0;
        mv.pose = Math.floor(u / 4) % 2 ? 'mihHook' : 'mihJab';
        if (u % 5 === 2 && mv.k < RS_HITS) {
          mv.k++; sfx('swingP');
          var last = mv.k === RS_HITS;
          if (!o.invul && o.state !== 'ko' && o.state !== 'down' && Math.abs(o.x - f.x) <= 50 && Math.abs(o.y - f.y) <= 43) {
            damage(f, o, { dmg: last ? 4 : 3, stun: 16, kb: last ? 4 : 0.3, kd: last, unblock: true, lvl: 'mid', onHit: function () {
              game.shake = Math.max(game.shake, last ? 9 : 3); spark(o.x - f.dir * 4, o.y + 56 + (mv.k % 3) * 9, '#fff2a0'); } }, false);
          }
        }
        if (mv.k >= RS_HITS && u > RS_HITS * 5 + 6) endMove(f, 10);
      } };
    }
  },
  gian: {
    spc: function (f) {
      if (f.y > 0) return null;
      return { name: 'PASSAGGIO FILTRANTE', pose: 'gianPass', stat: 'special', dur: 26, upd: function (f, t) {
        var mv = f.mv, o = other(f);
        if (t === 0) f.dir = o.x >= f.x ? 1 : -1;
        f.vx = 0;
        if (t < GI_REL) mv.ball = function () { return [20, 52]; };
        if (t === GI_REL) { mv.ball = null; sfx('swingP');
          var p = proj(f, { kind: 'ball', vx: 6.6, vy: -1.2, g: 0.22, y: f.y + 52, dmg: GI_DMG, r: 6, life: 70, stun: 20, name: 'passaggio filtrante', radiusVisual: BIG_R });
          p.fb = 1; }
      } };
    },
    sup: function () {
      return { name: 'FACCIAMO UN CONTROLLINO', pose: 'gianPoint', stat: 'super', dur: BOAT_DUR, armor: true, nopush: true, freeze: 0, upd: function (f, t) {
        var mv = f.mv, o = other(f); f.vx = 0; mv.pose = 'gianPoint';
        if (t === 0) { game.cutin = { side: f.side, id: 'gian' }; game.superFreeze = CUTIN_N; game.superBy = f.side; sfx('cutin'); f.dir = o.x > f.x ? 1 : -1; }
        if (t === 3) {
          mv.gdfLaunch = game.tick;
          game.fx.push({ k: 'gdfBoat', owner: f.side, x: f.x - f.dir * 90, dir: f.dir,
            life: 166, t: 0, launch: mv.gdfLaunch, riding: false, boarded: false, struck: false });
          sfx('swingP');
        }
      } };
    }
  },
  chine: {
    spc: function (f) {
      if (f.y > 0) return null;
      return { name: 'PALLEGGIO E SPALLATA', pose: 'chineRun', stat: 'special', dur: CH_DUR, upd: function (f, t) {
        var mv = f.mv, o = other(f);
        if (t === 0) mv.driveDir = o.x >= f.x ? 1 : -1;
        if (t < CH_RUN) {
          var phase = (t % 5) / 5;
          f.dir = mv.driveDir; f.vx = t > 1 && Math.abs(o.x - f.x) > 35 ? f.dir * CH_VX : 0;
          mv.pose = 'chineRun'; mv.ball = function () { return [25, BIG_R + 44 * 4 * phase * (1 - phase)]; };   // v0.16: pallone piu' avanti e piu' alto, ben staccato dal corpo
          if (t === 2 || t === 6) sfx('dribble');
        } else {
          f.dir = mv.driveDir; mv.pose = 'chineShoulder'; mv.ball = function () { return [6, 40]; };   // v0.16: il pallone resta in mano durante la spallata
          f.vx = t < CH_RUN + 8 && !mv.hit ? f.dir * 4.8 : 0;
          if (t === CH_RUN) sfx('swingP');
          if (t >= CH_RUN + 1 && t <= CH_RUN + 9) hitbox(f, { x0: 5, x1: 52, y0: 23, y1: 76,
            dmg: CH_DMG, stun: 20, kb: 3.2, lvl: 'mid', onHit: function () { game.shake = Math.max(game.shake, 5); } });
        }
      } };
    },
    sup: function () {
      return { name: 'PRESSING ALTO', pose: 'crouch', stat: 'super', dur: 63, armor: true, nopush: true, freeze: 0, upd: function (f, t) {
        var mv = f.mv, o = other(f); f.vx = 0;
        if (t === 0) { game.cutin = { side: f.side, id: 'chine' }; game.superFreeze = CUTIN_N; game.superBy = f.side; sfx('cutin'); }
        if (t >= 6 && t <= 55) {
          var p = chineOrbitPos(o.x, t, 0);
          mv.chineOrbit = { t: t, center: o.x }; f.x = p.x; f.dir = p.dir;
          if (t === 10 || t === 25 || t === 40) {
            sfx('swingP');
            if (!o.invul && o.state !== 'ko' && o.state !== 'down' && Math.abs(o.y - f.y) <= 43) {
              damage(f, o, { dmg: t === 40 ? 9 : 8, stun: 11, kb: 1.4, lvl: 'mid',
                onHit: function () { game.shake = Math.max(game.shake, 5); spark(o.x, o.y + 40, '#aef9ec'); } }, false);
            }
          }
        } else if (mv.chineOrbit) {
          f.x = clampN(o.x + (f.x < o.x ? -1 : 1) * 38, 16, ARENA_W - 16);
          f.dir = o.x > f.x ? 1 : -1; mv.chineOrbit = null; mv.pose = 'guard';
        }
      } };
    }
  },
  marcy: {
    spc: function (f) {
      if (f.y > 0) return null;
      return { name: 'DOPPIA STAMPELLATA', pose: 'viceSwing', stat: 'special', dur: 35, upd: function (f, t) {
        var mv = f.mv;
        f.vx = 0;
        mv.pose = t >= 2 && t <= 27 ? 'viceSwing' : 'guard';
        mv.viceCrutch = mv.pose === 'viceSwing' ? t : null;
        if (t === 3) spark(f.x + f.dir * 27, f.y + 34, '#baf7ff');
        if (t === MARCY_T1 || t === MARCY_T2) { mv.hit = false; sfx('swingP'); }
        if (t >= MARCY_T1 && t <= MARCY_T1 + 3) hitbox(f, { x0: 4, x1: 38, y0: 31, y1: 72, dmg: MARCY_D1, stun: 13, kb: 0.8, lvl: 'mid' });
        if (t >= MARCY_T2 && t <= MARCY_T2 + 3) hitbox(f, { x0: 4, x1: 43, y0: 24, y1: 70, dmg: MARCY_D2, stun: 16, kb: 2.0, lvl: 'mid' });
      } };
    },
    sup: function () {
      return { name:'ADDETTO AI ROOSTER',pose:'viceDraw',stat:'super',dur:57,armor:true,freeze:0,upd:function(f,t){
        var m=f.mv,o=other(f);f.vx=0;
        if(t===0){game.cutin={side:f.side,id:'marcy'};game.superFreeze=CUTIN_N;game.superBy=f.side;sfx('cutin');}
        if(t===3){m.roosterPen=roosterPen(f,o);m.roosterCow=true;}
        if(m.roosterPen){
          var e=m.roosterPen,wind=null;
          for(var i=0;i<3;i++){
            var dt=t-ROOSTER_SNAP[i];
            if(dt>=-3&&dt<=3)wind={i:i,t:dt};
            if(dt===0)roosterOpen(e,i);
          }
          m.roosterWhip=wind;
          var cx=e.cages[wind?wind.i:1].x;
          f.dir=t<35?(cx>=f.x?1:-1):(o.x>=f.x?1:-1);m.pose=wind?'attack':t<36?'viceDraw':'guard';
        }
        if(t>=48){m.roosterCow=false;m.roosterWhip=null;}
      }};
    }
  },
  gu: {
    spc: function (f) {
      if (f.y > 0) return null;
      return { name: 'DOPPIA MINI-TRIPLA', pose: 'guWind', stat: 'special', dur: 37, upd: function (f, t) {
        f.vx = 0;
        f.mv.pose = (t < 7 || (t >= 16 && t < 24)) ? 'guWind' : 'special';
        f.mv.ball = f.mv.pose === 'guWind' ? function () { return [-9, 86]; } : null;
        if (t === 7 || t === 24) guMini(f);
      } };
    },
    sup: function () {
      return { name: 'TRIPLA CATAPULTA', pose: 'guWind', stat: 'super', dur: 43, armor: true, freeze: 0, upd: function (f, t) {
        f.vx = 0;
        if (t === 1) {
          game.cutin = { side: f.side, id: 'gu' }; game.superFreeze = CUTIN_N; game.superBy = f.side; sfx('cutin');
        }
        if (t < 21) {
          f.mv.pose = t < 17 ? 'guWind' : 'guRelease';
          f.mv.ball = function () { var q = clampN((t - 15) / 6, 0, 1); return [-13 + q * 33, 86 + 7 * q + 4 * Math.sin(q * Math.PI)]; };
        } else if (t === 21) { f.mv.pose = 'guRelease'; f.mv.ball = null; guCatapult(f); }
      } };
    }
  },
  jurgi: {
    spc: function (f, inp) {
      if (f.y > 0) return null;
      if (fwdHeld(f, inp)) return { name: 'PARABOLA TESA', pose: 'special', dur: 30, upd: function (f, t) {
        if (t === 9) proj(f, { vx: 5.2, y: 56, dmg: 9, name: 'tesa' }); } };
      return { name: 'PARABOLA ALTA', pose: 'special', dur: 34, upd: function (f, t) {
        if (t === 10) { var o = other(f), a = arcTo(f, o.x, 46, 64, 40);
          proj(f, { vx: a.vx, vy: a.vy, g: a.g, y: 64, dmg: 11, arc: true, name: 'alta' }); } } };
    },
    sup: function (f) {   // GANCIO DEL CAPITANO (v0.5, post basso vero): di spalle all'avversario, 3 palleggi + 2 spallate all'indietro, giro e gancio
      // fasi (frame): giro 0-6 | palleggio 6-20, 20-34 | spallata 34-46 | palleggio 46-60 | spallata 60-72 | giro 72-78 | gancio da 78
      var DRIB = [6, 20, 46], BUMP = [34, 60], DL = 14, BL = 12, SP2 = 72, HK = 78;
      function spin(mv, f, t0, t, dirTo) { if (t >= t0 && t < t0 + 6) { mv.spin = (t - t0) / 6; if (t >= t0 + 3) f.dir = dirTo; }
        else if (t === t0 + 6) { mv.spin = null; } }
      return { name: 'GANCIO DEL CAPITANO', pose: 'idle', stat: 'super', dur: 230, armor: true, freeze: 0, upd: function (f, t) {
        var mv = f.mv, o = other(f);
        if (t === 0) {
          mv.td = o.x > f.x ? 1 : -1; mv.bp = [18, BIG_R]; mv.ball = function () { return mv.bp; }; mv.bumpHit = [false, false];
          game.cutin = { side: f.side, id: 'jurgi' }; game.superFreeze = CUTIN_N; game.superBy = f.side; sfx('cutin');
        }
        var td = mv.td, dist = Math.abs(o.x - f.x);
        // giro iniziale: si volta dando la schiena all'avversario
        if (t < 6) { f.vx = 0; mv.pose = 'idle'; mv.bp = null; spin(mv, f, 0, t, -td); if (t === 3) { spark(f.x, f.y + 3, '#e6d2a8'); sfx('jump'); } return; }
        // 3 palleggi: il pallone rimbalza a terra accanto a lui, ritmo di 14 frame
        var di = t >= DRIB[2] ? 2 : (t >= DRIB[1] && t < BUMP[0] ? 1 : (t >= DRIB[0] && t < DRIB[1] ? 0 : -1));
        if (di >= 0 && t < (di === 0 ? DRIB[1] : di === 1 ? BUMP[0] : BUMP[1])) {
          var k = t - DRIB[di], ph = (k % DL) / DL, bh = 4 * 30 * ph * (1 - ph);
          mv.pose = 'walk'; mv.bp = [20, BIG_R + bh];
          if (k === 0) { sfx('dribble'); spark(f.x + f.dir * 20, f.y + 2, '#e6d2a8'); game.fx.push({ k: 'flash', x: f.x + f.dir * 20, y: f.y + 3, life: 6, t: 0, small: true }); }
          f.vx = dist > 40 ? td * 0.8 : 0; return;
        }
        // 2 colpi di spalla all'indietro, verso l'avversario
        if ((t >= BUMP[0] && t < DRIB[2]) || (t >= BUMP[1] && t < SP2)) {
          var bi = t < DRIB[2] ? 0 : 1, kk = t - BUMP[bi];
          mv.bp = [16, 44];
          if (kk === 0) mv.hit = false;
          if (!mv.bumpHit[bi]) {
            mv.pose = 'shoulder'; f.vx = dist > 30 ? td * 4 : td * 0.8;
            if (kk >= 2) hitToward(f, td, { x0: 0, x1: 34, y0: 0, y1: 74, dmg: 5, stun: 34, kb: 3.4, unblock: true,
              onHit: function () { mv.bumpHit[bi] = true; game.shake = 7; vibe(30); sfx('ballHit'); spark(f.x + td * 24, f.y + 52, '#fff2a0'); } });
          } else { mv.pose = 'shoulderHit'; f.vx *= 0.5; }
          return;
        }
        // giro verso l'avversario
        if (t < HK) { f.vx = 0; mv.bp = null; mv.pose = 'walk'; spin(mv, f, SP2, t, td);
          if (t === SP2 + 3) { sfx('special'); game.flash = Math.max(game.flash, 3); for (var q = 0; q < 10; q++) spark(f.x, f.y + 45, '#ffffff'); game.fx.push({ k: 'flash', x: f.x, y: f.y + 45, life: 9, t: 0 }); }
          return; }
        // gancio: salto col pallone sopra la testa, poi lo lancia in arco sulla testa dell'avversario
        var h = t - HK; f.vx = 0; f.dir = td; mv.spin = null;
        mv.pose = h < 12 ? 'hook' : 'release';
        mv.bp = [22, 107]; if (h >= 12) mv.ball = null;
        if (h === 0) { f.vy = 4.4; f.y = 1; mv.hit = false; }
        if (h === 12) { var y0 = 72 + f.y, a = arcTo(f, o.x, 30, y0, 78);
          proj(f, { vx: a.vx, vy: a.vy, g: a.g, y: y0, dmg: 20, arc: true, home: 1, unblock: true, kd: true, r: BIG_R - 1, big: true, bounce: true, name: 'gancio' }); }
        if (h >= 38 && f.y <= 0) endMove(f, 6);
      } };
    }
  },
  brollo: {
    spc: function (f, inp) {
      if (f.y > 0) return null;
      if (fwdHeld(f, inp)) return { name: 'PASSAGGIO DEL VETERANO', pose: 'attack', dur: 32, upd: function (f, t) {
        if (t === 10) proj(f, { vx: 2.4, y: 50, dmg: 10, home: 0.06, life: 200, kind: 'pass', name: 'pass' }); } };
      return { name: 'ESPERIENZA', pose: 'special', dur: 34, counter: [3, 26], upd: function (f, t) {} };
    },
    sup: function (f) {   // COLPO VISIONARIO (prima: SCATTO E ALLE SPALLE) (v0.4): trasformazione in incazzato (invulnerabile), scatto, sparisce, riappare PIU' DISTANTE dietro e lancia il pallone come onda energetica
      // pose: rage (trasformazione: freeze di 36 frame + 12 di carica) -> dash/run (scatto) -> land (riappare) -> attack (braccio in avanti: lancio)
      var R = 12, E = 22, FAR = 92;   // fine trasformazione / istante del teletrasporto / distanza di ricomparsa
      return { name: 'COLPO VISIONARIO', pose: 'rage', stat: 'super', dur: E + 58, armor: true, rage: R, freeze: 0, upd: function (f, t) {
        var mv = f.mv, o = other(f);
        if (t < R) {
          f.vx = 0; mv.pose = 'rage'; f.invul = 3;
          if (t === 0) {
            game.cutin = { side: f.side, id: 'brollo', afterFreeze: 36, afterSound: 'rage' };
            game.superFreeze = CUTIN_N; game.superBy = f.side; sfx('cutin'); showName(f, 'INCAZZATO!');
          }
          return;
        }
        if (t === R) game.flash = 9;
        if (t < E) { mv.pose = t < R + 3 ? 'dash' : 'run'; mv.fade = 0.3; f.invul = 3; f.vx = 9 * f.dir; trail(f); return; }
        if (t === E) {
          spark(f.x, f.y + 50, '#7fd3ff');
          var nx = o.x + f.dir * FAR; if (nx < 20 || nx > ARENA_W - 20) nx = o.x - f.dir * FAR;   // dietro e distante; se c'e' il muro, dall'altro lato
          f.x = clampN(nx, 18, ARENA_W - 18); f.dir = o.x > f.x ? 1 : -1; f.vx = 0; f.invul = 6;
          spark(f.x, f.y + 50, '#7fd3ff'); showName(f, 'ALLE SPALLE!'); sfx('special');
        }
        f.vx = 0;
        if (t < E + 8) { mv.pose = 'land'; mv.fade = 0.6; f.invul = 2; mv.ball = null; return; }
        mv.fade = null; mv.pose = 'attack';
        mv.ball = t < E + 20 ? function () { return [25, 66, true]; } : null;      // pallone in mano, braccio teso
        if (t === E + 20) { sfx('wave');
          proj(f, { vx: 5.2, y: 60, dmg: 22, kind: 'wave', home: 0.05, unblock: true, kd: true, life: 170, r: BIG_R - 1, name: 'onda' }); }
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
    sup: function (f) {   // SCHIACCIATA IN TESTA: salto altissimo e schiacciata del pallone sulla testa dell'avversario
      return headSuper('SCHIACCIATA IN TESTA', { cutin: 'ab', wind: 8, vy: 5.8, T: 52, slam: 7.5, dmg: 24,
        pre: 'dunkLand', up: 'dunkUp', poseSlam: 'dunkSlam', land: 'dunkLand', down: 'dunkDown',
        ball: { dunkUp: [-1.8, 116.8], dunkSlam: [32.5, 41], dunkDown: [52.5, 49] } });
    }
  },
  bozzo: {
    spc: function (f, inp) {
      if (f.y > 0) return null;
      if (fwdHeld(f, inp)) return { name: 'ESPERIENZA IN AREA', pose: 'attack', dur: 34, upd: function (f, t) {
        if (t < 12) f.vx = 2.6 * f.dir; else f.vx *= 0.6;
        if (t >= 12 && t < 18) hitbox(f, { x0: 0, x1: 40, y0: 30, y1: 80, dmg: 13, stun: 22, kb: 3, kd: true }); } };
      // Fisico in Area: zona attorno a lui che spinge via e colpisce chi si avvicina
      return { name: 'FISICO IN AREA', pose: 'special', dur: 44, aura: [4, 38], auraRadius: BOZZO_AURA_RADIUS, upd: function (f, t) {
        f.vx = 0; if (t < 4 || t > 38) return;
        var o = other(f), d = o.x - f.x;
        if (Math.abs(d) < BOZZO_AURA_RADIUS && Math.abs(o.y - f.y) < 70 && o.state !== 'ko' && o.state !== 'down') {
          o.x += (d >= 0 ? 1 : -1) * 3.2;
          if (!f.mv.hit && !o.invul) { f.mv.hit = true; damage(f, o, { dmg: 8, stun: 16, kb: 4, chip: 1 }, false); }
        } } };
    },
    sup: function (f) {   // STOPPATA (v0.5): l'AVVERSARIO tira (salto e tiro con il pallone in mano), Sean salta e lo stoppa; il pallone gli torna addosso
      var TH = 12, FL = 34, JT = 8, BLK = TH + FL;      // rilascio del tiro, durata del volo, anticipo del salto, frame della stoppata
      return { name: 'STOPPATA', pose: 'blkCharge', stat: 'super', dur: 220, armor: true, freeze: 0, upd: function (f, t) {
        var mv = f.mv, o = other(f), td = o.x > f.x ? 1 : -1;
        var ix = f.x + f.dir * 14, iy = 108;                // punto di intercetto: sopra la mano alzata di Sean
        if (t === 0) {
          game.cutin = { side: f.side, id: 'bozzo' }; game.superFreeze = CUTIN_N; game.superBy = f.side; sfx('cutin');
          if (o.state !== 'ko' && o.state !== 'down') {        // l'avversario prende il pallone e tira (posa speciale, tiro in sospensione)
            o.state = 'move'; o.t = 0; o.vx = 0; o.guard = false; o.crouch = false; o.stun = 0; o.dir = f.x > o.x ? 1 : -1;
            o.mv = { name: 'TIRO', pose: 'special', dur: TH + 14, hit: false,
              upd: function (g, k) { g.vx = 0; if (k === TH - 5 && g.y <= 0) { g.vy = 2.6; g.y = 1; } },
              ball: function (g) { return g.t < TH ? [13, 54 + 46 * (g.t / TH)] : null; } };
          }
          showName(o, 'TIRO!');
        }
        if (t < BLK - JT) { f.vx = 0; mv.pose = 'blkCharge'; }
        else if (!mv.blocked) { mv.pose = 'blkJump'; }
        if (t === BLK - JT) { f.vy = 4.4; f.y = 1; f.vx = 0; sfx('jump'); }
        // il pallone tirato dall'avversario (traiettoria a parabola verso Sean)
        if (t === TH) { mv.sb = { k: 'bball', fixed: true, x: o.x + o.dir * 12, y: o.y + 96, vx: 0, vy: 0, life: 9999, t: 0 }; mv.sx0 = mv.sb.x; mv.sy0 = mv.sb.y; game.fx.push(mv.sb); sfx('swingP'); }
        if (mv.sb && !mv.blocked && t > TH) {
          var u = Math.min(1, (t - TH) / FL);
          mv.sb.x = mv.sx0 + (ix - mv.sx0) * u; mv.sb.y = mv.sy0 + (iy - mv.sy0) * u + 4 * 8 * u * (1 - u);
          mv.sb.life = mv.sb.t + 3;
        }
        // stoppata netta: lampo, suono, il pallone viene ricacciato addosso all'avversario
        if (t === BLK && !mv.blocked) {
          mv.blocked = true; mv.pose = 'blkSwat';
          if (mv.sb) mv.sb.life = 0;
          game.shake = 10; vibe(60); game.hitstop = 6; sfx('ballHit'); sfx('hitK'); showName(f, 'STOPPATA!');
          game.fx.push({ k: 'flash', x: ix, y: iy, life: 11, t: 0 }); for (var q = 0; q < 10; q++) spark(ix, iy, '#fff2a0');
          var T2 = 12, a2 = proj(f, { vx: Math.abs(o.x - ix) / T2, y: iy, vy: ((82 - iy) + 0.5 * 0.2 * T2 * T2) / T2, g: 0.2, dmg: 24, arc: true, unblock: true, kd: true, big: true, bounce: true, r: BIG_R, life: 60, name: 'stoppata' });
          a2.x = ix; a2.y = iy;
        }
        if (mv.blocked) mv.pose = 'blkSwat';
        if (f.y <= 0 && t > BLK - JT + 4) endMove(f, 12, 'blkLand');
      } };
    }
  },
  melons: {
    spc: function (f, inp) {   // BACK-DOOR (v0.7): preavviso con fumo e lampo, sparisce, ricompare alle spalle (vulnerabile per un attimo), colpo parabile; ricarica 4 s
      if (f.y > 0) return null;
      var c = f.c, TP = BD_TELL, HIT = BD_TELL + BD_VULN;
      return { name: 'BACK-DOOR', pose: 'bdStart', dur: HIT + 22, upd: function (f, t) {
        var mv = f.mv, o = other(f); f.vx = 0;
        if (t < TP) {                                   // preavviso: Melons si prepara, fumo ai piedi e lampo sopra la testa
          mv.pose = 'bdStart'; mv.fade = null;
          if (t === 0) { bdSmoke(f.x, f.y, 10); sfx('bdTell'); }
          if (t % 4 === 0) bdSmoke(f.x, f.y, 4);
          if (t % 6 < 3) game.fx.push({ k: 'tell', x: f.x, y: f.y + 92, life: 2, t: 0 });
          return;
        }
        if (t === TP) {
          var td = o.x > f.x ? 1 : -1, nx = o.x + td * 36;   // dietro l'avversario
          if (nx < 20 || nx > ARENA_W - 20) {               // contro il muro: compare comunque dietro, piu' vicino (minimo 26 px), altrimenti non si teletrasporta
            var room = td > 0 ? (ARENA_W - 20) - o.x : o.x - 20;
            nx = room >= 22 ? o.x + td * Math.min(36, room) : null;
          }
          bdSmoke(f.x, f.y, 12);
          if (nx === null) { mv.noTp = true; showName(f, 'BLOCCATO!'); }
          else { bdJump(f, o, nx, 'bdStart'); bdSmoke(nx, f.y, 12); showName(f, 'ALLE SPALLE!'); }
          mv.tpd = true;
        }
        if (t < HIT) {                                  // ricomparsa: visibile e vulnerabile, si prepara al colpo
          mv.fade = t < TP + 3 ? 0.65 : null; mv.pose = 'bdRun'; return;
        }
        mv.fade = null; mv.pose = 'attack';
        if (t < HIT + 5 && !mv.parried) hitbox(f, { x0: 4, x1: c.reach + 4, y0: 40, y1: 72, dmg: BD_DMG, stun: 14, kb: 2.4, awayBlock: true });
        if (mv.parried && t >= HIT + 5) { endMove(f, BD_OPEN); }   // parato: Melons resta scoperto
      } };
    },
    sup: function (f) {   // BACK DOOR (v0.6): cut-in, 5 teletrasporti davanti/dietro con immagine residua, passaggio da fuori schermo alle spalle, ricezione, tiro in testa
      var TP = [10, 21, 32, 43, 54];       // istanti dei 5 teletrasporti (dopo il cut-in)
      var BS = 60, TF = 15, GRAB = BS + TF, TH = GRAB + 9, REL = TH + 4;   // lancio del passaggio, volo, presa, inizio del tiro, rilascio
      return { name: 'BACK DOOR', pose: 'bdStart', stat: 'super', dur: REL + 24, armor: true, nopush: true, freeze: 12, upd: function (f, t) {
        var mv = f.mv, o = other(f); f.vx = 0;
        if (t === 1) { game.cutin = { side: f.side, id: 'melons' }; game.superFreeze = CUTIN_N; game.superBy = f.side; sfx('cutin'); }
        if (t === 0) mv.s0 = f.x >= o.x ? 1 : -1;                                // lato iniziale rispetto all'avversario
        if (t <= TP[4] + 8) f.invul = 3;
        var k = -1; for (var q = 0; q < TP.length; q++) if (t >= TP[q]) k = q;
        if (t < TP[4] + 2) {
          // sparizione (3 frame prima) e ricomparsa (3 frame dopo) di ogni teletrasporto
          var near = -1; for (q = 0; q < TP.length; q++) { if (t >= TP[q] - 3 && t < TP[q]) near = 0; else if (t >= TP[q] && t < TP[q] + 3) near = 1; }
          mv.fade = near === 0 ? 0.3 : (near === 1 ? 0.7 : null);
          for (q = 0; q < TP.length; q++) if (t === TP[q]) {
            var side = (q % 2 === 0) ? -mv.s0 : mv.s0, d = q === 4 ? 66 : 44, nx = o.x + side * d;   // dispari: dietro, pari: davanti; l'ultimo dietro
            if (nx < 20 || nx > ARENA_W - 20) { side = -side; nx = o.x + side * d; }
            bdJump(f, o, clampN(nx, 18, ARENA_W - 18), mv.pose);
            if (q === 4) mv.behind = side;
          }
          k = -1; for (q = 0; q < TP.length; q++) if (t >= TP[q]) k = q;
          mv.pose = k < 0 ? 'bdStart' : (k % 2 === 0 ? 'bdRun' : 'bdStart');
          if (t === 0 || t === TP[0] - 5) spark(f.x, f.y + 40, '#bfe9ff');
          return;
        }
        mv.fade = null;
        if (t < BS) { mv.pose = 'bdStart'; if (t === TP[4] + 2) showName(f, 'ALLE SPALLE!'); return; }
        var hx = f.x + f.dir * 20, hy = 98 + f.y;                                  // dove arrivano le mani alzate
        // il passaggio da dietro: il pallone entra da fuori schermo alle spalle di Melons
        if (t === BS) { var ex = f.dir > 0 ? game.cam - 40 : game.cam + VW + 40;
          mv.sb = { k: 'bball', fixed: true, x: ex, y: hy + 14, vx: 0, vy: 0, life: 9999, t: 0 }; mv.sx0 = ex; mv.sy0 = hy + 14; game.fx.push(mv.sb); sfx('wave'); }
        if (t >= BS && t < GRAB && mv.sb) {
          var u = (t - BS + 1) / TF;
          var nx2 = mv.sx0 + (hx - mv.sx0) * u, ny2 = mv.sy0 + (hy - mv.sy0) * u + 6 * Math.sin(u * Math.PI);
          game.fx.push({ k: 'sline', x0: mv.sb.x, y0: mv.sb.y, x1: nx2, y1: ny2, life: 7, t: 0 });
          mv.sb.x = nx2; mv.sb.y = ny2; mv.sb.life = mv.sb.t + 3;
        }
        mv.pose = t < TH ? (t >= BS - 8 ? 'bdCatch' : 'bdStart') : 'bdThrow';
        if (t === GRAB) { if (mv.sb) mv.sb.life = 0; mv.have = true; sfx('ballHit'); spark(hx, hy, '#fff2a0'); game.fx.push({ k: 'flash', x: hx, y: hy, life: 8, t: 0, small: true }); }
        mv.ball = mv.have && t < REL ? function () { return t < TH ? [20, 98] : [34, 88]; } : null;
        if (t === REL) {                                                           // tiro: in testa all'avversario
          var T = 10, y0 = 88 + f.y, bx = f.x + f.dir * 34, vy = (80 - y0) / T + 0.5 * 0.2 * T;
          var pp = proj(f, { vx: (o.x - bx) * f.dir / T, vy: vy, g: 0.2, y: y0, dmg: 26, arc: true, home: 1, unblock: true, kd: true, r: BIG_R, big: true, bounce: true, life: 80, name: 'backdoor', noBoost: true });
          pp.x = bx; sfx('swingP'); game.fx.push({ k: 'flash', x: bx, y: y0, life: 8, t: 0, small: true }); mv.have = false; mv.ball = null;
        }
        if (t >= REL + 22) endMove(f, 6);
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
    sup: function (f) {   // SGUARDO SEDUCENTE (manda il bacio volante): posa seducente -> cut-in con la gigantografia della faccia (gioco in pausa) -> bacio volante
      return { name: 'SGUARDO SEDUCENTE', pose: 'seduce', stat: 'super', dur: 64, armor: true, freeze: 12, upd: function (f, t) {
        var mv = f.mv; f.vx = 0;
        if (t === 1) { game.cutin = { side: f.side, id: 'sponchia' }; game.superFreeze = CUTIN_N; game.superBy = f.side; sfx('cutin'); }
        mv.pose = t < 2 ? 'seduce' : (t < 16 ? 'lips' : 'kiss');
        if (t === 18) { sfx('kiss');
          proj(f, { vx: 5.4, y: 60, dmg: 25, kind: 'kiss', home: 0.05, unblock: true, life: 150, r: 7, stun: 48, hearts: 48, name: 'bacio' }); }
      } };
    }
  }
};
// v0.6: la mossa SPECIALE consuma barra della super se va a vuoto o viene parata, la genera se va a segno
var SPC_GAIN = 22, SPC_COST = 15;
// v0.7: Back-door di Melons con tempo di ricarica, preavviso, vulnerabilita' alla ricomparsa e colpo parabile
var BD_CD = 240;            // ricarica di Manuel: 240 frame attivi = 4 s
var GU_CD = BD_CD;           // stessa durata per la Doppia Mini-tripla
var DS_CD = 4 * 60, PAO_CD = 4 * 60, NOS_CD = 4 * 60, CAR_CD = 4 * 60;
var PHIL_CD = BD_CD;         // 4 secondi di combattimento, come la ricarica di GU
function specialCooldown(f) { return f.c.id === 'phil' ? f.philCd : f.c.id === 'gu' ? f.guCd : f.c.id === 'melons' ? f.bdCd : f.c.id === 'dscover' ? f.dsCd : f.c.id === 'paolo' ? f.paoloCd : f.c.id === 'nosky' ? f.nosCd : f.c.id === 'carbonari' ? f.carCd : 0; }
var BD_TELL = 21;           // preavviso prima di sparire: 21 frame = 0,35 s
var BD_VULN = 15;           // ricomparsa: 15 frame = 0,25 s prima del colpo
var BD_DMG = 14;            // danno del colpo (ora parabile)
var BD_OPEN = 26;           // frame in cui Melons resta scoperto se il colpo viene parato
function bdSmoke(x, y, n) { for (var i = 0; i < n; i++) game.fx.push({ k: 'smoke', x: x + (Math.random() - 0.5) * 22, y: y + 6 + Math.random() * 60, vx: (Math.random() - 0.5) * 0.9, vy: 0.5 + Math.random() * 0.9, r: (4 + Math.random() * 5) * 1.5, life: 20 + Math.random() * 12, t: 0 }); }
function spcStart(f, m) { var tok = { side: f.side, res: null, proj: 0, ended: false }; m.spcTok = tok; f.spcTok = tok; }
function spcMeter(f, v) {        // v > 0 genera, v < 0 consuma; la barra non scende mai sotto 0 e non supera 100
  var before = f.meter; f.meter = Math.max(0, Math.min(100, f.meter + v));
  f.mflash = { v: v, real: Math.round(f.meter - before), t: 0 };
  game.fx.push({ k: 'mnum', x: f.x, y: f.y + 96, v: v, life: 40, t: 0 });
  sfx(v > 0 ? 'meterUp' : 'meterDown');
}
function spcSettle(tok) {        // mossa finita e nessun proiettile in volo, senza esito: era andata a vuoto
  if (tok && tok.res === null && tok.ended && tok.proj <= 0) { tok.res = 'miss'; spcMeter(game.fighters[tok.side], -SPC_COST); }
}
function spcHit(tok) { if (tok && tok.res === null) { tok.res = 'hit'; spcMeter(game.fighters[tok.side], SPC_GAIN); return true; } return false; }
function spcMiss(tok) { if (tok && tok.res === null) { tok.res = 'miss'; spcMeter(game.fighters[tok.side], -SPC_COST); return true; } return false; }
var CUTIN_N = 62;   // durata (frame) del cut-in di Sponchia: ~1 s con il gioco in pausa

function endMove(f, recover, landPose) {
  f.landPose = recover ? (landPose || null) : null;
  f.mv = null; f.state = recover ? 'land' : (f.y > 0 ? 'jump' : 'idle'); f.t = 0; f.stun = recover || 0; f.crouch = false;
  if (f.y <= 0) { f.vy = 0; if (recover) f.kb = 0; }
}

function trail(f) { if (game.tick % 2 === 0) game.fx.push({ k: 'trail', x: f.x, y: f.y, dir: f.dir, id: f.c.id, pose: f.mv ? f.mv.pose : 'special', life: 10, t: 0 }); }

function hurt(f) {
  var h = f.crouch ? 62 : 82;
  if (f.state === 'move' && f.mv.pose === 'ko') h = 20;
  if (f.state === 'move' && f.mv.pose === 'cipFloor') h = 27;
  if (f.state === 'move' && f.mv.pose === 'cipFlick') h = 59;
  if (f.state === 'move' && f.mv.pose === 'sweep') h = 46;
  if (f.state === 'move' && f.mv.pose === 'jumpkick') h = 72;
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
  var tok = h.tok || (!isProj && att.mv && att.mv.spcTok) || null;
  if (counterActive(o) && !h.unblock) {
    spcMiss(tok); spcHit(o.mv.spcTok);
    o.mv = { name: 'ESPERIENZA!', pose: 'attack', dur: 26, upd: function (f, t) {
      if (t === 6) { var e = other(f);
        if (Math.abs(e.x - f.x) < 80) { e.state = 'idle'; e.mv = null;
          damage(f, e, { dmg: 13, stun: 22, kb: 4, unblock: true }, false); f.x += (e.x - f.x) * 0.3; }
        else proj(f, { vx: 6, y: 50, dmg: 10, kind: 'pass', name: 'pass' }); } } };
    o.t = 0; o.mv.hit = false; showName(o, 'ESPERIENZA!');
    spark(o.x + o.dir * 14, o.y + 50, '#7fd3ff'); game.hitstop = 8; o.meter = Math.min(100, o.meter + 8);
    return;
  }
  var dmg = Math.round(h.dmg * (h.noBoost && att.c.dmgBase ? att.c.dmgBase : att.c.dmgK));   // noBoost: la super di Melons non usa il moltiplicatore v0.7
  // parata: indietro tenuto. In piedi (solo indietro) para medi e alti; accovacciati (giu' + indietro) para medi e bassi.
  // Il colpo basso (sgambetto) si para solo accovacciati, il colpo alto (calcio in salto) solo in piedi.
  var oi = inputOf(o), crouchBlk = !!oi.down;
  game.lastHit = { by: att.c.id, to: o.c.id, lvl: h.lvl || 'mid', pose: att.mv ? att.mv.pose : 'proj', tick: game.tick, blocked: false, y: att.y, dmg: dmg };
  var heightOK = h.lvl === 'low' ? crouchBlk : (h.lvl === 'high' ? !crouchBlk : true);
  // v0.7: colpo alle spalle (Back-door): si para tenendo la direzione OPPOSTA all'attaccante, cioe' girandosi verso di lui e parando come sempre (indietro)
  var from=h.attackX!=null?h.attackX:att.x;
  var guardHeld = h.awayBlock ? (from > o.x ? !!oi.left : !!oi.right) : backHeld(o, oi);
  var blocking = o.y <= 0 && !h.unblock && guardHeld && heightOK &&
    (o.state === 'idle' || o.state === 'walk' || o.state === 'crouch' || o.state === 'block');
  if (blocking) {
    var chip = h.chip || isProj ? Math.max(1, Math.round(dmg * 0.15)) : 0;
    o.hp = Math.max(1, o.hp - chip); o.state = 'block'; o.t = 0; o.stun = 12; o.kb = -o.dir * 2;
    o.blockLow = crouchBlk; o.crouch = crouchBlk; o.guard = true;
    if(!h.deferMeterOnBlock&&!h.noOwnerMeter){if (tok && tok.res === null) spcMiss(tok); else att.meter = Math.min(100, att.meter + 3);}
    o.meter = Math.min(100, o.meter + 2);
    spark(o.x + o.dir * 12, o.y + (crouchBlk ? 34 : 50), '#9fd8ff'); game.hitstop = 3;
    game.lastHit.blocked = true; game.lastHit.blockLow = crouchBlk;
    if (h.awayBlock && att.mv) { att.mv.parried = true; showName(att, 'PARATO!'); }
    count(o, crouchBlk ? 'blockLow' : 'blockStand'); sfx('block');
    return;
  }
  o.crouch = false; o.guard = false;
  count(att, h.lvl === 'low' ? 'hitLow' : h.lvl === 'high' ? 'hitHigh' : 'hitMid');
  var armored = o.state === 'move' && o.mv.armor;
  o.hp = Math.max(0, o.hp - (armored ? Math.round(dmg * 0.5) : dmg));
  o.flash = 6; o.hitsTaken++;
  if (tok && tok.res === null) spcHit(tok); else if(!h.noOwnerMeter) att.meter = Math.min(100, att.meter + dmg * 0.9);
  o.meter = Math.min(100, o.meter + dmg * 0.6);
  spark(o.x - o.dir * 2, o.y + 48, '#fff2a0');
  game.hitstop = h.kd ? 8 : 5; if (h.kd) { game.shake = Math.max(game.shake, 6); vibe(40); } else vibe(15);
  if (o.hp > 0) sfx(h.kd || dmg >= 10 ? 'hitK' : 'hitP');
  if (h.onHit) h.onHit();
  if (o.hp <= 0) { o.hearts = 0; o.state = 'ko'; o.t = 0; o.mv = null; o.vy = 4; o.vx = -o.dir * 2.5; o.y = Math.max(o.y, 1); vibe(120); sfx('hitK'); sfx('ko'); return; }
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
  ['left', 'right', 'up', 'down', 'pun', 'kck', 'spc', 'sup'].forEach(function (k) { r[k] = keyIn[k] || touchIn[k]; });
  r.joySlide=!!touchIn.joySlide;
  r.joyJump=joyPointer!==null&&!!touchIn.up;
  return r;
}
function showName(f, n) { game.fx.push({ k: 'name', text: n, side: f.side, life: 70, t: 0 }); }
function spark(x, y, col) { for (var i = 0; i < 8; i++) { var a = Math.random() * 6.28, s = 1 + Math.random() * 2.5;
  game.fx.push({ k: 'spark', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, col: col, life: 14, t: 0 }); } }

// ---------------------------------------------------------------- aggiornamento combattente
function updateFighter(f, inp) {
  var o = other(f), c = f.c;
  // pressioni con piccolo buffer (il piu' recente tra pugno e calcio vince)
  ['pun', 'kck', 'spc', 'sup'].forEach(function (k) { if (inp[k] && !f.prev[k]) f.buf[k] = 8; else if (f.buf[k] > 0) f.buf[k]--; f.prev[k] = inp[k]; });
  f.t++; f.joySlide=false;
  if (f.spcTok && !(f.state === 'move' && f.mv && f.mv.spcTok === f.spcTok)) { f.spcTok.ended = true; spcSettle(f.spcTok); f.spcTok = null; }   // v0.6: la speciale e' finita
  if (f.mflash) { f.mflash.t++; if (f.mflash.t > 30) f.mflash = null; }
  if (f.bdCd > 0) f.bdCd--;
  if (f.guCd > 0) { f.guCd--; if (f.guCd > 0) f.buf.spc = 0; }
  if (f.philCd > 0) { f.philCd--; if (f.philCd > 0) f.buf.spc = 0; }
  if (f.dsCd > 0) { f.dsCd--; if (f.dsCd > 0) f.buf.spc = 0; }
  if (f.paoloCd > 0) { f.paoloCd--; if (f.paoloCd > 0) f.buf.spc = 0; }
  if (f.nosCd > 0) { f.nosCd--; if (f.nosCd > 0) f.buf.spc = 0; }
  if (f.carCd > 0) { f.carCd--; if (f.carCd > 0) f.buf.spc = 0; }
  if (f.flash > 0) f.flash--;
  if (f.invul > 0) f.invul--;
  if (f.hearts > 0) f.hearts--;
  if (f.ducks > 0) f.ducks--;
  if(f.carHold>0&&f.state!=='ko'){
    f.carHold--;f.vx=f.vy=f.kb=0;f.stun=3;
    f.buf.pun=f.buf.kck=f.buf.spc=f.buf.sup=0;return;
  }
  if(f.nosLock>0&&f.state!=='ko'){
    f.nosLock--;f.vx=f.vy=f.kb=0;f.stun=Math.max(f.stun||0,3);
    f.buf.pun=f.buf.kck=f.buf.spc=f.buf.sup=0;return;
  }
  var canAct = (f.state === 'idle' || f.state === 'walk' || f.state === 'crouch') && game.phase === 'fight';
  var airAct = f.state === 'jump' && game.phase === 'fight';
  var hasAtk = f.buf.pun || f.buf.kck, kind = f.buf.kck > f.buf.pun ? 'kck' : 'pun';

  if (canAct) {
    if (o.x !== f.x) f.dir = o.x > f.x ? 1 : -1;
    var back = backHeld(f, inp);
    f.guard = false;
    if (f.buf.sup && f.meter >= 100) {
      f.buf.sup = 0; f.meter = 0; var m = SPECIALS[c.id].sup(f); doMove(f, m); showName(f, m.name); sfx('super');
      game.superFreeze = m.freeze != null ? m.freeze : 36; game.superBy = f.side; vibe(50);
    } else if (f.buf.spc) {
      f.buf.spc = 0;
      if (specialCooldown(f) > 0) { /* In ricarica: non parte e non consuma barra. */ }
      else { var sm = SPECIALS[c.id].spc(f, inp);
        if (sm) { doMove(f, sm); spcStart(f, sm); if (c.id === 'melons') f.bdCd = BD_CD; else if (c.id === 'gu') f.guCd = GU_CD; else if (c.id === 'phil') f.philCd = PHIL_CD; else if (c.id === 'dscover') f.dsCd = DS_CD; else if(c.id==='paolo')f.paoloCd=PAO_CD; else if(c.id==='nosky')f.nosCd=NOS_CD; else if(c.id==='carbonari')f.carCd=CAR_CD; showName(f, sm.name); sfx('special'); } }
    } else if (hasAtk) {
      f.buf.pun = f.buf.kck = 0; doMove(f, normalMove(f, kind, !!inp.down, false));   // giu' + pugno/calcio = sgambetto basso
    } else if (inp.up) {
      f.state = 'jump'; f.t = 0; f.vy = 5.8; f.y = 0.1; f.crouch = false; f.airAtk = false; f.joyJump=!!inp.joyJump;
      f.vx = (inp.right ? 1 : inp.left ? -1 : 0) * c.speed * 1.15; sfx('jump');
    } else if (inp.down) {
      f.state='crouch';f.crouch=true;f.guard=back;
      // Solo la diagonale del joystick scivola; con la tastiera la guardia resta come prima.
      f.joySlide=!!inp.joySlide&&(!!inp.left!==!!inp.right);
      f.vx=f.joySlide?(inp.right?1:-1)*c.speed*(back?.62:.80):0;
    } else if (inp.left || inp.right) {
      var d = inp.right ? 1 : -1; f.crouch = false;
      if (f.state !== 'walk') { f.state = 'walk'; f.t = 0; }
      if (back) { f.guard = true; f.vx = d * c.speed * 0.55; }            // indietro = guardia (arretra piano)
      else f.vx = d * c.speed;
    } else { if (f.state !== 'idle') { f.state = 'idle'; f.t = 0; } f.crouch = false; f.vx = 0; }
  } else if (airAct) {
    if(f.joyJump&&inp.joyJump&&f.t<=7&&(!!inp.left!==!!inp.right))f.vx=(inp.right?1:-1)*c.speed*1.15;
    if (f.buf.spc && (c.id === 'ab' || c.id === 'sponchia')) { f.buf.spc = 0; var am = SPECIALS[c.id].spc(f, inp); doMove(f, am); spcStart(f, am); showName(f, am.name); sfx('special'); }
    else if (hasAtk && !f.airAtk) { f.buf.pun = f.buf.kck = 0; f.airAtk = true; doMove(f, normalMove(f, kind, false, true)); }   // calcio volante
  }

  if (f.state === 'move') {
    f.mv.upd(f, f.t);
    if (f.state === 'move' && f.t >= f.mv.dur) endMove(f);
  } else if (f.state === 'hit' || f.state === 'block' || f.state === 'land') {
    f.vx = f.kb; f.kb *= 0.85;
    if (--f.stun <= 0) { f.state = 'idle'; f.t = 0; f.kb = 0; f.vx = 0; f.crouch = false; f.guard = false; f.landPose = null; }
  } else if (f.state === 'down') {
    if (f.y <= 0 && f.t > 6) { f.vx *= 0.8; }
    if (f.t > 56 && !(f.carAir&&f.y>0)) { f.state = 'idle'; f.t = 0; f.invul = 20; f.vx = 0; }
  } else if (f.state === 'ko') {
    if (f.y <= 0) f.vx *= 0.85;
  }

  // fisica
  var airborne = f.y > 0 || f.vy > 0;
  if (airborne) { f.vy -= GRAV; f.y += f.vy; if (f.y <= 0) { f.y = 0; f.vy = 0;
    if(f.carAir){f.carAir=false;if(f.state==='down')f.t=44;sfx('land');game.shake=Math.max(game.shake,6);spark(f.x,4,'#ffa975');}
    if (f.state === 'jump') { f.state = 'land'; f.stun = 4; f.kb = 0; f.t = 0; f.airAtk = false; f.landPose = null; sfx('land'); }
    else if (f.state === 'move' && f.mv.air && f.mv.pose === 'jumpkick') { endMove(f, 4); f.airAtk = false; sfx('land'); }
    f.airAtk = false; } }
  f.x += f.vx;
  f.x = Math.max(16, Math.min(ARENA_W - 16, f.x));
}

function separate() {
  var a = game.fighters[0], b = game.fighters[1];
  if (a.state === 'ko' || b.state === 'ko') return;
  var dx = b.x - a.x, min = 34;
  var np = (a.state === 'move' && a.mv.nopush) || (b.state === 'move' && b.mv.nopush);   // v0.5: la schiacciata di AB passa sopra senza spingere l'avversario
  if (!np && Math.abs(dx) < min && Math.abs(a.y - b.y) < 70) {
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
    if (p.fb && p.y < p.r && p.vy < 0) {   // v0.16: passaggio filtrante di Gian, un solo rimbalzo a terra
      if (p.fb === 1) { p.fb = 2; p.y = p.r; p.vy = -p.vy * 0.82; spark(p.x, 3, '#ffd567'); sfx('dribble'); } else p.life = 0;
    }
    if (p.y < 2 && p.arc) { p.life = 0; spark(p.x, 4, '#ffb070'); }
    // respinta (Muro Difensivo)
    var rf = tgt.state === 'move' && tgt.mv.reflect && tgt.t >= tgt.mv.reflect[0] && tgt.t <= tgt.mv.reflect[1];
    if (rf && Math.abs(p.x - (tgt.x + tgt.dir * 18)) < 18 + p.r && p.y > tgt.y && p.y < tgt.y + 100) {
      p.owner = tgt.side; p.vx = -p.vx * 1.15; p.vy = Math.abs(p.vy) * 0.3; p.g = p.arc ? p.g : 0; p.home = 0;
      p.arc = false; p.g = 0; p.life = 120;
      spark(p.x, p.y, '#9fffb0'); tgt.meter = Math.min(100, tgt.meter + 6); showName(tgt, 'RESPINTO!');
      if (p.spcTok) { spcMiss(p.spcTok); p.spcTok.proj--; p.spcTok = null; }   // il tiro respinto e' un tiro a vuoto per chi l'ha lanciato
      if (tgt.mv && tgt.mv.spcTok) spcHit(tgt.mv.spcTok);                    // il Muro Difensivo ha funzionato
      continue;
    }
    // collisione col bersaglio
    var hb = hurt(tgt);
    if (p.trail && !p.bouncing) { p.trail.push([p.x, p.y]); if (p.trail.length > 9) p.trail.shift(); }
    if (!p.bouncing && (!p.highArc || p.vy < 0) && p.x + p.r > hb.x0 && p.x - p.r < hb.x1 && p.y + p.r > hb.y0 && p.y - p.r < hb.y1 &&
        !tgt.invul && tgt.state !== 'ko' && tgt.state !== 'down') {
      var owner = game.fighters[p.owner];
      var hh = p.hearts;
      damage(owner, tgt, { tok: p.spcTok, noBoost: p.noBoost, dmg: p.dmg, stun: p.stun, kb: 2.5, kd: p.kd, unblock: p.unblock, noOwnerMeter:p.noMeterSide===p.owner, chip: 1, lvl: p.highArc ? 'high' : undefined,
        onHit: hh ? function () { tgt.hearts = hh; sfx('heartHit'); spark(tgt.x, tgt.y + 84, '#ff6fa8'); } : p.kind === 'guMini' ? function () { spark(p.x, p.y, '#ffd567'); } : p.kind === 'dsIce' ? function () { spark(tgt.x, p.y, '#bcf7ff'); } : null }, true);
      if (p.bounce) {   // v0.4: il pallone grande rimbalza via dalla testa con un lampo
        p.bouncing = true; p.vy = 3.4; p.vx = -Math.sign(p.vx || 1) * 1.7; p.g = 0.24; p.life = 34; p.flash = 7; p.home = 0;
        game.fx.push({ k: 'flash', x: p.x, y: p.y, life: 9, t: 0 }); sfx('ballHit');
      } else p.life = 0;
      if (p.kind === 'wave') { game.fx.push({ k: 'flash', x: p.x, y: p.y, life: 9, t: 0, red: true }); game.shake = Math.max(game.shake, 8); }
    }
    if (p.bouncing) { if (p.flash > 0) p.flash--; if (p.y < p.r && p.vy < 0) { p.vy = -p.vy * 0.55; p.y = p.r; } }
    // proiettili bassi che si scontrano si annullano (quelli ad arco li scavalcano)
    for (var j = 0; j < game.projs.length; j++) {
      var q = game.projs[j];
      if (q !== p && q.owner !== p.owner && !q.arc && !p.arc && q.life > 0 && Math.abs(q.x - p.x) < 10 && Math.abs(q.y - p.y) < 14) {
        q.life = 0; p.life = 0; spark(p.x, p.y, '#fff');
      }
    }
    if (p.life <= 0 || p.x < -20 || p.x > ARENA_W + 20) { if (p.spcTok) { p.spcTok.proj--; spcSettle(p.spcTok); p.spcTok = null; } game.projs.splice(i, 1); }
  }
}

// ---------------------------------------------------------------- IA CPU
function attacking(f) { return f.state === 'move' && f.mv.pose !== 'ko'; }
// tipo di minaccia: 0 nessuna, 1 media/proiettile, 2 bassa (sgambetto), 3 alta (calcio in salto)
function threatOf(o) {
  if (!attacking(o)) return 0;
  return o.mv.low ? 2 : (o.mv.pose === 'jumpkick' ? 3 : 1);
}
function cpuThink(f, inp, lvl) {
  var o = other(f), ai = f.ai, L = LEVELS[lvl], dist = Math.abs(o.x - f.x), c = f.c;
  inp.pun = inp.kck = inp.spc = inp.sup = 0;
  if (ai.clearDown) { inp.down = 0; ai.clearDown = false; }
  // Taratura solo di Lollo: meno penetrazioni a vuoto, più decisioni ravvicinate.
  var mcy=c.id==='marcy'&&lvl!==1, no=c.id==='nosky', ca=c.id==='carbonari', pa=c.id==='paolo', si=c.id==='simo', dc = c.id === 'dscover', lol = c.id === 'lollo', react = mcy?Math.max(3,Math.round(L.react*(lvl===0?.88:.80))):no?Math.max(3,Math.round(L.react*[.97,.98,.95][lvl])):ca?Math.max(3,Math.round(L.react*(lvl===0?.87:lvl===1?.82:.76))):pa?Math.max(3,Math.round(L.react*[.85,.80,.76][lvl])):si?Math.max(3,Math.round(L.react*[.82,.77,.74][lvl])):dc ? Math.max(3,Math.round(L.react*(lvl===0?.89:lvl===1?.90:.76))) : lol ? Math.max(3, Math.round(L.react * [.82,.75,.65][lvl])) : L.react;
  // memoria con ritardo di reazione
  var tk = threatOf(o);
  if (!tk && game.projs.some(function (p) { return p.owner === o.side && Math.abs(p.x - f.x) < 90; })) tk = 1;
  ai.hist.push(tk);
  if (ai.hist.length > react) ai.hist.shift();
  var threat = ai.hist.length >= react ? ai.hist[0] : 0;
  var back = f.dir > 0 ? 'left' : 'right', fwd = f.dir > 0 ? 'right' : 'left';
  if (game.phase !== 'fight') { inp.left = inp.right = inp.up = inp.down = 0; return; }
  if (ai.blockT > 0) { ai.blockT--; inp[back] = 1; inp[fwd] = 0; inp.up = 0; inp.down = ai.blockLow ? 1 : 0; return; }
  if (threat && !ai.decided) {
    ai.decided = true;
    if (Math.random() < L.block && dist < 150) {
      ai.blockT = 20; ai.blockLow = threat === 2;        // bassa: si para accovacciati; alta: in piedi
      inp[back] = 1; inp[fwd] = 0; inp.up = 0; inp.down = ai.blockLow ? 1 : 0; return;
    }
  }
  if (!threat) ai.decided = false;
  if (f.state === 'jump' && Math.random() < 0.08) {
    if ((c.id === 'ab' || c.id === 'sponchia') && Math.random() < 0.5) inp.spc = 1; else if (Math.random() < 0.5) inp.pun = 1; else inp.kck = 1;
  }
  if (--ai.thinkT > 0) { inp.up = 0; return; }
  // Edo a Difficile spreca meno cariche leggibili e decide prima nelle finestre utili.
  var edoHard = c.id === 'edo' && lvl === 2;
  var edoBPrep = c.id==='edo1' && lvl < 2;
  var pace = mcy?Math.max(2,Math.round(L.think*(lvl===0?.82:.63))):no?Math.max(2,Math.round(L.think*[.86,.875,1][lvl])):ca?Math.max(2,Math.round(L.think*(lvl===0?.82:lvl===1?.80:.76))):pa ? Math.max(2,Math.round(L.think*[.72,.70,.72][lvl])):si ? Math.max(2,Math.round(L.think*[.68,.67,.75][lvl])):dc ? Math.max(2,Math.round(L.think*(lvl===0?.84:lvl===1?.82:.75))) : lol ? Math.max(2,Math.round(L.think*[.77,.675,.64][lvl])) : edoBPrep ? Math.round(L.think * (lvl===0 ? .87 : .75)) : edoHard ? Math.round(L.think * .375) : c.id === 'cippo' ? Math.round(L.think * (lvl === 0 ? 1.05 : 0.88)) : L.think;
  ai.thinkT = pace + ((Math.random() * pace) | 0);
  inp.left = inp.right = inp.up = inp.down = 0;
  var r = Math.random();
  if (f.meter >= 100 && Math.random() < L.sup * (c.id === 'cippo' && lvl === 0 ? 0.75 : 1) && dist < ({ jurgi: 110, brollo: 200, ab: 200, bozzo: 160, sponchia: 260, melons: 300, gu: 305, marcy: 230, chine: 210, mihalich: 150, gian: 380, phil: 255, cippo: 245, edo: 280, edo1: 255, lollo: 180, dscover: 285, simo: 255, paolo: 235, nosky: 265, carbonari: 230 }[c.id])) { inp.sup = 1; return; }
  // Phil usa la doppia tripla prima di entrare in mischia, quando ha spazio per i due tiri.
  if (c.id === 'phil' && dist > 57 && dist < 255 && f.philCd <= 0 && r < L.spc * 3) { inp.spc = 1; return; }
  if (c.id === 'cippo' && dist >= 50 && dist < 200 && r < L.spc * (lvl === 0 ? 0.5 : 1.25)) { inp.spc = 1; return; }
  if (c.id === 'edo' && dist >= 59 && dist < 125 && r < L.spc * (edoHard ? .45 : 1)) { inp.spc = 1; return; }
  if (c.id === 'edo1' && dist >= (edoBPrep?90:66) && dist <= 240 && r < L.spc * (edoBPrep&&lvl===0?1.35:1.3)) { inp.spc = 1; return; }
  if (lol && dist >= 54 && dist < 143 && !o.guard && o.y < 10 && r < L.spc * [1.09,1.17,1.20][lvl]) { inp.spc = 1; return; }
  if (c.id==='dscover' && f.dsCd<=0 && dist >= (dc?65:60) && dist < (dc?123:120) && o.y < (dc?13:20) && !o.guard && r < L.spc * (dc?(lvl===1?1.05:1.13):1.15)) { inp.spc=1;return; }
  if (si && dist>=77 && dist<156 && o.y<17 && !o.guard && !attacking(o) && r<L.spc*(lvl===0?1.15:1.2)){inp.spc=1;return;}
  if (pa&&f.paoloCd<=0&&dist>=68&&dist<165&&o.y<17&&!o.guard&&!attacking(o)&&r<L.spc*[1.2,1.18,1.16][lvl]){inp.spc=1;return;}
  if (no&&f.nosCd<=0&&dist>=70&&dist<155&&o.y<18&&!o.guard&&r<L.spc*[.43,.55,.58][lvl]){inp.spc=1;return;}
  if (c.id==='carbonari'&&f.carCd<=0&&(ca?(dist>=66&&dist<157&&o.y<19&&!o.guard&&!attacking(o)&&r<L.spc*(lvl===0?1.12:lvl===1?1.18:1.14)):(dist>=52&&dist<168&&o.y<24&&r<L.spc*1.22))){inp.spc=1;return;}
  if (dist > 150) {
    if ((c.id === 'jurgi' && r < L.spc * 1.3 || c.id === 'brollo' && r < L.spc * 0.5)) { inp.spc = 1; if (c.id === 'brollo') inp[fwd] = 1; return; }
    if ((c.id === 'ab' || (c.id === 'gu' && specialCooldown(f) <= 0) || (c.id === 'chine' && dist < 173) || (c.id === 'mihalich' && dist < 250) || (c.id === 'gian' && dist < 330) || (c.id === 'phil' && dist < 220 && specialCooldown(f) <= 0)) && r < L.spc) { inp.spc = 1; return; }
    if (c.id === 'melons' && f.bdCd <= 0 && r < L.spc * 1.2) { inp.spc = 1; return; }          // Back-door: entra alle spalle anche da lontano
    inp[fwd] = 1; if (Math.random() < 0.08) inp.up = 1; return;
  }
  if (dist > c.reach + 8) {
    if (r < L.spc * (c.id === 'brollo' ? 0.4 : 1) && specialCooldown(f) <= 0 && (c.id !== 'marcy' || dist < (mcy?46:63)) && !lol && !dc && !si && !pa && !no && !ca) { inp.spc = 1; if (c.id === 'jurgi' && dist < 120) inp[fwd] = 1; return; }
    if (r < L.spc + 0.12) { inp.up = 1; inp[fwd] = 1; return; }
    inp[fwd] = 1; return;
  }
  if (r < L.aggr * (mcy?(lvl===0?1.10:1.12):no?[1.14,1.15,1.12][lvl]:ca?1.13:pa?[1.15,1.13,1.14][lvl]:si?(lvl===0?1.15:1.17):dc ? (lvl===0?1.09:lvl===1?1.08:1.13) : lol ? [1.12,1.15,1.15][lvl] : edoHard ? 1.05 : 1)) {
    var q = Math.random();
    if (q < 0.28) { inp.down = 1; ai.clearDown = true; if (Math.random() < 0.5) inp.pun = 1; else inp.kck = 1; }   // sgambetto
    else if (q < 0.62) inp.kck = 1; else inp.pun = 1;
    return;
  }
  if (r < L.aggr + L.spc && specialCooldown(f) <= 0 && (c.id !== 'phil' || dist >= 52) && !edoBPrep && !lol && !dc && !si && !pa && !no && !ca && (!mcy||dist<46)) { inp.spc = 1; if (c.id === 'bozzo' && Math.random() < 0.4) inp[fwd] = 1; return; }
  if (r < 0.9) { inp[back] = 1; return; }
}

// ---------------------------------------------------------------- ciclo partita
function updateFight() {
  game.tick++;
  if (game.flash > 0) game.flash--;
  if (game.superFreeze > 0) {
    game.superFreeze--;
    if (game.superFreeze === 0 && game.cutin) {
      var ending = game.cutin; game.cutin = null;
      if (ending.afterFreeze) game.superFreeze = ending.afterFreeze;
      if (ending.afterSound) sfx(ending.afterSound);
    }
    return;
  }
  if (game.hitstop > 0) { game.hitstop--; return; }
  var F = game.fighters;
  game.phaseT++;
  if (game.phase === 'intro') {
    game.banner = game.phaseT < 60 ? (game.round === 3 ? 'ROUND FINALE' : 'ROUND ' + game.round) : 'VIA!';
    if (game.phaseT === 1) sfx('round'); else if (game.phaseT === 60) sfx('fight');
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
        recordArcadeResult(p1won); sfx(p1won ? 'win' : 'ko');
        if (!game.quiet) console.log('PF_MATCH_END ' + JSON.stringify({ wins: game.wins, p1: CHARS[game.p1].id, p2: CHARS[game.p2].id }));
        return;
      }
      game.round++; startRound(); return;
    }
  }
  // input
  var pin = AUTO ? cpuIn[0] : mergedPlayerInput();
  if (AUTO) cpuThink(F[0], cpuIn[0], game.level);
  cpuThink(F[1], cpuIn[1], game.level);
  if (PF.dummy) { ['left', 'right', 'up', 'down', 'pun', 'kck', 'spc', 'sup'].forEach(function (k) { cpuIn[1][k] = PF.dummy[k] || 0; }); }   // solo test: avversario manovrato a mano
  var none = newInput();
  var active = game.phase === 'fight';
  updateFighter(F[0], active ? pin : none);
  updateFighter(F[1], active ? cpuIn[1] : none);
  separate();
  updateProjectiles();
  for (var i = game.fx.length - 1; i >= 0; i--) { var e = game.fx[i]; e.t++;
    if (e.k === 'guCatapult') updateGuCatapult(e);
    if (e.k === 'viceBoard') updateViceBoard(e);
    if (e.k === 'roosterPen') updateRoosters(e);
    if (e.k === 'carBackboard') updateCarBackboard(e);
    if (e.k === 'gdfBoat') updateGdfBoat(e);
    if (e.k === 'philHoop') updatePhilHoop(e);
    if (e.k === 'edoPair') updateEdoPair(e);
    if (e.k === 'spark') { e.x += e.vx; e.y += e.vy; e.vy -= 0.1; }
    if (e.k === 'bball' && !e.fixed) { e.vy -= 0.24; e.x += e.vx; e.y += e.vy; if (e.y < BIG_R && e.vy < 0) { e.y = BIG_R; e.vy = -e.vy * 0.55; e.vx *= 0.8; } }
    if (e.t >= e.life) game.fx.splice(i, 1); }
  if (game.shake > 0) game.shake--;
  // camera
  var mid = (F[0].x + F[1].x) / 2;
  var target = VW >= ARENA_W ? (ARENA_W - VW) / 2 : Math.max(0, Math.min(ARENA_W - VW, mid - VW / 2));
  game.cam += (target - game.cam) * 0.15;
}

// ---------------------------------------------------------------- menu
var BTN = [], buttonScreen = null; // pulsanti menu correnti in coordinate logiche
function menuTap(lx, ly) {
  if (buttonScreen !== game.screen) return;
  for (var i = 0; i < BTN.length; i++) { var b = BTN[i];
    if (lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h) { b.fn(); return; } }
  if (game.screen === 'vs') game.vsT = 999;
}
var ARCADE_N=7;
function shuffled(list){
  for(var i=list.length-1;i>0;i--){
    var j=(Math.random()*(i+1))|0,t=list[i];list[i]=list[j];list[j]=t;
  }
  return list;
}
function showModeSelect(mode){
  game.mode=mode;game.arcade=null;game.titleMode=mode==='arcade'?1:0;
  game.screen='select';game.result=null;game.t=0;loadFields();
}
function goSelect(){showModeSelect('free');}
function startArcadeSelect(){showModeSelect('arcade');}
function titleMenu(){
  game.screen='title';game.arcade=null;game.mode='free';game.result=null;game.t=0;game.menuSel=0;
}
function confirmSelect(){
  if(game.screen!=='select')return;
  game.p1=game.sel;
  if(game.mode==='arcade'){
    var others=CHARS.map(function(c,i){return i;}).filter(function(i){return i!==game.p1;});
    var floors=FIELDS.map(function(f,i){return i;});
    game.arcade={player:game.p1,opponents:shuffled(others).slice(0,ARCADE_N),stages:shuffled(floors).slice(0,ARCADE_N),
      step:0,cleared:0,retries:0,level:game.level};
    queueArcadeFight();return;
  }
  game.sel=game.p2===game.p1?(game.p1+1)%CHARS.length:game.p2;
  game.screen='opponent';game.t=0;
}
function confirmOpponent(){
  if(game.screen!=='opponent')return;
  game.p2=game.sel;game.screen='field';game.t=0;loadFields();
}
function chooseCurrent(){
  if(game.screen==='opponent')confirmOpponent();else if(game.screen==='select')confirmSelect();
}
function selectTile(i){
  if(game.sel===i&&isTouch){chooseCurrent();return;}
  game.sel=i;
}
function backFromRoster(){
  if(game.screen==='opponent'){game.screen='select';game.sel=game.p1;game.t=0;}
  else titleMenu();
}
function queueArcadeFight(){
  var a=game.arcade;
  if(!a||a.step<0||a.step>=a.opponents.length)return;
  game.p1=a.player;game.p2=a.opponents[a.step];game.field=a.stages[a.step];game.level=a.level;
  game.result=null;game.screen='vs';game.vsT=0;game.t=0;loadField(game.field);
}
function recordArcadeResult(won){
  var a=game.arcade;
  if(AUTO||game.mode!=='arcade'||!a||!won)return;
  a.cleared=Math.max(a.cleared,a.step+1);
  if(a.cleared===ARCADE_N){game.screen='cup';game.t=0;}
}
function arcadeNext(){
  if(game.screen!=='result'||!game.arcade||!game.result)return;
  if(game.result.win)game.arcade.step++;
  else game.arcade.retries++;
  queueArcadeFight();
}
function confirmField() {
  var n = FIELDS.length;
  game.field = game.fieldSel >= n ? (Math.random() * n) | 0 : game.fieldSel;   // ultima voce = CASUALE
  loadField(game.field);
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
    if(k==='ArrowUp'||k==='ArrowDown')game.titleMode=1-game.titleMode;
    if(ok){if(game.titleMode===1)startArcadeSelect();else goSelect();}
  } else if (game.screen === 'select'||game.screen==='opponent') {
    if (k === 'ArrowLeft') game.sel = (game.sel + CHARS.length - 1) % CHARS.length;
    if (k === 'ArrowRight') game.sel = (game.sel + 1) % CHARS.length;
    if (CHARS.length > 9 && k === 'ArrowDown' && game.sel < SEL_ROW) game.sel = Math.min(CHARS.length - 1, game.sel + SEL_ROW);
    if (CHARS.length > 9 && k === 'ArrowUp' && game.sel >= SEL_ROW) game.sel -= SEL_ROW;
    if (ok) chooseCurrent();
    if (k === 'Escape') backFromRoster();
  } else if (game.screen === 'field') {
    var nn = FIELDS.length + 1;
    if (k === 'ArrowLeft') game.fieldSel = (game.fieldSel + nn - 1) % nn;
    if (k === 'ArrowRight') game.fieldSel = (game.fieldSel + 1) % nn;
    if (k === 'ArrowDown') game.fieldSel = Math.min(nn - 1, game.fieldSel + 4);
    if (k === 'ArrowUp') game.fieldSel = Math.max(0, game.fieldSel - 4);
    if (ok) confirmField();
    if (k === 'Escape') {game.screen='opponent';game.sel=game.p2;game.t=0;}
  } else if (game.screen === 'vs') { if (ok) game.vsT = 999; }
  else if (game.screen === 'result') {
    var arc=game.mode==='arcade'&&game.arcade,acts=arc?[arcadeNext,titleMenu]:[startMatch,goSelect,titleMenu];
    if(k==='ArrowLeft'||k==='ArrowUp')game.menuSel=(game.menuSel+acts.length-1)%acts.length;
    if(k==='ArrowRight'||k==='ArrowDown')game.menuSel=(game.menuSel+1)%acts.length;
    if(ok)acts[game.menuSel]();
    if(k==='Escape')titleMenu();
  } else if(game.screen==='cup'&&(ok||k==='Escape'))titleMenu();
}

function update() {
  if (PF.pauseWhen && !PF.paused) { try { if (PF.pauseWhen()) { PF.paused = true; PF.pauseWhen = null; } } catch (e) { PF.pauseWhen = null; } }   // solo test: ferma il gioco al fotogramma voluto
  if (portrait || PF.paused) return;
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
function drawBG(cam, forceDefault) {
  var fi = forceDefault ? 0 : game.field;
  if (fi > 0 && fieldOk(fi)) { drawFieldBG(FIELDS[fi], cam); return; }
  var bgY = GROUND - (BGH - 28); // piedi a 28 px dal fondo dello sfondo
  if (bgY > 0) { ctx.fillStyle = '#26305a'; ctx.fillRect(0, 0, VW, bgY + 1); }
  ctx.drawImage(BG, Math.round(-cam), Math.round(bgY));
  if (VW > ARENA_W) { ctx.fillStyle = '#0b0f24'; ctx.fillRect(0, 0, -cam, VH); ctx.fillRect(ARENA_W - cam, 0, VW, VH); }
}
function frameOf(f) {
  var s = f.state;
  if (s === 'ko') return f.y > 0 || f.t < 10 ? 'hit' : 'ko';
  if (s === 'down') return f.y > 0 || f.t < 8 ? 'hit' : (f.t > 46 ? 'idle' : 'ko');
  if (s === 'hit') return f.nosLock>0?'idle':'hit';
  if (s === 'block') return f.blockLow ? 'crouch' : 'guard';          // parata: guardia in piedi o in basso
  if (s === 'land' && f.landPose) return f.landPose;                  // atterraggio dedicato delle super
  if (s === 'crouch') return 'crouch';                                 // accovacciato (anche con giu' + indietro)
  if (s === 'walk') return f.guard ? 'guard' : ((Math.floor(f.t / 9) % 2) ? 'walk' : 'idle');   // indietro = guardia
  if (s === 'jump') return 'walk';
  if (s === 'move') {
    var mv = f.mv, t = f.t;
    if (mv.counter && mv.pose === 'special') return 'special';
    if (mv.pose === 'attack' && !mv.air && t < 3) return 'idle';
    if (mv.pose === 'kick') return (t < 4 || t > mv.dur - 6) ? 'guard' : 'kick';
    if (mv.pose === 'sweep') return (t < 2 || t > mv.dur - 5) ? 'crouch' : 'sweep';
    return mv.pose;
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
  var ax = fr.ax; if (pose === 'ko' && sp.frames.ko) ax = fr.w / 2;
  var left = dir < 0 && sp.imgL;                 // foglio sinistro: niente specchio, numeri leggibili
  if (left) { ax = fr.w - ax; ctx.scale(sx, sy); } else ctx.scale(dir * sx, sy);
  if (opt.alpha != null) ctx.globalAlpha = opt.alpha;
  var im = left ? (opt.white ? sp.whiteL : sp.imgL) : (opt.white ? sp.white : sp.img);
  ctx.drawImage(im, fr.x, fr.y, fr.w, fr.h, -ax * k, -fr.h * k, fr.w * k, fr.h * k);
  ctx.restore();
}
function drawFighter(f, cam) {
  var x = f.x - cam, base = GROUND - f.y, pose = frameOf(f), o = { sx: 1, sy: 1, rot: 0 }, t = game.tick;
  // ombra
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; var sw = 22 - Math.min(12, f.y / 6);
  ctx.beginPath(); ctx.ellipse(x, GROUND, sw, 4, 0, 0, 6.28); ctx.fill();
  if (f.state === 'idle' || f.state === 'block') o.sy = 1 + Math.sin(t / 9 + f.side * 2) * 0.012, base += 0;
  if(f.joySlide){
    var sx=f.vx>0?1:-1;
    ctx.strokeStyle='rgba(210,236,255,.62)';ctx.lineWidth=1.7;
    ctx.beginPath();ctx.moveTo(x-sx*26,base-3);ctx.lineTo(x-sx*44,base-3);
    ctx.moveTo(x-sx*23,base-7);ctx.lineTo(x-sx*33,base-7);ctx.stroke();
    o.rot=.035*sx*f.dir;
  }
  if (f.state === 'walk' && !f.guard) base -= Math.abs(Math.sin(f.t / 9 * Math.PI)) * 1.5;
  if (f.state === 'move' && f.mv.pose === 'attack' && f.t < 10) o.rot = 0.06;
  if (f.state === 'block') { x -= f.dir * 1; }
  if (f.state === 'hit' && !(f.nosLock>0)) { o.rot = -0.1; x += (f.t % 4 < 2 ? 1 : -1); }
  if (f.state === 'land' && !f.landPose) { o.sy = 0.9; o.sx = 1.06; }
  if (f.state === 'jump') { o.rot = f.vy > 0 ? -0.04 : 0.05; }
  if (f.state === 'move' && f.mv.pose === 'special' && f.t < 6) { o.sy = 0.94; o.sx = 1.04; }
  if (f.state === 'win') o.sy = 1 + Math.abs(Math.sin(f.t / 10)) * 0.04;
  if (f.state === 'move' && f.mv.spin != null) o.sx = Math.max(0.12, Math.abs(Math.cos(Math.PI * f.mv.spin)));      // v0.5: giro su se' stesso
  var raging = f.state === 'move' && f.mv.rage && f.t < f.mv.rage;
  if (raging) drawRageAura(f, x, base);
  if (f.invul && f.state !== 'ko' && !raging && (f.t % 6 < 3)) o.alpha = 0.55;
  if (f.state === 'move' && f.mv.fade) o.alpha = f.mv.fade;
  if (raging) { var rp = rageProg(f); x += (t % 2 ? 1 : -1) * (0.8 + 1.8 * rp); if (t % 3 === 0) base -= 1; }
  if (f.state==='move'&&f.mv.dsFrozen) {
    ctx.fillStyle='rgba(100,225,255,.22)';ctx.beginPath();ctx.ellipse(x,base-43,26,50,0,0,6.28);ctx.fill();
  }
  if(f.state==='move'&&f.mv.lolloSway!=null){o.rot=f.mv.lolloSway*.022;o.sx=1+f.mv.lolloSway*.027;}
  if(f.mv?.carFury)drawCarFury(x,base,t);
  drawSprite(f.c.id, pose, x, base, f.dir, o);
  if(f.nosLock>0){
    ctx.strokeStyle='rgba(255,227,122,.8)';ctx.lineWidth=1.8;
    for(var z=0;z<2;z++){
      var side=z?1:-1,off=side*(17+3*Math.sin(t*.33));ctx.beginPath();
      ctx.moveTo(x+off,base-47);ctx.lineTo(x+off+side*8,base-54);
      ctx.lineTo(x+off+side*4,base-63);ctx.lineTo(x+off+side*12,base-72);ctx.stroke();
    }
    txt('PARALIZZATO!',x,base-91,8.2,'#ffdf6f');
  }
  if (f.state==='move'&&f.mv.dsStick!=null) drawDsStick(x,base,f.dir,f.mv.dsStick);
  if(f.mv?.roosterCow)drawMarcyCowhand(x,base,f.dir,f.mv,cam);
  if (f.state === 'move' && f.mv.viceCrutch != null) {
    drawViceCrutch(x, base, f.dir, f.mv.viceCrutch);
    // Ridisegna solo le dita davanti all'impugnatura, non l'intero sprite.
    ctx.save(); ctx.beginPath(); ctx.ellipse(x + f.dir * 27.5, base - 34, 3.65, 3.15, 0, 0, Math.PI * 2); ctx.clip();
    drawSprite(f.c.id, pose, x, base, f.dir, o); ctx.restore();
  }
  if (f.state === 'move' && f.mv.viceInk != null) {
    var ink = f.mv.viceInk;
    drawViceBoard(x + f.dir * 21, base - 46, -f.dir * 0.21, 1, ink);
    if (ink > 0 && ink < 1) {
      ctx.fillStyle = '#213366'; ctx.fillRect(x + f.dir * (10 + 20 * ink), base - 51 + 4 * Math.sin(ink * 32), 7, 2);
    }
  }
  if (raging && t % 6 < 2) { var o2 = { sx: 1, sy: 1, rot: 0, white: true, alpha: 0.4 + 0.3 * rageProg(f) }; drawSprite(f.c.id, pose, x, base, f.dir, o2); }
  if (f.hearts > 0) drawHearts(x, base - 96, t);
  if (f.ducks > 0 && f.state !== 'ko') drawLolloDucks(x, base - 104, f.ducks);
  if (f.state === 'move' && f.mv.ball) { var bp = f.mv.ball(f); if (bp) drawBigBall(x + f.dir * bp[0], base - bp[1], BIG_R, f.mv.flash > 0, !!bp[2]); }
  if (f.flash > 0) { o.white = true; o.alpha = 0.75; drawSprite(f.c.id, pose, x, base, f.dir, o); }
  // scudo parata / muro / esperienza
  if (f.state === 'block') { ctx.strokeStyle = 'rgba(140,210,255,0.9)'; ctx.lineWidth = 2; var by0 = f.blockLow ? 30 : 46; ctx.beginPath(); ctx.arc(x + f.dir * 10, base - by0, 30, f.dir > 0 ? -1 : 2.14, f.dir > 0 ? 1 : 4.14); ctx.stroke(); }
  if (f.state === 'move' && (f.mv.reflect && f.t >= f.mv.reflect[0] && f.t <= f.mv.reflect[1])) {
    ctx.fillStyle = 'rgba(120,255,160,' + (0.25 + 0.15 * Math.sin(t)) + ')'; ctx.fillRect(x + f.dir * 16 - 3, base - 96, 6, 92); }
  if (f.state === 'move' && f.mv.aura && f.t >= f.mv.aura[0] && f.t <= f.mv.aura[1]) {
    ctx.strokeStyle = 'rgba(255,170,60,' + (0.45 + 0.3 * Math.sin(t / 2)) + ')'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, base - 40, f.mv.auraRadius || 48, 46, 0, 0, 6.28); ctx.stroke(); }
  if (counterActive(f)) { ctx.strokeStyle = 'rgba(120,200,255,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(x - 20, base - 90, 40, 90); }
  if (f.state === 'move' && f.mv.armor) { ctx.strokeStyle = 'rgba(255,200,60,' + (0.5 + 0.4 * Math.sin(t / 2)) + ')'; ctx.lineWidth = 2; ctx.strokeRect(x - 18, base - 92, 36, 92); }
}
// progresso della trasformazione di Brollo (0..1): nei 36 frame di freeze + i frame di carica dopo
function rageProg(f) {
  var fz = game.superFreeze > 0 && game.superBy === f.side ? game.superFreeze : 0;
  if (fz > 0) return Math.max(0, 1 - fz / 36) * 0.75;
  return 0.75 + 0.25 * Math.min(1, f.t / Math.max(1, f.mv.rage));
}
function drawRageAura(f, x, base) {
  var t = game.tick, pr = rageProg(f), cy = base - 44, ar = 26 + 18 * pr + 3 * Math.sin(t / 2);
  var g = ctx.createRadialGradient(x, cy, 4, x, cy, ar * 1.9);
  g.addColorStop(0, 'rgba(255,70,20,' + (0.35 + 0.35 * pr) + ')'); g.addColorStop(0.55, 'rgba(255,20,0,' + (0.18 + 0.2 * pr) + ')'); g.addColorStop(1, 'rgba(255,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - ar * 2, cy - ar * 2, ar * 4, ar * 4);
  for (var i = 0; i < 9; i++) {                       // fiamme a pixel che salgono
    var fx = x + (i - 4) * 5.5, ph = (t * 2.6 + i * 13) % 46, fh = 10 + (i % 3) * 5;
    ctx.fillStyle = 'rgba(255,' + (70 + ((i * 37) % 120)) + ',20,' + (0.75 * (1 - ph / 46)) + ')';
    ctx.fillRect(Math.round(fx), Math.round(base - 6 - ph - fh * 0.4), 3, fh);
  }
}
function drawLolloDuck(x,y,sc) {
  ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);ctx.lineJoin='round';ctx.lineWidth=1.65;
  ctx.strokeStyle='#71411b';ctx.fillStyle='#ffdb44';
  ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(-10,-3);ctx.quadraticCurveTo(-9,6,-2,6);
  ctx.quadraticCurveTo(6,6,6,0);ctx.bezierCurveTo(10,-8,0,-10,0,-2);
  ctx.quadraticCurveTo(-5,-3,-7,0);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ff8b36';ctx.beginPath();ctx.moveTo(6,-5);ctx.lineTo(11,-3);ctx.lineTo(6,-2);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#392713';ctx.fillRect(4,-6,1.6,1.6);
  ctx.strokeStyle='#edac30';ctx.beginPath();ctx.arc(-2,0,3,.3,2.6);ctx.stroke();ctx.restore();
}
function drawLolloDucks(x,y,left) {
  var age=83-left;ctx.save();ctx.globalAlpha=Math.min(1,left/11);
  ctx.strokeStyle='rgba(68,41,55,.88)';ctx.lineWidth=4;
  ctx.beginPath();ctx.ellipse(x,y+4,31,6,0,0,6.28);ctx.stroke();
  ctx.strokeStyle='#fff1a9';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.ellipse(x,y+4,31,6,0,0,6.28);ctx.stroke();
  for(var j=0;j<3;j++){
    var a=age*.16+j*2.0944;
    drawLolloDuck(x+30*Math.cos(a),y+8*Math.sin(a),.9+.2*(1+Math.sin(a)));
  }
  txt('CONFUSO!',x,y-16,8,'#ffec83');ctx.restore();
}
function drawHeart(x, y, w, alpha) {
  var sp = SPR.sponchia, hf = sp && !sp.placeholder && sp.frames.heart;
  ctx.globalAlpha = alpha == null ? 1 : alpha;
  if (hf) { var h = w * hf.h / hf.w; ctx.drawImage(sp.img, hf.x, hf.y, hf.w, hf.h, x - w / 2, y - h / 2, w, h); }
  else { ctx.fillStyle = '#e8203a'; ctx.fillRect(x - w / 2, y - w / 3, w, w * 0.6); }
  ctx.globalAlpha = 1;
}
function drawHearts(x, y, t) {                       // cuoricini che girano sopra la testa (stordimento)
  for (var i = 0; i < 3; i++) { var a = t / 7 + i * 2.094; drawHeart(x + Math.cos(a) * 13, y + Math.sin(a) * 3.5, 8); }
}
// v0.4: pallone da basket grande in pixel art (arancione, linee nere, contorno scuro). flash = lampo bianco all'impatto
function drawBigBall(x, y, r, flash, energy) {
  r = r || BIG_R; x = Math.round(x); y = Math.round(y);
  var t = game.tick;
  ctx.save();
  if (energy) {                                   // aura rossa
    var g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 2.6);
    g.addColorStop(0, 'rgba(255,60,20,0.95)'); g.addColorStop(0.55, 'rgba(230,10,0,0.7)'); g.addColorStop(1, 'rgba(200,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r * 2.7, y - r * 2.7, r * 5.4, r * 5.4);
    for (var i = 0; i < 6; i++) { var a = t / 4 + i * 1.047; ctx.fillStyle = i % 2 ? '#ffd040' : '#ff5a1a';
      ctx.fillRect(Math.round(x + Math.cos(a) * r * 1.7) - 1, Math.round(y + Math.sin(a) * r * 1.7) - 1, 2, 2); }
  }
  ctx.fillStyle = '#1c0b04'; ctx.beginPath(); ctx.arc(x, y, r + 1.2, 0, 6.28); ctx.fill();          // contorno scuro
  ctx.fillStyle = flash ? '#fff4d0' : '#f07a1e'; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); ctx.fill();
  if (!flash) { ctx.fillStyle = '#ffb257'; ctx.beginPath(); ctx.arc(x - r * 0.32, y - r * 0.34, r * 0.34, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#d85e10'; ctx.beginPath(); ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.62, 0.2, 1.9); ctx.fill(); }
  ctx.strokeStyle = '#1c0b04'; ctx.lineWidth = 1.2;                                               // linee nere
  ctx.beginPath(); ctx.moveTo(x - r + 0.5, y); ctx.lineTo(x + r - 0.5, y); ctx.moveTo(x, y - r + 0.5); ctx.lineTo(x, y + r - 0.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(x - r * 1.25, y, r * 0.95, -1.0, 1.0); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + r * 1.25, y, r * 0.95, Math.PI - 1.0, Math.PI + 1.0); ctx.stroke();
  if (energy) { ctx.strokeStyle = 'rgba(255,60,20,' + (0.6 + 0.3 * Math.sin(t / 2)) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 2.5, 0, 6.28); ctx.stroke(); }
  ctx.restore();
}
function viceCrutchAngle(t) {
  var key = [[2,1.3],[4,-0.85],[7,0.04],[10,0.95],[13,1.17],[17,-0.36],[21,-1.03],[27,1.34]];
  for (var i = 1; i < key.length; i++) if (t <= key[i][0]) {
    var a = key[i - 1], b = key[i], p = clampN((t - a[0]) / (b[0] - a[0]), 0, 1);
    return a[1] + (b[1] - a[1]) * p;
  }
  return key[key.length - 1][1];
}
function drawCowHat(x,y,d){
  ctx.save();ctx.translate(x,y);ctx.scale(d,1);ctx.lineWidth=1.65;ctx.lineJoin='round';
  ctx.strokeStyle='#4f2c25';ctx.fillStyle='#b87944';
  ctx.beginPath();ctx.moveTo(-12,1);ctx.quadraticCurveTo(-12,-12,-7,-14);ctx.quadraticCurveTo(-2,-15,1,-11);
  ctx.quadraticCurveTo(5,-15,10,-12);ctx.lineTo(13,1);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#683d32';ctx.fillRect(-11,-4,23,3.7);
  ctx.fillStyle='#d89a56';ctx.beginPath();ctx.moveTo(-23,-4);ctx.quadraticCurveTo(-28,4,-13,6);ctx.quadraticCurveTo(5,7,21,4);
  ctx.quadraticCurveTo(28,1,23,-4);ctx.quadraticCurveTo(13,2,-13,1);ctx.quadraticCurveTo(-20,0,-23,-4);ctx.fill();ctx.stroke();
  ctx.strokeStyle='#f5c281';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-8,-11);ctx.quadraticCurveTo(-6,-13,-1,-11);ctx.stroke();
  ctx.restore();
}
function drawMarcyCowhand(x,y,d,m,cam){
  var head=m.pose==='attack'?[11,80]:m.pose==='viceDraw'?[6,76]:[3,82];
  ctx.save();ctx.translate(x+d*head[0],y-head[1]+.9);ctx.scale(.70,.68);drawCowHat(0,0,d);ctx.restore();
  var fx=x+d*(m.roosterWhip?36:19),fy=y-(m.roosterWhip?59:46);
  ctx.save();ctx.strokeStyle='#512e2b';ctx.lineWidth=3;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(fx-d*3,fy+4);ctx.lineTo(fx+d*5,fy-2);ctx.stroke();
  ctx.strokeStyle='#d29b61';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(fx,fy+2);ctx.lineTo(fx+d*5,fy-2);ctx.stroke();
  if(m.roosterWhip){
    var s=m.roosterWhip,c=m.roosterPen.cages[s.i],gx=c.x-cam+12,gy=GROUND-c.y-17;
    var t=(s.t+3)/6;
    ctx.lineWidth=2;ctx.strokeStyle='#703f2c';ctx.beginPath();ctx.moveTo(fx+d*4,fy);
    ctx.bezierCurveTo(fx+d*29,fy-49*(1-t),gx+d*18,gy-32*Math.sin(t*Math.PI),gx,gy);ctx.stroke();
    if(s.t===0){
      ctx.strokeStyle='#fff4b2';ctx.lineWidth=2;
      for(var j=0;j<4;j++){var a=j*Math.PI/2+.4;ctx.beginPath();ctx.moveTo(gx+3*Math.cos(a),gy+3*Math.sin(a));ctx.lineTo(gx+12*Math.cos(a),gy+12*Math.sin(a));ctx.stroke();}
    }
  }else{
    ctx.strokeStyle='#734730';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(fx+d*4,fy);
    ctx.bezierCurveTo(fx+d*17,fy+1,fx+d*13,fy+28,fx+d*5,fy+21);ctx.stroke();
  }
  ctx.restore();
}
var ROOSTER_ART=new Image();ROOSTER_ART.src='assets/roosters.png';
function drawRooster(x,y,d,t,tint,scale){
  ctx.save();ctx.translate(x,y);ctx.scale(d*scale,scale);
  if(ROOSTER_ART.complete&&ROOSTER_ART.naturalWidth){
    var fr=Math.floor(t/3)%4;ctx.drawImage(ROOSTER_ART,fr*58,(tint%3)*48,58,48,-16,-28,32,28);ctx.restore();return;
  }
  ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#57352e';ctx.lineWidth=1.1;
  ctx.fillStyle=['#f7cf92','#f7f0d7','#e99d5e'][tint%3];
  ctx.beginPath();ctx.moveTo(-5,-8);ctx.quadraticCurveTo(-11,-9,-14,-18);ctx.quadraticCurveTo(-7,-17,-3,-13);
  ctx.quadraticCurveTo(4,-14,7,-9);ctx.quadraticCurveTo(8,-3,2,-3);
  ctx.quadraticCurveTo(-6,-3,-8,-7);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.ellipse(6,-14,4.7,5.8,.19,0,6.28);ctx.fill();ctx.stroke();
  ctx.fillStyle='#d34a4a';ctx.beginPath();ctx.moveTo(2,-18);ctx.lineTo(2,-22);ctx.lineTo(5,-20);
  ctx.lineTo(7,-23);ctx.lineTo(9,-19);ctx.lineTo(10,-18);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffb64c';ctx.beginPath();ctx.moveTo(10,-15);ctx.lineTo(15,-13);ctx.lineTo(10,-12);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#3c2525';ctx.fillRect(7,-16,1.4,1.4);
  var q=Math.sin(t*.7)*3;
  ctx.strokeStyle='#a45c32';ctx.beginPath();ctx.moveTo(-2,-3);ctx.lineTo(-2-q,0);ctx.lineTo(2-q,0);
  ctx.moveTo(3,-3);ctx.lineTo(3+q,0);ctx.lineTo(7+q,0);ctx.stroke();
  ctx.restore();
}
function drawRoosterPen(e,cam,front){
  if(front){
    e.birds.forEach(function(b){
      if(b.age>0&&b.age<74){
        ctx.save();ctx.globalAlpha=Math.min(1,(74-b.age)/10,(e.life-e.t)/9);
        drawRooster(b.x-cam,GROUND-b.y,b.dir,b.age,b.tint,1);ctx.restore();
      }
    });return;
  }
  e.cages.forEach(function(c,j){
    var x=c.x-cam,y=GROUND-c.y,w=28,h=26,op=c.opened==null?0:clampN((e.t-c.opened)/5,0,1);
    ctx.save();ctx.globalAlpha=Math.min(1,(e.life-e.t)/13);ctx.lineJoin='round';
    ctx.fillStyle='rgba(85,52,35,.63)';ctx.strokeStyle='#472d26';ctx.lineWidth=2;
    roundRect(x-w/2,y-h,w,h,3);ctx.fill();ctx.stroke();
    if(op<.7)drawRooster(x,y-1,e.dir,e.t*.22,j,.64);
    ctx.fillStyle='#9b683e';ctx.strokeStyle='#542e25';
    var gx=x-e.dir*w/2,gdx=e.dir*w*Math.cos(op*1.4);
    ctx.save();ctx.translate(gx,y-h);ctx.transform(gdx/w,0,.18*op,1,0,0);
    ctx.strokeRect(0,1,w,h-2);ctx.strokeStyle='#dbad74';ctx.lineWidth=1.5;
    for(var i=4;i<w;i+=5){ctx.beginPath();ctx.moveTo(i,3);ctx.lineTo(i,h-3);ctx.stroke();}
    if(op===0){ctx.fillStyle='#ffe4a3';ctx.fillRect(w-6,h/2-2,4,4);}
    ctx.restore();
    ctx.strokeStyle='#c99557';ctx.lineWidth=1.3;ctx.strokeRect(x-w/2+1,y-h+1,w-2,h-2);
    ctx.restore();
  });
}
function drawViceCrutch(x, base, dir, t) {
  var alpha = Math.min(clampN((t - 1) / 4, 0, 1), clampN((28 - t) / 4, 0, 1));
  // Un solo oggetto, ancorato al centro della stessa mano durante entrambi i colpi.
  ctx.save(); ctx.translate(x + dir * 27.5, base - 34); ctx.scale(dir, 1); ctx.globalAlpha *= alpha;
  var angle = viceCrutchAngle(t);
  if ((t >= 6 && t <= 9) || (t >= 16 && t <= 19)) {
    ctx.strokeStyle = 'rgba(162,232,255,.62)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 29, t < 12 ? angle - 0.76 : angle + 0.15, t < 12 ? angle - 0.15 : angle + 0.76); ctx.stroke();
  }
  ctx.rotate(angle);
  ctx.fillStyle = '#182739'; ctx.fillRect(-15, -4, 46, 7);
  ctx.fillStyle = '#c1d4e4'; ctx.fillRect(-14, -3, 43, 4);
  ctx.fillStyle = '#fcfcff'; ctx.fillRect(-13, -3, 40, 1);
  ctx.fillStyle = '#243647'; ctx.fillRect(28, -5, 5, 9);
  ctx.fillRect(-16, -9, 5, 14); ctx.fillRect(-15, -9, 9, 3);
  ctx.fillRect(-3, -7, 6, 12); ctx.fillStyle = '#53758c'; ctx.fillRect(-2, -6, 4, 8);
  if (t < 6) { ctx.fillStyle = '#a8efff'; ctx.fillRect(-16, -12, 5, 2); ctx.fillRect(18, -7, 5, 2); }
  ctx.restore();
}
function drawViceBoard(x, y, angle, scale, ink) {
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(angle); ctx.scale(scale, scale);
  ctx.fillStyle = '#182137'; ctx.fillRect(-19, -13, 38, 27);
  ctx.fillStyle = '#b77d49'; ctx.fillRect(-18, -12, 36, 24);
  ctx.fillStyle = '#fcf0cf'; ctx.fillRect(-16, -10, 32, 20);
  ctx.strokeStyle = '#a78f67'; ctx.lineWidth = 0.7; ctx.strokeRect(-14, -8, 28, 16);
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#175278'; ctx.lineWidth = 1.5;
  if (ink > 0.08) { ctx.beginPath(); ctx.arc(-9, 3, 2.1, 0, Math.PI * 2); ctx.stroke(); }
  if (ink > 0.28) { ctx.beginPath(); ctx.arc(-7, -4, 2.0, 0, Math.PI * 2); ctx.stroke(); }
  if (ink > 0.45) { ctx.strokeStyle = '#ba392e'; ctx.beginPath(); ctx.moveTo(5, -4); ctx.lineTo(9, 0); ctx.moveTo(9, -4); ctx.lineTo(5, 0); ctx.stroke(); }
  if (ink > 0.56) {
    ctx.strokeStyle = '#175278'; ctx.beginPath(); ctx.moveTo(-7, 3); var n = clampN((ink - 0.56) / 0.35, 0, 1);
    ctx.lineTo(-7 + 19 * n, 3 - n * 3); ctx.stroke();
    if (n > 0.93) { ctx.beginPath(); ctx.moveTo(9, -2); ctx.lineTo(12, 0); ctx.lineTo(9, 2); ctx.stroke(); }
  }
  ctx.restore();
}
function drawViceWarning(e, cam) {
  if (e.struck || e.t >= VICE_FLIGHT) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,222,114,' + (0.6 + 0.25 * Math.sin(e.t / 3)) + ')'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(e.x - cam, GROUND - 2, 24, 5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
function drawViceFlight(e, cam) {
  if (e.struck) {
    var t = e.t - e.hitT;
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - t / 10);
    drawViceBoard(e.hitX - cam + t * 1.7 * e.dir, GROUND - e.hitY + 0.40 * t * t - 2 * t, e.dir * (1.1 + 0.25 * t), 0.9, 1);
    ctx.restore(); return;
  }
  var p = viceBoardPos(e);
  drawViceBoard(p.x - cam, GROUND - p.y, e.dir * e.t * 0.17, 0.94, 1);
}
// v0.17: omaggio grafico alle vedette GdF, con Gian al timone.
function drawGdfBoat(e, cam) {
  var x = Math.round(e.x - cam), y = GROUND, d = e.dir, t = e.t;
  var bob = Math.sin(t * 0.30) * 4 + Math.sin(t * 0.58) * 1.5;
  function poly(col, coords) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(coords[0], coords[1]);
    for (var i = 2; i < coords.length; i += 2) ctx.lineTo(coords[i], coords[i + 1]);
    ctx.closePath(); ctx.fill();
  }
  function wave(z, base, width, height, pale, dark) {
    poly(dark, [z-width,base,z-width*.65,base-2,z-width*.34,base-height*.55,z,base-height,
      z+width*.22,base-height*.78,z+width*.47,base-3,z+width,base,z+width*.78,base+4,z-width*.63,base+3]);
    poly(pale, [z-width*.66,base-1,z-width*.31,base-height*.58,z,base-height,z+width*.22,base-height*.78,
      z+width*.43,base-3,z+width*.04,base-height*.62,z-width*.26,base-height*.35]);
  }
  ctx.save(); ctx.translate(x,y); ctx.scale(d,1);
  // Onde posteriori e lunga scia di poppa in tre strati.
  wave(-52,2,74,7+2*Math.sin(t*.4),'#93dcff','rgba(47,118,199,.73)');
  wave(-13,5,78,10+2*Math.sin((t+6)*.36),'#b2e9ff','rgba(40,126,210,.86)');
  wave(43,3,36,13+3*Math.sin((t+9)*.38),'#bceeff','#3285d0');
  ctx.save(); ctx.translate(0,-4+bob); ctx.rotate(Math.sin(t*.30+.9)*.064);
  poly('#142837',[-66,-23,-55,-29,-20,-30,51,-31,69,-41,66,-28,46,0,-54,0,-64,-7]);
  poly('#8798a3',[-63,-22,-54,-26,50,-28,66,-38,62,-27,43,-5,-53,-5,-60,-10]);
  poly('#cad3da',[-62,-21,-54,-26,50,-28,66,-38,61,-28,43,-19,-58,-16]);
  poly('#526776',[-58,-12,51,-16,43,-5,-53,-5]);
  // Fasce diagonali verde e gialla di prua.
  poly('#11673d',[38,-29,45,-29,34,-7,27,-7]);
  poly('#f1c844',[46,-29,50,-30,40,-7,35,-7]);
  poly('#233845',[-40,-28,-37,-46,-25,-49,11,-49,26,-42,31,-29]);
  poly('#c2cdd4',[-37,-29,-34,-44,-23,-47,9,-47,23,-41,27,-29]);
  poly('#3b5668',[-31,-41,-20,-43,-14,-43,-15,-33,-32,-33]);
  poly('#3b5668',[5,-43,13,-42,22,-38,25,-33,5,-33]);
  poly('#91c7e4',[8,-42,13,-41,21,-37,21,-35,8,-37]);
  ctx.fillStyle='#314958'; ctx.fillRect(-25,-58,2,10); ctx.fillRect(-31,-56,14,2); ctx.fillRect(-40,-64,1,19);
  ctx.fillStyle=(t>>2)%2?'#73c7ff':'#2766a8'; ctx.fillRect(-22,-55,6,4);
  ctx.fillStyle='#0d553a'; ctx.fillRect(-59,-35,3,4); ctx.fillStyle='#fff'; ctx.fillRect(-56,-35,3,4);
  ctx.fillStyle='#ce4546'; ctx.fillRect(-53,-35,3,4);
  var rider = boatRider(e);
  if (rider) {
    // Il vero sprite di Gian indica il rivale: la console nasconde le gambe e la mano bassa impugna il timone.
    ctx.save(); ctx.beginPath(); ctx.rect(-37,-105,88,72); ctx.clip();
    drawSprite('gian','gianPoint',-9,-18, rider.dir*d,{sc:.79}); ctx.restore();
    ctx.strokeStyle='#172b39'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(-7,-47,4,0,Math.PI*2); ctx.stroke();
    ctx.fillStyle='#354f60'; ctx.fillRect(-12,-43,11,8); ctx.fillStyle='#7393a3'; ctx.fillRect(-12,-43,11,2);
  }
  ctx.save(); ctx.translate(-9,-17); ctx.scale(d,1);
  txt('GUARDIA DI FINANZA',0,0,5.6,'#f5fbff','center','#273e4a'); ctx.restore();
  ctx.restore();
  // Schiuma in primo piano e creste che si inseguono.
  for (var i=0;i<3;i++) wave(48 - ((t*2+i*28)%86), 8+i*2, 21-i*3,
    5+3*Math.sin(t*.32+i*1.3), '#d7f5ff', 'rgba(53,154,224,.9)');
  for (i=0;i<14;i++) {
    ctx.fillStyle=i%3?'#bceeff':'#ffffff';
    var drift=(t*2+i*11)%36, lift=(i*7+t*2)%16;
    ctx.fillRect(64-drift-(i>5?69:0), -3-lift, i%3?2:3, 2);
  }
  ctx.restore();
}
function drawGuBrick(x, y, w, h, shade) {
  ctx.fillStyle = '#4e2b29'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = ['#b85b42', '#ce7150', '#a84c3b'][shade]; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = '#e29268'; ctx.fillRect(x + 1, y + 1, w - 2, 1);
}
function drawGuWall(e, cam) {
  var fall = e.t - GU_FLIGHT;
  if (e.t < 14 || fall >= 14) return;
  var height = fall < 0 ? GU_BREAK_Y : Math.max(0, 83 - fall * 6);
  if (!height) return;
  var left = Math.round(e.x - cam - GU_WIDTH / 2), top = Math.round(GROUND - height);
  ctx.save(); ctx.globalAlpha = fall < 0 ? Math.min(0.96, (e.t - 13) / 8) : Math.max(0, 0.75 - fall * 0.04);
  ctx.beginPath(); ctx.rect(left, top, GU_WIDTH, height); ctx.clip();
  ctx.fillStyle = '#c49b80'; ctx.fillRect(left, top, GU_WIDTH, height);
  for (var r = 0; r < Math.ceil(height / 8); r++) {
    for (var c = -1; c < 5; c++) drawGuBrick(left + c * 12 + (r % 2) * 6, top + r * 8, 12, 8, (r + c + 4) % 3);
  }
  if (fall < 0 && e.t > GU_FLIGHT - 9) {
    ctx.strokeStyle = '#4a2627'; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(left + 22, top); ctx.lineTo(left + 17, top + 13); ctx.lineTo(left + 27, top + 22);
    ctx.lineTo(left + 19, top + 35); ctx.lineTo(left + 25, top + 44); ctx.stroke();
  }
  ctx.restore();
}
function drawGuCatapult(e, cam) {
  if (e.t < GU_FLIGHT) {
    for (var i = 7; i >= 0; i--) {
      var p = guArc(e, e.t - i * 1.8); var q = i / 8;
      if (i && e.t > i * 1.8) { ctx.fillStyle = 'rgba(255,213,100,' + (0.5 - q * 0.45) + ')'; ctx.beginPath();
        ctx.arc(p.x - cam, GROUND - p.y, 6 - q * 4, 0, Math.PI * 2); ctx.fill(); }
      if (i === 0) drawBigBall(p.x - cam, GROUND - p.y, 7.2, true, false);
    }
  } else {
    var dt = e.t - GU_FLIGHT;
    for (var i = 0; i < e.debris.length; i++) {
      var b = e.debris[i];
      ctx.save(); ctx.globalAlpha = Math.min(1, (e.life - e.t) / 12);
      ctx.translate(Math.round(b.x - cam), Math.round(GROUND - b.y)); ctx.rotate(b.spin * Math.min(dt, 40));
      drawGuBrick(-5, -3, 10, 6, b.shade); ctx.restore();
    }
  }
}
function drawProjTrail(p, cam) {
  if (!p.trail) return;
  for (var i = 0; i < p.trail.length; i++) {
    var q = p.trail[i], a = (i + 1) / p.trail.length, rr = (p.radiusVisual || BIG_R) * (0.3 + 0.6 * a);
    if (p.kind === 'wave') { ctx.fillStyle = 'rgba(255,' + (30 + 60 * a) + ',10,' + (0.3 + 0.55 * a) + ')'; }
    else { ctx.fillStyle = 'rgba(255,190,90,' + (0.12 + 0.3 * a) + ')'; }
    ctx.beginPath(); ctx.arc(q[0] - cam, GROUND - q[1], rr, 0, 6.28); ctx.fill();
  }
}
function drawBall(x, y, r, kind) {
  if (kind === 'kiss') { drawHeart(x, y, r * 2.6 * (1 + 0.12 * Math.sin(game.tick / 2.5)), 1); return; }
  drawBigBall(x, y, BIG_R, false);                  // v0.5: stesso pallone proporzionato per ogni mossa con palla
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
    if (f.mflash) {            // v0.6: la speciale consuma (rosso) o genera (giallo) barra: lampo sulla barra + numero accanto
      var mf = f.mflash, ma = Math.max(0, 1 - mf.t / 30), neg = mf.v < 0;
      ctx.globalAlpha = ma * (mf.t % 6 < 4 ? 1 : 0.5); ctx.fillStyle = neg ? '#ff2a2a' : '#ffe14a'; ctx.fillRect(sx - 2, sy - 2, sw + 4, 8); ctx.globalAlpha = 1;
      ctx.globalAlpha = Math.min(1, ma * 2); txt((mf.real > 0 ? '+' : mf.real < 0 ? '' : (neg ? '-' : '+')) + mf.real + '%', i === 0 ? sx + sw + 20 : sx - 20, sy + 2, 8, neg ? '#ff5a4a' : '#ffe14a'); ctx.globalAlpha = 1;
    }
  }
  txt(String(game.timer), VW / 2, top + 6, 16, '#fff');
}
function drawArcadeJoystick(p){
  var x=p.x,y=p.y,r=p.r;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='rgba(10,17,43,.67)';ctx.strokeStyle='rgba(227,239,255,.8)';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(0,0,r,0,6.283);ctx.fill();ctx.stroke();
  ctx.strokeStyle='rgba(148,189,243,.63)';ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(0,0,r-6,0,6.283);ctx.stroke();
  if(p.sector>=0){
    var a=p.sector*Math.PI/4;ctx.beginPath();ctx.arc(0,0,r-3,a-.31,a+.31);
    ctx.strokeStyle='#ffd54d';ctx.lineWidth=3;ctx.stroke();
  }
  for(var j=0;j<8;j++){
    var b=j*Math.PI/4,n=j%2?4:7,c=Math.cos(b),d=Math.sin(b);
    ctx.strokeStyle=j===p.sector?'#ffe07e':'rgba(230,241,255,.59)';
    ctx.lineWidth=j===p.sector?2.8:1.5;
    ctx.beginPath();ctx.moveTo(c*(r-10),d*(r-10));ctx.lineTo(c*(r-10-n),d*(r-10-n));ctx.stroke();
  }
  ctx.fillStyle='#0c1325';ctx.strokeStyle='#96add1';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.arc(0,0,r*.27,0,6.283);ctx.fill();ctx.stroke();
  ctx.lineCap='round';ctx.strokeStyle='#142239';ctx.lineWidth=11;
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(p.kx,p.ky);ctx.stroke();
  ctx.strokeStyle='#bdcbe1';ctx.lineWidth=5.5;
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(p.kx,p.ky);ctx.stroke();
  var kx=p.kx,ky=p.ky,k=r*.30;
  var g=ctx.createRadialGradient(kx-k*.32,ky-k*.42,1,kx,ky,k);
  g.addColorStop(0,'#fff0bd');g.addColorStop(.24,'#ff8674');g.addColorStop(.56,'#ef333b');g.addColorStop(1,'#7f132a');
  ctx.fillStyle=g;ctx.strokeStyle='#40152d';ctx.lineWidth=1.8;
  ctx.beginPath();ctx.arc(kx,ky,k,0,6.283);ctx.fill();ctx.stroke();
  ctx.restore();
}
function drawTouchControls() {
  if (!isTouch || game.screen !== 'fight') return;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  var p=CTRL.pad,inp=touchIn;
  drawArcadeJoystick(p);
  var f = game.fighters[0];
  CTRL.btn.forEach(function (b) {
    var on = inp[b.id], ready = b.id !== 'sup' || (f && f.meter >= 100);
    var pulse = b.id === 'sup' && ready ? 0.25 + 0.2 * Math.sin(game.tick / 5) : 0;
    ctx.globalAlpha = ready ? 1 : 0.35;
    ctx.fillStyle = hexA(b.col, on ? 0.75 : 0.35 + pulse);
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.28); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    var cd = b.id === 'spc' && f ? specialCooldown(f) : 0;
    if (cd) {   // v0.7: SPECIALE in ricarica: pulsante oscurato, riempimento circolare che avanza e secondi rimanenti
      var prog = 1 - cd / (f.c.id === 'phil' ? PHIL_CD : f.c.id === 'gu' ? GU_CD : f.c.id === 'dscover' ? DS_CD : f.c.id === 'paolo' ? PAO_CD : f.c.id === 'nosky' ? NOS_CD : f.c.id === 'carbonari' ? CAR_CD : BD_CD);
      ctx.globalAlpha = 0.55; ctx.fillStyle = 'rgba(10,12,24,0.75)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r - 1, 0, 6.28); ctx.fill();
      ctx.globalAlpha = 0.85; ctx.fillStyle = hexA(b.col, 0.55); ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.arc(b.x, b.y, b.r - 2, -Math.PI / 2, -Math.PI / 2 + prog * 6.2832); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1; ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(b.x, b.y, b.r - 1, -Math.PI / 2, -Math.PI / 2 + prog * 6.2832); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText((cd / 60).toFixed(1), b.x, b.y + 1); ctx.fillText((cd / 60).toFixed(1), b.x, b.y + 1);
    } else {
    ctx.fillStyle = '#fff'; ctx.font = 'bold ' + (b.label.length === 1 ? 28 : b.label.length > 6 ? 11 : 12) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x, b.y); }
    ctx.globalAlpha = 1;
  });
}
function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function hexA(h, a) { var n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }

function button(label, x, y, w, h, fn, hot) {
  BTN.push({ x: x, y: y, w: w, h: h, fn: fn, label:label });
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


// pulsanti audio: musica (note) e muto (altoparlante). In scontro stanno sotto il timer, nei menu in alto a destra.
var ABTN = [];
function audioLayout() {
  var sz = 15, g = 4, top = 8 + safe.t * DPR / S, x, y;
  if (game.screen === 'fight') { x = VW / 2 - sz - g / 2; y = top + 18; }
  else { x = VW - 2 * sz - g - 6 - safe.r * DPR / S; y = 5 + safe.t * DPR / S; }
  ABTN = [{ id: 'music', x: x, y: y, w: sz, h: sz }, { id: 'mute', x: x + sz + g, y: y, w: sz, h: sz }];
}
function audioTap(lx, ly) {
  audioLayout();
  for (var i = 0; i < ABTN.length; i++) { var b = ABTN[i], pad = 5;
    if (lx >= b.x - pad && lx <= b.x + b.w + pad && ly >= b.y - pad && ly <= b.y + b.h + pad) {
      auUnlock(); if (b.id === 'music') toggleMusic(); else toggleMute(); sfx('click'); return true; } }
  return false;
}
function drawAudioButtons() {
  audioLayout();
  ABTN.forEach(function (b) {
    var on = b.id === 'music' ? AU.music && !AU.muted : !AU.muted;
    ctx.fillStyle = 'rgba(10,14,40,0.7)'; ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = on ? '#ffd23f' : '#777'; ctx.lineWidth = 1; ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
    ctx.fillStyle = on ? '#fff' : '#888'; ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.2;
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    if (b.id === 'music') {   // nota musicale
      ctx.beginPath(); ctx.ellipse(cx - 1.5, cy + 3, 2.6, 2, -0.3, 0, 6.28); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + 0.9, cy + 2.5); ctx.lineTo(cx + 0.9, cy - 5); ctx.lineTo(cx + 4, cy - 3); ctx.stroke();
    } else {                  // altoparlante
      ctx.beginPath(); ctx.moveTo(cx - 5, cy - 2); ctx.lineTo(cx - 2.5, cy - 2); ctx.lineTo(cx + 0.5, cy - 4.5); ctx.lineTo(cx + 0.5, cy + 4.5); ctx.lineTo(cx - 2.5, cy + 2); ctx.lineTo(cx - 5, cy + 2); ctx.closePath(); ctx.fill();
      if (!AU.muted) { ctx.beginPath(); ctx.arc(cx + 0.5, cy, 3, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + 0.5, cy, 5.2, -0.9, 0.9); ctx.stroke(); }
    }
    if (!on) { ctx.strokeStyle = '#ff5a3a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(b.x + 2, b.y + b.h - 2); ctx.lineTo(b.x + b.w - 2, b.y + 2); ctx.stroke(); }
  });
}

function drawTitle() {
  drawBG((ARENA_W - VW) / 2, true);
  ctx.fillStyle = 'rgba(8,10,30,0.55)'; ctx.fillRect(0, 0, VW, VH);
  var y = VH * 0.24; logo(y, 30);
  txt('PALESTRA PACINOTTI MESTRE', VW / 2, y + 52, 8, '#9fd8ff');
  txt(VERSION, VW / 2 + 70, y + 31, 11, '#ffd23f', 'left', '#7a1010');
  var t = game.t;
  // Due ali dimensionate dal roster; il centro resta libero per i pulsanti.
  var leftCount = Math.ceil(CHARS.length / 2), rightCount = CHARS.length - leftCount;
  var titleOuter = Math.min(220,(VW-24)/2), titleInner = Math.min(87,titleOuter);
  for (var i = 0; i < CHARS.length; i++) {
    var isLeft = i < leftCount, j = isLeft ? leftCount-1-i : i-leftCount;
    var lane = titleInner + (titleOuter-titleInner)*j/Math.max(1,(isLeft?leftCount:rightCount)-1);
    drawSprite(CHARS[i].id,'idle',VW/2+(isLeft?-lane:lane),VH-6+Math.sin(t/12+i)*.6,isLeft?1:-1,{sc:.58,alpha:.95});
  }
  BTN = [];
  var bw = 120, bx = VW / 2 - bw / 2, by = y + 66;
  button('SFIDA LIBERA',bx,by,bw,20,goSelect,game.titleMode===0);
  button('ARCADE',bx,by+23,bw,19,startArcadeSelect,game.titleMode===1);
  button('CPU: '+LEVELS[game.level].name,bx,by+45,bw,15,function(){game.level=(game.level+1)%3;});
  if(document.documentElement.requestFullscreen)button(document.fullscreenElement?'ESCI SCHERMO INTERO':'SCHERMO INTERO',bx,by+63,bw,15,toggleFull);
  if (!isTouch) txt('Frecce muovi (indietro = guardia, giù = abbassati) · A = A · S = B · D speciale · F super · M musica · N muto', VW / 2, VH - 8, 6, '#ccc');
}
function drawSelect() {
  drawBG((ARENA_W - VW) / 2, true);
  ctx.fillStyle = 'rgba(8,10,30,0.75)'; ctx.fillRect(0, 0, VW, VH);
  BTN = [];
  txt(game.screen==='opponent'?'SCEGLI L’AVVERSARIO':game.mode==='arcade'?'ARCADE · SCEGLI IL TUO GIOCATORE':'SCEGLI IL TUO GIOCATORE',VW/2,13,11,'#ffd23f');
  var n = CHARS.length, gap = 5, cw = Math.min(88, (VW - 16 - gap * (n - 1)) / n), chh = Math.min(132, VH - 86), x0 = VW / 2 - (cw * n + gap * (n - 1)) / 2, y0 = 28;
  if (n > 9) return drawSelect2(n);
  for (var i = 0; i < n; i++) (function (i) {
    var c = CHARS[i], x = x0 + i * (cw + gap), on = game.sel === i;
    BTN.push({ x: x, y: y0, w: cw, h: chh, fn: function () {selectTile(i);} });
    ctx.fillStyle = on ? '#2a3f9a' : '#161d44'; ctx.fillRect(x, y0, cw, chh);
    ctx.strokeStyle = on ? (game.t % 20 < 12 ? '#ffd23f' : '#fff') : '#3a4580'; ctx.lineWidth = on ? 2 : 1; ctx.strokeRect(x + 0.5, y0 + 0.5, cw - 1, chh - 1);
    var ph = chh * 0.42; ctx.fillStyle = '#0c1130'; ctx.fillRect(x + 3, y0 + 3, cw - 6, ph);
    drawPortrait(c.id, x + 3, y0 + 3, cw - 6, ph);
    var ty = y0 + ph + 11;
    txt(c.name, x + cw / 2, ty, c.name.length > 6 ? 9 : 11, on ? '#ffd23f' : '#fff');
    txt('#' + c.num + (c.tag === 'CAPITANO' ? ' · C' : c.tag === 'VICE CAPITANO' ? ' · V' : ''), x + cw / 2, ty + 11, 7, '#9fd8ff', 'center', false);
    txt(c.skill, x + cw / 2, ty + 20, Math.min(c.skill.length > 20 ? 5 : 6, (cw - 4) / (c.skill.length * 0.58)), '#ccc', 'center', false);
    var st = [['VEL', c.st.vel], ['POT', c.st.pot], ['POR', c.st.por], ['RES', c.st.res]];
    st.forEach(function (s, j) { var yy = ty + 30 + j * 8;
      if (yy > y0 + chh - 4) return;
      txt(s[0], x + 5, yy, 6, '#aaa', 'left', false);
      for (var q = 0; q < 5; q++) { ctx.fillStyle = q < s[1] ? '#ffd23f' : '#333a60'; ctx.fillRect(x + 22 + q * ((cw - 28) / 5), yy - 2, (cw - 28) / 5 - 1.5, 4); } });
  })(i);
  var c = CHARS[game.sel];
  txt('SPECIALE: ' + c.mv.spc, VW / 2, y0 + chh + 8, 7, '#fff');
  txt('SUPER: ' + c.mv.sup.toUpperCase(), VW / 2, y0 + chh + 17, 7, '#38d0ff');
  txt(c.mv.supD, VW / 2, y0 + chh + 25, 6, '#ccc', 'center', false);
  button('SCEGLI ' + c.name, VW / 2 - 60, VH - 22, 120, 17, chooseCurrent, true);
}
// Due righe bilanciate per conservare tessere grandi anche con tredici fighter.
var SEL_ROW = Math.ceil(CHARS.length / 2);
function drawSelect2(n) {
  var gap = n>20?3.4:5, margin=n>20?14:16, rows = Math.ceil(n / SEL_ROW), y0 = 24, botH = 58;
  var cw = Math.min(84, (VW - margin - gap * (SEL_ROW - 1)) / SEL_ROW), chh = Math.min(96, (VH - y0 - botH - gap * (rows - 1)) / rows);
  for (var i = 0; i < n; i++) (function (i) {
    var row = (i / SEL_ROW) | 0, inRow = Math.min(SEL_ROW, n - row * SEL_ROW), col = i - row * SEL_ROW;
    var x = VW / 2 - (inRow * cw + (inRow - 1) * gap) / 2 + col * (cw + gap), y = y0 + row * (chh + gap), c = CHARS[i], on = game.sel === i;
    BTN.push({ x: x, y: y, w: cw, h: chh, fn: function () {selectTile(i);} });
    ctx.fillStyle = on ? '#2a3f9a' : '#161d44'; ctx.fillRect(x, y, cw, chh);
    ctx.strokeStyle = on ? (game.t % 20 < 12 ? '#ffd23f' : '#fff') : '#3a4580'; ctx.lineWidth = on ? 2 : 1; ctx.strokeRect(x + 0.5, y + 0.5, cw - 1, chh - 1);
    var ph = chh - 23; ctx.fillStyle = '#0c1130'; ctx.fillRect(x + 3, y + 3, cw - 6, ph);
    drawPortrait(c.id, x + 3, y + 3, cw - 6, ph);
    txt(c.name, x + cw / 2, y + ph + 10, Math.min(c.name.length > 6 ? 9 : 10, (cw - 4) / (c.name.length * 0.62)), on ? '#ffd23f' : '#fff');
    txt('#' + c.num + (c.tag === 'CAPITANO' ? ' · C' : c.tag === 'VICE CAPITANO' ? ' · V' : ''), x + cw / 2, y + ph + 18, 6.5, '#9fd8ff', 'center', false);
  })(i);
  var c = CHARS[game.sel], yb = y0 + rows * chh + (rows - 1) * gap + 7;
  var st = [['VEL', c.st.vel], ['POT', c.st.pot], ['POR', c.st.por], ['RES', c.st.res]], sx0 = VW / 2 - 118;
  txt(c.skill, sx0 - 6, yb, 6.5, '#ccc', 'right', false);
  st.forEach(function (s, j) { var xx = sx0 + j * 60; txt(s[0], xx, yb, 6, '#aaa', 'left', false);
    for (var q = 0; q < 5; q++) { ctx.fillStyle = q < s[1] ? '#ffd23f' : '#333a60'; ctx.fillRect(xx + 15 + q * 7, yb - 2, 5.5, 4); } });
  txt('SPECIALE: ' + c.mv.spc + '   ·   SUPER: ' + c.mv.sup.toUpperCase(), VW / 2, yb + 10, 7, '#38d0ff');
  txt(c.mv.supD, VW / 2, yb + 19, 6, '#ccc', 'center', false);
  button('SCEGLI ' + c.name, VW / 2 - 60, VH - 22, 120, 17, chooseCurrent, true);
  button('INDIETRO',6,VH-21,60,15,backFromRoster,false);
}
function drawFieldSelect() {
  drawBG((ARENA_W - VW) / 2, true);
  ctx.fillStyle = 'rgba(8,10,30,0.82)'; ctx.fillRect(0, 0, VW, VH);
  BTN = [];
  txt('SCEGLI IL CAMPO', VW / 2, 14, 12, '#ffd23f');
  var n = FIELDS.length + 1, cols = 4, gap = 6, tw = Math.min(104, (VW - 20 - gap * (cols - 1)) / cols), th = Math.round(tw * 9 / 16);
  var rowH = th + 17, y0 = 26;
  for (var i = 0; i < n; i++) (function (i) {
    var row = (i / cols) | 0, inRow = Math.min(cols, n - row * cols), col = i % cols;
    var x = VW / 2 - (inRow * tw + (inRow - 1) * gap) / 2 + col * (tw + gap), y = y0 + row * rowH, on = game.fieldSel === i;
    BTN.push({ x: x, y: y, w: tw, h: th + 12, fn: function () { if (game.fieldSel === i && isTouch) confirmField(); game.fieldSel = i; } });
    if (i < FIELDS.length) drawFieldThumb(i, x, y, tw, th);
    else {                                                    // CASUALE
      ctx.fillStyle = '#26305a'; ctx.fillRect(x, y, tw, th);
      for (var q = 0; q < 6; q++) { ctx.fillStyle = q % 2 ? '#2a4fbf' : '#8a2fa8'; ctx.fillRect(x + q * tw / 6, y, tw / 6, th); }
      txt('?', x + tw / 2, y + th / 2 + 1, th * 0.8, '#ffd23f');
    }
    ctx.strokeStyle = on ? (game.t % 20 < 12 ? '#ffd23f' : '#fff') : '#3a4580'; ctx.lineWidth = on ? 2.5 : 1; ctx.strokeRect(x + 0.5, y + 0.5, tw - 1, th - 1);
    var nm = i < FIELDS.length ? FIELDS[i].name : 'CASUALE';
    txt(nm,x+tw/2,y+th+8,Math.min(nm.length>12?6.7:7.5,(tw-4)/(nm.length*.61)), on ? '#ffd23f' : '#cfd6ff', 'center', false);
  })(i);
  button(game.fieldSel>=FIELDS.length?'GIOCA (CAMPO A SORTE)':'GIOCA SU '+FIELDS[game.fieldSel].name,VW/2-108,VH-22,216,17,confirmField,true);
  button('INDIETRO',6,VH-21,60,15,function(){game.screen='opponent';game.sel=game.p2;game.t=0;},false);
}
function drawVS() {
  drawBG((ARENA_W - VW) / 2);
  ctx.fillStyle = 'rgba(8,10,30,0.6)'; ctx.fillRect(0, 0, VW, VH); BTN = [];
  var t = Math.min(1, game.vsT / 25), a = CHARS[game.p1], b = CHARS[game.p2];
  drawSprite(a.id, 'idle', VW / 2 - 90 * t - 10, VH - 30, 1, { sc: 1.1 });
  drawSprite(b.id, 'idle', VW / 2 + 90 * t + 10, VH - 30, -1, { sc: 1.1 });
  txt('VS', VW / 2, VH / 2 - 10, 34, '#ff5a3a', 'center', '#fff');
  if(game.mode==='arcade'&&game.arcade)txt('ARCADE · INCONTRO '+(game.arcade.step+1)+' / '+ARCADE_N,VW/2,54,10,'#ffd23f');
  txt(a.name, VW / 2 - 90, 22, 14, '#ffd23f'); txt(b.name, VW / 2 + 90, 22, 14, '#ffd23f');
  txt('CPU ' + LEVELS[game.level].name, VW / 2 + 90, 36, 8, '#9fd8ff');
  txt('CAMPO: ' + FIELDS[game.field].name, VW / 2, VH - 6, 8, '#9fd8ff');
}
function drawChineOrbit(f, cam, front) {
  var orb = f.mv && f.mv.chineOrbit;
  if (!orb) return;
  var x = orb.center, t = orb.t;
  if (!front) {
    ctx.save(); ctx.strokeStyle = 'rgba(74,239,204,0.65)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(x - cam, GROUND + 2, 43, 12, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  for (var j = 0; j < 2; j++) {
    var p = chineOrbitPos(x, t, j);
    if ((p.depth >= 0) !== front) continue;
    for (var k = 4; k > 0; k--) {
      var q = chineOrbitPos(x, t - k * 1.25, j);
      drawSprite('chine', 'crouch', q.x - cam, GROUND + q.depth * 11, q.dir, { sc: 0.83 + q.depth * 0.09, alpha: 0.05 + (5 - k) * 0.037, white: true });
    }
    drawSprite('chine', 'crouch', p.x - cam, GROUND + p.depth * 11, p.dir,
      { sc: 0.91 + p.depth * 0.10, alpha: front ? 1 : 0.78 });
  }
}
function drawPhilHoop(e, cam) {
  var x = e.x - cam, y = GROUND - e.rim, a = Math.min(1, (e.t + 1)/6);
  if (e.state === 'done') a *= Math.max(0, (e.life - e.t)/8);
  ctx.save(); ctx.globalAlpha = a;
  // Tabellone e retina in due piani: palla dietro al bordo frontale quando entra.
  ctx.fillStyle = 'rgba(183,229,255,.78)'; ctx.fillRect(x-18,y-24,36,20);
  ctx.strokeStyle = '#3e3575'; ctx.lineWidth = 2; ctx.strokeRect(x-18,y-24,36,20);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.1; ctx.strokeRect(x-7,y-15,14,10);
  ctx.fillStyle = 'rgba(201,156,255,.25)'; ctx.fillRect(x-22,y-28,44,28);
  var sway = e.state === 'net' ? Math.sin(e.dropT * 1.3) * 2.2 : 0;
  ctx.strokeStyle='#e7ecff';
  ctx.beginPath();
  for(var i=-2;i<=2;i++) { ctx.moveTo(x+i*6,y); ctx.lineTo(x+i*3.3+sway,y+14); }
  ctx.moveTo(x-10,y+5); ctx.lineTo(x+11,y+5); ctx.moveTo(x-8,y+9); ctx.lineTo(x+9,y+9); ctx.stroke();
  if (e.state === 'arc' || e.state === 'net' || e.state === 'drop' || e.state === 'rebound') {
    if (e.state === 'arc') for (i=0;i<e.path.length;i++) {
      ctx.fillStyle='rgba(255,205,107,'+(0.05+i*0.032)+')';
      ctx.beginPath(); ctx.arc(e.path[i][0]-cam,GROUND-e.path[i][1],3.2,0,6.28);ctx.fill();
    }
    if (e.state === 'drop') { ctx.strokeStyle='#ffe188';ctx.lineWidth=2.5;ctx.beginPath();
      ctx.moveTo(e.ballX-cam,GROUND-e.prevY-8);ctx.lineTo(e.ballX-cam,GROUND-e.ballY+3);ctx.stroke(); }
    drawBigBall(e.ballX-cam,GROUND-e.ballY,BIG_R,e.state==='drop',false);
  }
  ctx.strokeStyle='#ff7839'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.ellipse(x,y,13,3,0,0,6.28); ctx.stroke();
  ctx.strokeStyle='#ffc58c'; ctx.lineWidth=.8; ctx.beginPath(); ctx.ellipse(x,y-1,12,2.7,0,0,6.28); ctx.stroke();
  ctx.restore();
}
function drawEdoPair(e,cam){
  var x=e.x-cam, y=GROUND-e.top;
  ctx.save();ctx.globalAlpha=Math.min(1,e.t/4);
  // Due torri identiche da scenografia fantasy: merli, conci di pietra e stendardi del palazzetto.
  function tower(xx){
    ctx.fillStyle='#302645';ctx.fillRect(xx-10,y+4,20,30);
    ctx.fillStyle='#806876';ctx.fillRect(xx-9,y+8,18,25);
    ctx.fillStyle='#c1ad96';ctx.fillRect(xx-8,y+8,15,24);
    ctx.fillStyle='#e7d4b5';ctx.fillRect(xx-10,y+4,20,5);
    for(var n=0;n<3;n++) ctx.fillRect(xx-10+n*8,y,4,5);
    ctx.fillStyle='#6a4b56';
    for(var r=0;r<4;r++){ctx.fillRect(xx-8,y+12+r*5,15,1);ctx.fillRect(xx+(r%2?4:-4),y+12+r*5,1,5);}
    ctx.fillStyle='#b14d54';ctx.fillRect(xx-4,y+13,8,11);
    ctx.fillStyle='#f8cd81';ctx.beginPath();ctx.arc(xx,y+18.8,2.8,0,6.28);ctx.fill();
    ctx.strokeStyle='#684135';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(xx,y+16.5);ctx.lineTo(xx,y+21.1);ctx.stroke();
    ctx.fillStyle='#49334f';ctx.fillRect(xx-3,y+26,6,6);
    ctx.fillStyle='#d2bfab';ctx.fillRect(xx-11,y+32,22,3);
  }
  if(e.state!=='fall'){
    tower(x-14);tower(x+14);
    ctx.fillStyle='#b79a83';ctx.fillRect(x-5,y,10,6);
    ctx.fillStyle='#fbe6c4';ctx.fillRect(x-5,y,10,2);
    if(e.state==='flight'){
      var rx=e.bx-cam,ry=GROUND-e.by,ox=e.startX-cam,oy=GROUND-e.startY;
      ctx.strokeStyle='rgba(255,216,97,.5)';ctx.lineWidth=5.7;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(rx,ry);ctx.stroke();
      ctx.strokeStyle='#fff5bf';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(rx,ry);ctx.stroke();
      drawBigBall(rx,ry,BIG_R,false,false);
    }
  } else {
    ctx.globalAlpha=Math.min(1,(33-e.fall)/10);
    for(var i=0;i<e.debris.length;i++){var b=e.debris[i];ctx.save();ctx.translate(b.x-cam,GROUND-b.y);ctx.rotate(b.ang);
      ctx.fillStyle='#172743';ctx.fillRect(-b.size*.5-1,-b.size*.5-1,b.size+2,b.size+2);
      ctx.fillStyle=b.col;ctx.fillRect(-b.size*.5,-b.size*.5,b.size,b.size);
      ctx.fillStyle='#e6f6ff';ctx.fillRect(-2,-b.size*.5,3,1);ctx.restore();}
    if(e.fall<6){ctx.strokeStyle='#fff0a2';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y+9,7+e.fall*5,0,6.28);ctx.stroke();}
  }
  ctx.restore();
}
function drawPaoTrack(f,cam){
  var m=f.mv,t=f.t;
  ctx.save();ctx.globalAlpha=.61;
  ctx.fillStyle='#ac483b';ctx.fillRect(16-cam,GROUND-13,ARENA_W-32,24);
  ctx.strokeStyle='#fff3d3';ctx.lineWidth=1.4;
  for(var j=-11;j<=11;j+=10){ctx.beginPath();ctx.moveTo(16-cam,GROUND+j);ctx.lineTo(ARENA_W-16-cam,GROUND+j);ctx.stroke();}
  ctx.strokeStyle='#fff3dc';ctx.lineWidth=2;
  if(t<PAO_READY){
    var x=f.x-cam-f.dir*21;
    ctx.fillStyle='#27445a';ctx.fillRect(x-8,GROUND-4,16,7);ctx.strokeRect(x-8,GROUND-4,16,7);
  }
  ctx.restore();
}
function drawPaoPass(f,cam){
  var e=f.mv.paoPass;if(!e)return;
  var phase=e.ball?(e.leg===0?'paoReceive':'paoPass'):'guard';
  drawSprite('paolo',phase,e.clone-cam,GROUND,-e.dir,{alpha:.59});
  ctx.save();ctx.globalAlpha=.45;ctx.strokeStyle='#85edff';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.ellipse(e.clone-cam,GROUND,23,4,0,0,6.28);ctx.stroke();ctx.restore();
}
function drawCarFury(x,y,t){
  ctx.save();ctx.translate(x,y);ctx.lineJoin='round';
  var pulse=(Math.sin(t*.57)+1)*.5;
  ctx.fillStyle='rgba(237,37,38,'+(.18+pulse*.11)+')';ctx.strokeStyle='rgba(255,81,67,'+(.66+pulse*.28)+')';ctx.lineWidth=2.2;
  ctx.beginPath();ctx.moveTo(-31,1);ctx.lineTo(-42,-35);ctx.lineTo(-29,-29);ctx.lineTo(-35,-69);
  ctx.lineTo(-18,-59);ctx.lineTo(-21,-97-pulse*10);ctx.lineTo(-5,-81);ctx.lineTo(5,-108-pulse*7);
  ctx.lineTo(14,-78);ctx.lineTo(25,-94);ctx.lineTo(26,-57);ctx.lineTo(40,-64);ctx.lineTo(32,-25);ctx.lineTo(45,-34);ctx.lineTo(30,1);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle='#ffc077';ctx.lineWidth=1.4;
  for(var j=0;j<4;j++){
    var k=((t+j*7)%26)/26,q=(j<2?-1:1)*(32+6*k);
    ctx.beginPath();ctx.moveTo(q,-18-k*85);ctx.lineTo(q+(j<2?-5:5),-10-k*85);ctx.stroke();
  }
  ctx.restore();
}
function drawCarBoardGlass(x,y,w,h){
  ctx.fillStyle='rgba(160,219,240,.52)';ctx.strokeStyle='#e1f3f1';ctx.lineWidth=2.2;
  roundRect(x-w/2,y-h/2,w,h,2.4);ctx.fill();ctx.stroke();
  ctx.strokeStyle='#5c9ead';ctx.lineWidth=1.25;
  ctx.strokeRect(x-w/2+3.3,y-h/2+3.3,w-6.6,h-6.6);
}
function drawCarBackboard(e,cam){
  ctx.save();
  if(e.phase!=='broken'){
    var x=e.x-cam,y=GROUND-e.y,t=e.t;
    ctx.globalAlpha=e.phase==='fade'?Math.min(1,(e.life-e.t)/9):Math.min(1,t/5);
    drawCarBoardGlass(x,y,64,39);
    ctx.strokeStyle='#f6fcfb';ctx.lineWidth=1.7;ctx.strokeRect(x-12,y-5,24,15);
    ctx.strokeStyle='#f36e52';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(x,y+14,12,3.6,0,0,6.28);ctx.stroke();
    ctx.strokeStyle='#e9f5fc';ctx.lineWidth=1;
    for(var j=-2;j<=2;j++){ctx.beginPath();ctx.moveTo(x+5.5*j,y+15);ctx.lineTo(x+3.2*j,y+26);ctx.stroke();}
    if(e.phase==='pressed'){
      ctx.strokeStyle='#fcffff';ctx.lineWidth=1.4;
      for(var i=0;i<6;i++){var a=i*1.047;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+12*Math.cos(a),y+10*Math.sin(a));ctx.lineTo(x+21*Math.cos(a+.25),y+17*Math.sin(a+.25));ctx.stroke();}
    }
    if(e.phase!=='fade'&&t>=4){
      var q=e.phase==='pressed'?1:clampN((t-4)/12,0,1);
      drawBigBall(x+e.dir*(49*(1-q)-3),y-29*(1-q),7.6,e.phase==='pressed',false);
    }
  }else{
    var dt=e.t-e.broke;
    ctx.globalAlpha=Math.min(1,(e.life-e.t)/14);
    e.part.forEach(function(b){
      if(b.y<=4&&dt>38)return;
      ctx.save();ctx.translate(b.x-cam,GROUND-b.y);ctx.rotate(b.rot);
      if(b.main){drawCarBoardGlass(0,0,b.w,b.h);ctx.strokeStyle='#ef745a';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(8,8,9,2.7,.12,0,6.28);ctx.stroke();}
      else{
        ctx.fillStyle=b.color;ctx.strokeStyle='#e4f7ff';ctx.lineWidth=1;
        ctx.beginPath();ctx.moveTo(-b.w/2,-b.h/3);ctx.lineTo(b.w/3,-b.h/2);ctx.lineTo(b.w/2,b.h/3);
        ctx.lineTo(-b.w/5,b.h/2);ctx.closePath();ctx.fill();ctx.stroke();
      }
      ctx.restore();
    });
    if(e.rebound&&e.rebound.y>4)drawBigBall(e.rebound.x-cam,GROUND-e.rebound.y,7.2,false,false);
  }
  ctx.restore();
}
function drawCarFX(e,cam){
  if(e.k==='carQuestion'){
    var f=game.fighters[e.owner],x=f.x-cam,y=GROUND-f.y-111;
    ctx.save();ctx.fillStyle='#fff5df';ctx.strokeStyle='#472b3e';ctx.lineWidth=2;
    roundRect(x-48,y-10,96,20,7);ctx.fill();ctx.stroke();txt('QUALE SCHEMA?',x,y+1,8,'#532d49','center',false);ctx.restore();
  }else{
    var o=game.fighters[e.target],x=clampN(o.x-cam,20,VW-20),head=GROUND-o.y-65;
    if(head<46&&o.carAir){
      ctx.save();ctx.fillStyle='#ffd671';ctx.strokeStyle='#6b2a36';ctx.lineWidth=1.6;
      ctx.beginPath();ctx.moveTo(x,31);ctx.lineTo(x-11,45);ctx.lineTo(x+11,45);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.restore();
    }
  }
}
function drawNosClock(x,y,s,t,ring,fin){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(ring?.09*Math.sin(t*1.15):0);
  ctx.strokeStyle='#492a38';ctx.lineWidth=2.2;ctx.lineCap='round';
  ctx.fillStyle=fin?'#fff2aa':'#ed6356';
  ctx.beginPath();ctx.arc(0,0,19,0,6.283);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff2d5';ctx.beginPath();ctx.arc(0,0,15.2,0,6.283);ctx.fill();ctx.stroke();
  ctx.fillStyle='#b54157';ctx.beginPath();ctx.ellipse(-13,-18,8,4.9,-.45,0,6.283);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.ellipse(13,-18,8,4.9,.45,0,6.283);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(0,-23);ctx.moveTo(-9,15);ctx.lineTo(-13,21);
  ctx.moveTo(9,15);ctx.lineTo(13,21);ctx.stroke();
  ctx.strokeStyle='#263342';ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(0,-2);ctx.lineTo(4,2);ctx.stroke();
  txt('5:00',0,8,6.7,'#4c2440','center',false);
  if(ring){
    ctx.strokeStyle='rgba(255,208,100,.93)';ctx.lineWidth=2;
    for(var k=0;k<2;k++){
      ctx.beginPath();ctx.arc(0,0,25+k*6,-.88,.72);ctx.stroke();
      ctx.beginPath();ctx.arc(0,0,25+k*6,2.35,3.98);ctx.stroke();
    }
  }
  ctx.restore();
}
function drawNosFX(e,cam){
  if(e.k==='nosAlarm'){
    var tgt=game.fighters[e.target],x=clampN(tgt.x-cam,34,VW-34),y=clampN(GROUND-tgt.y-144,54,GROUND-86);
    ctx.save();ctx.globalAlpha=Math.min(1,(e.life-e.t)/9);drawNosClock(x,y,e.fin?1.25:.99,e.t,!!e.ring,e.fin);ctx.restore();
  }else{
    var f=game.fighters[e.owner],bx=clampN(f.x-cam+f.dir*31,74,VW-74),by=clampN(GROUND-f.y-111,54,GROUND-62);
    ctx.save();ctx.globalAlpha=Math.min(1,(e.life-e.t)/7);
    ctx.strokeStyle='#25395a';ctx.fillStyle='#fdf6dc';ctx.lineWidth=2;
    roundRect(bx-67,by-10,134,20,7);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(bx-f.dir*6,by+9);ctx.lineTo(f.x-cam+f.dir*12,GROUND-f.y-83);
    ctx.lineTo(bx+f.dir*10,by+9);ctx.fill();ctx.stroke();
    txt('PASSAPORTO, PREGO.',bx,by+1,8.4,'#1c3555','center',false);ctx.restore();
  }
}
function drawSimoWords(e,cam){
  var f=game.fighters[e.owner],d=f.dir,life=e.t/e.life;
  var bx=clampN(f.x-cam+d*30,52,VW-52),by=clampN(GROUND-f.y-111-e.t*.45,56,GROUND-45);
  var w=e.line.length*5.5+18,h=19,mx=f.x-cam+d*14,my=GROUND-f.y-83;
  ctx.save();ctx.globalAlpha=Math.min(1,Math.max(.3,(e.life-e.t)/5));
  ctx.strokeStyle='#552538';ctx.fillStyle='#fff0ce';ctx.lineWidth=2;
  roundRect(bx-w/2,by-h/2,w,h,6);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(bx-d*9,by+h/2-1);ctx.lineTo(mx,my);ctx.lineTo(bx+d*3,by+h/2-1);ctx.fill();ctx.stroke();
  ctx.strokeStyle='#ffc861';ctx.lineWidth=2.1;
  for(var j=-1;j<=1;j++){
    var k=8+e.t*.55;ctx.beginPath();ctx.moveTo(mx+d*4,my+j*4);ctx.lineTo(mx+d*k,my+j*(7+life*2));ctx.stroke();
  }
  txt(e.line,bx,by+1,8.5,'#532638','center',false);ctx.restore();
}
function drawDsStick(x,base,dir,p) {
  ctx.save();ctx.translate(x,base);ctx.scale(dir,1);ctx.lineCap='round';
  var hx=24,hy=-73,tx=hx+30*p,ty=hy-27*p;
  ctx.strokeStyle='#132338';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(tx,ty);ctx.stroke();
  ctx.strokeStyle='#c7dcea';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(hx,hy-.6);ctx.lineTo(tx,ty-.6);ctx.stroke();
  ctx.translate(tx,ty);ctx.rotate(-.2);ctx.fillStyle='#192b45';ctx.fillRect(-7,-4,14,8);
  ctx.fillStyle='#9adfff';ctx.fillRect(-6,-3,11,6);ctx.fillStyle='#15263a';ctx.fillRect(4,-2,2,2);
  ctx.restore();
}
function drawDsPhoto(e,cam) {
  var x=clampN(e.x-cam-e.dir*26,43,VW-43), y=clampN(GROUND-e.y-115-e.t*.42,54,GROUND-47);
  var a=Math.min(1,(e.life-e.t)/10);
  ctx.save();ctx.translate(x,y);ctx.rotate(-.09*e.dir);ctx.globalAlpha=a;
  ctx.fillStyle='#172239';ctx.fillRect(-33,-23,69,55);
  ctx.fillStyle='#fff3d7';ctx.fillRect(-35,-25,69,54);
  ctx.save();ctx.beginPath();ctx.rect(-30,-20,59,36);ctx.clip();
  var g=ctx.createLinearGradient(0,-20,0,17);g.addColorStop(0,'#67baf3');g.addColorStop(1,'#344477');
  ctx.fillStyle=g;ctx.fillRect(-31,-21,61,39);
  if(e.inFrame) drawSprite(e.target,e.targetPose,-13*e.dir,30,e.targetDir,{sc:.58});
  drawSprite(e.actor,'dsSelfie',e.inFrame?10*e.dir:0,30,e.dir,{sc:.58});
  ctx.restore();
  txt(e.inFrame?'SELFIE!':'FUORI CAMPO',-.5,22.5,6.4,'#263944','center',false);
  ctx.restore();
}
function drawDsIce(p,cam) {
  var x=p.x-cam,y=GROUND-p.y,r=7.5;
  for(var i=0;i<p.trail.length;i++) {
    var a=(i+1)/p.trail.length,q=p.trail[i];
    ctx.fillStyle='rgba(129,213,255,'+(.08+a*.47)+')';ctx.beginPath();ctx.arc(q[0]-cam,GROUND-q[1],2+4*a,0,6.28);ctx.fill();
  }
  drawBigBall(x,y,r,true,false);
  ctx.save();ctx.fillStyle='rgba(120,222,255,.57)';ctx.beginPath();ctx.arc(x,y,r,0,6.28);ctx.fill();
  ctx.strokeStyle='#d8fbff';ctx.lineWidth=1.1;ctx.stroke();
  ctx.beginPath();ctx.moveTo(x-4,y+4);ctx.lineTo(x-1,y);ctx.lineTo(x-3,y-4);ctx.moveTo(x-1,y);ctx.lineTo(x+4,y-2);ctx.stroke();
  ctx.restore();
}
function drawBigLips(p,cam) {
  var x=p.x-cam,y=GROUND-p.y,t=game.tick,sc=1+.1*Math.sin(t*.38);
  drawProjTrail(p,cam);
  ctx.save();ctx.translate(x,y);ctx.scale(Math.sign(p.vx||p.dir||1)*sc,sc);
  ctx.fillStyle='rgba(255,113,151,.22)';ctx.beginPath();ctx.ellipse(0,0,19,13,0,0,6.28);ctx.fill();
  ctx.lineJoin='round';ctx.strokeStyle='#621e44';ctx.lineWidth=2;ctx.fillStyle='#f27b98';
  ctx.beginPath();ctx.moveTo(-15,1);ctx.quadraticCurveTo(-11,-3,-6,-6);ctx.quadraticCurveTo(-2,-9,1,-5);
  ctx.quadraticCurveTo(7,-10,11,-4);ctx.quadraticCurveTo(13,-1,15,0);
  ctx.quadraticCurveTo(7,9,0,9);ctx.quadraticCurveTo(-9,9,-15,1);ctx.fill();ctx.stroke();
  ctx.strokeStyle='#902c52';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-13,1);ctx.quadraticCurveTo(0,3,14,0);ctx.stroke();
  ctx.strokeStyle='#ffd1dc';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(1,6);ctx.quadraticCurveTo(5,6,8,4);ctx.stroke();
  ctx.restore();
}
function drawFight() {
  var shx = game.shake ? (Math.random() - 0.5) * game.shake : 0, shy = game.shake ? (Math.random() - 0.5) * game.shake * 0.6 : 0;
  ctx.save(); ctx.translate(shx, shy);
  var cam = game.cam;
  drawBG(cam);
  game.fx.forEach(function (e) {
    if (e.k === 'smoke') { var sk = e.t / e.life; ctx.globalAlpha = 0.75 * (1 - sk); ctx.fillStyle = sk < 0.4 ? '#e8ecf4' : '#aab2c4'; ctx.beginPath(); ctx.arc(e.x + e.vx * e.t - cam, GROUND - (e.y + e.vy * e.t), e.r * (0.6 + sk), 0, 6.28); ctx.fill(); ctx.globalAlpha = 1; }
    else if(e.k==='simoBrake'){
      var q=e.t/e.life;ctx.strokeStyle='rgba(231,243,255,'+(.74*(1-q))+')';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(e.x-cam-e.dir*e.t,GROUND-e.y);
      ctx.lineTo(e.x-cam-e.dir*(9+e.t*1.5),GROUND-e.y-2);ctx.stroke();
    }
    else if (e.k === 'lolloBounce') {
      var b=e.t/e.life;ctx.strokeStyle=(e.superCross?'rgba(255,241,161,':'rgba(150,220,255,')+(0.73*(1-b))+')';ctx.lineWidth=1.7;
      ctx.beginPath();ctx.ellipse(e.x-cam,GROUND-e.y,3+13*b,1+3*b,0,0,6.283);ctx.stroke();
    }
    else if (e.k === 'tell') { var tx = e.x - cam, ty = GROUND - e.y, ts = 1.5; ctx.save(); ctx.translate(tx, ty); ctx.scale(ts, ts); ctx.fillStyle = '#ffe14a'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-5, -12); ctx.lineTo(5, -12); ctx.lineTo(0, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillRect(-1.5, -22, 3, 8); ctx.restore(); }
    else if (e.k === 'ghost') { var ga = 0.8 * (1 - e.t / e.life); drawSprite(e.id, e.pose, e.x - cam, GROUND - e.y, e.dir, { alpha: ga * 0.75, white: true }); drawSprite(e.id, e.pose, e.x - cam, GROUND - e.y, e.dir, { alpha: ga * 0.3 }); }
    else if (e.k === 'streak') { var sa = 0.55 * (1 - e.t / e.life), sx0 = Math.min(e.x0, e.x1) - cam, sw = Math.abs(e.x1 - e.x0); ctx.fillStyle = 'rgba(150,225,255,' + sa + ')'; ctx.fillRect(sx0, GROUND - e.y - 26, sw, 52); ctx.fillStyle = 'rgba(255,255,255,' + sa + ')'; ctx.fillRect(sx0, GROUND - e.y - 3, sw, 6); }
  });
  game.fx.forEach(function (e) { if (e.k === 'guCatapult') drawGuWall(e, cam); if (e.k === 'viceBoard') drawViceWarning(e, cam); });
  game.fx.forEach(function (e) { if (e.k === 'trail') drawSprite(e.id, e.pose, e.x - cam, GROUND - e.y, e.dir, { alpha: 0.35 * (1 - e.t / e.life) }); });
  game.fx.forEach(function(e){if(e.k==='roosterPen')drawRoosterPen(e,cam,false);});
  var F = game.fighters;
  F.forEach(function(f){
    if(f.mv?.paoTrack)drawPaoTrack(f,cam);
    if(f.mv?.paoPass)drawPaoPass(f,cam);
  });
  var order = F[0].state === 'move' ? [1, 0] : [0, 1];
  var riders = game.fx.filter(function(e) { return e.k === 'gdfBoat'; }).map(boatRider);
  F.forEach(function (f) { if (f.state === 'move' && f.mv.chineOrbit) drawChineOrbit(f, cam, false); });
  order.forEach(function (i) { if (!(F[i].state === 'move' && F[i].mv.chineOrbit) && riders.indexOf(F[i]) === -1) drawFighter(F[i], cam); });
  F.forEach(function (f) { if (f.state === 'move' && f.mv.chineOrbit) drawChineOrbit(f, cam, true); });
  F.forEach(function(f){
    if(f.mv?.paoPass?.ball){var b=f.mv.paoPass.ball;drawBigBall(b[0]-cam,GROUND-b[1],7.8,false,false);}
    if(f.mv?.paoTrack&&f.mv.paoCrossings)txt(f.mv.paoCrossings+'/3',f.x-cam,GROUND-104,10,'#b7faff');
  });
  game.projs.forEach(function (p) {
    if (p.kind === 'dsIce') drawDsIce(p,cam);
    else if (p.kind === 'ebLipPulse') drawBigLips(p,cam);
    else if (p.kind !== 'kiss') { drawProjTrail(p, cam); drawBigBall(p.x - cam, GROUND - p.y, p.radiusVisual || BIG_R, p.flash > 0, p.kind === 'wave'); }
    else drawBall(p.x - cam, GROUND - p.y, p.r, p.kind); });
  game.fx.forEach(function (e) { if (e.k === 'sline') { ctx.strokeStyle = 'rgba(255,200,120,' + 0.7 * (1 - e.t / e.life) + ')'; ctx.lineWidth = 5 * (1 - e.t / e.life) + 1; ctx.beginPath(); ctx.moveTo(e.x0 - cam, GROUND - e.y0); ctx.lineTo(e.x1 - cam, GROUND - e.y1); ctx.stroke(); } });
  game.fx.forEach(function (e) { if (e.k === 'guCatapult') drawGuCatapult(e, cam); if (e.k === 'viceBoard') drawViceFlight(e, cam); if (e.k === 'gdfBoat') drawGdfBoat(e, cam); if (e.k === 'philHoop') drawPhilHoop(e, cam); if (e.k === 'edoPair') drawEdoPair(e,cam); });
  game.fx.forEach(function (e) { if (e.k === 'bball') drawBigBall(e.x - cam, GROUND - e.y, BIG_R, false); });
  game.fx.forEach(function (e) { if (e.k === 'flash') { var fr = (e.small ? 4 : 10) + e.t * (e.small ? 1.4 : 2.2); ctx.globalAlpha = 1 - e.t / e.life; ctx.fillStyle = e.red ? '#ffb070' : '#fffbe0';
    ctx.beginPath(); ctx.arc(e.x - cam, GROUND - e.y, fr * 0.6, 0, 6.28); ctx.fill(); ctx.strokeStyle = e.red ? '#ff3a10' : '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(e.x - cam, GROUND - e.y, fr, 0, 6.28); ctx.stroke(); ctx.globalAlpha = 1; } });
  game.fx.forEach(function (e) { if (e.k === 'spark') { ctx.fillStyle = e.col; ctx.fillRect(Math.round(e.x - cam), Math.round(GROUND - e.y), 2, 2); } });
  game.fx.forEach(function(e){
    if(e.k==='simoWords')drawSimoWords(e,cam);
    if(e.k==='nosWords'||e.k==='nosAlarm')drawNosFX(e,cam);
    if(e.k==='carQuestion'||e.k==='carSky')drawCarFX(e,cam);
    if(e.k==='carBackboard')drawCarBackboard(e,cam);
    if(e.k==='roosterPen')drawRoosterPen(e,cam,true);
    if(e.k==='dsPhoto'){
      if(e.t<=4){ctx.fillStyle='rgba(235,250,255,'+(.41*(1-e.t/5))+')';ctx.fillRect(0,0,VW,VH);}
      drawDsPhoto(e,cam);
    }
  });
  ctx.restore();
  if (game.superFreeze > 0 && !game.cutin) { ctx.fillStyle = 'rgba(0,0,0,' + 0.4 * Math.min(1, game.superFreeze / 10) + ')'; ctx.fillRect(0, 0, VW, VH);
    var sf = F[game.superBy];
    if (sf.state === 'move' && sf.mv.rage) { ctx.fillStyle = 'rgba(170,10,0,' + (0.2 + 0.12 * Math.sin(game.tick / 2)) + ')'; ctx.fillRect(0, 0, VW, VH); }
    drawFighter(sf, cam);
    if (sf.state === 'move' && sf.mv.rage && game.superFreeze > 32) { ctx.fillStyle = 'rgba(255,255,255,' + 0.25 * (game.superFreeze - 32) + ')'; ctx.fillRect(0, 0, VW, VH); }
  }
  drawHUD();
  game.fx.forEach(function (e) { if (e.k === 'mnum') { ctx.globalAlpha = Math.min(1, (1 - e.t / e.life) * 2);
    txt((e.v > 0 ? '+' : '') + e.v + '%', e.x - game.cam, GROUND - e.y - e.t * 0.6, 9, e.v < 0 ? '#ff5a4a' : '#ffe14a', 'center', '#000'); ctx.globalAlpha = 1; } });
  game.fx.forEach(function (e) { if (e.k === 'name') { var a = 1 - e.t / e.life;
    ctx.globalAlpha = Math.min(1, a * 2); txt(e.text, e.side === 0 ? 8 : VW - 8, 58, 10, '#ffd23f', e.side === 0 ? 'left' : 'right'); ctx.globalAlpha = 1; } });
  if (game.cutin && game.superFreeze > 0) drawCutin();
  if (game.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + 0.85 * game.flash / 9 + ')'; ctx.fillRect(0, 0, VW, VH); }
  if (game.banner) { var sz = game.banner.length > 8 ? 22 : 34; txt(game.banner, VW / 2, VH * 0.4, sz, game.banner === 'K.O.' ? '#ff3a2a' : '#ffd23f', 'center', '#000'); }
}
// cut-in a tutto schermo della super di Sponchia: banda stile arcade con la gigantografia della faccia
var CUTIN_THEME = {
  carbonari:{g:['#9d3028','#93294d','#261c4c'],shade:'rgba(30,10,21,',stroke:'#4b2331',title:'CARBONARI #17',sub:'QUALE SCHEMA?'},
  nosky:{g:['#1b6770','#234c77','#321f52'],shade:'rgba(11,19,45,',stroke:'#16345a',title:'NOSKY #4',sub:'SVEGLIA ALLE 5:00'},
  paolo:{g:['#b95138','#893b6e','#24324c'],shade:'rgba(27,15,30,',stroke:'#4a2c36',title:'PAOLO #33',sub:'42km'},
  simo:{g:['#a33b2e','#8c2950','#381e5c'],shade:'rgba(31,11,28,',stroke:'#481d38',title:'SIMO #14',sub:'PROVOCAZIONE'},
  dscover:{g:['#20658d','#1e4177','#0c1941'],shade:'rgba(8,19,42,',stroke:'#153153',title:'DSCOVER #7',sub:'TIRO DA FREDDO'},
  lollo:{g:['#a43c23','#8b2939','#241f50'],shade:'rgba(28,12,29,',stroke:'#421c32',title:'LOLLO #20',sub:'DRIBBLING DA PAPERE'},
  edo1: {g:['#a92f62','#6b295f','#2b174c'],shade:'rgba(35,10,31,',stroke:'#481d40',title:'EDO BA #1',sub:'BACIO GIGANTE'},
  edo: { g: ['#b76723','#4f286a','#18234d'], shade:'rgba(30,11,23,',stroke:'#422335',title:'EDO AR #2',sub:'TRIPLA SENZA PARABOLA' },
  cippo: { g: ['#883e4f','#543783','#191c3c'], shade: 'rgba(22,7,29,', stroke: '#311534', title: 'CIPPO #24', sub: 'DI SPALLE' },
  phil: { g: ['#7a3f86','#263584','#101836'], shade: 'rgba(14,8,35,', stroke: '#1b1240', title: 'PHIL #22', sub: 'TIRO DA TRE' },
  mihalich: { g: ['#c0392b', '#7a1f2b', '#1d1430'], shade: 'rgba(30,6,10,', stroke: '#3a0d14', title: 'MIHALICH #19', sub: 'RAFFICA DI PUGNI' },
  gian: { g: ['#2f7a45', '#4b5a63', '#141c2a'], shade: 'rgba(6,16,12,', stroke: '#0e1d16', title: 'GIAN #13', sub: 'GUARDIA DI FINANZA' },
  chine: { g: ['#006f87', '#13536c', '#16263d'], shade: 'rgba(7,21,28,', stroke: '#0b2730', title: 'CHINE #23', sub: 'PRESSING ALTO' },
  marcy: { g: ['#a95831', '#8e3f42', '#3e264d'], shade: 'rgba(30,17,31,', stroke: '#452940', title: 'MARCY #11', sub: 'ADDETTO AI ROOSTER' },
  brollo: { g: ['#2c4f8b', '#472a66', '#19162d'], shade: 'rgba(13,12,30,', stroke: '#151432', title: 'BROLLO #30', sub: 'COLPO VISIONARIO' },
  ab: { g: ['#663ab5', '#294f95', '#111a45'], shade: 'rgba(12,8,33,', stroke: '#1b1138', title: 'AB #9', sub: 'SCHIACCIATA IN TESTA' },
  bozzo: { g: ['#b25426', '#67312a', '#182241'], shade: 'rgba(31,14,25,', stroke: '#281623', title: 'BOZZO #91', sub: 'STOPPATA' },
  jurgi: { g: ['#1a834f', '#123975', '#10183b'], shade: 'rgba(3,14,29,', stroke: '#081841', title: 'JURGI #8', sub: 'GANCIO DEL CAPITANO' },
  sponchia: { g: ['#ff3a8a', '#a8186c', '#4a0a52'], shade: 'rgba(30,0,25,', stroke: '#7a1052', title: 'SPONCHIA', sub: 'SGUARDO SEDUCENTE', big: false },
  melons: { g: ['#ff4a3a', '#a81420', '#3a0a18'], shade: 'rgba(25,0,5,', stroke: '#6a0a12', title: 'MELONS', sub: 'BACK DOOR', big: true },
  gu: { g: ['#00a989', '#145cb0', '#0b204f'], shade: 'rgba(3,18,36,', stroke: '#0a173d', title: 'GU #32', sub: 'TRIPLA CATAPULTA' }
};
function drawCutin() {
  var cid = (game.cutin && game.cutin.id) || 'sponchia', TH = CUTIN_THEME[cid], FACE = FACES[cid];
  var n = game.superFreeze, p = 1 - n / CUTIN_N, t = game.tick;
  var fade = Math.min(1, p * 12, n / 8), slide = Math.min(1, p * 7), e = 1 - Math.pow(1 - slide, 3);
  ctx.save();
  ctx.fillStyle = TH.shade + 0.62 * fade + ')'; ctx.fillRect(0, 0, VW, VH);
  var y0 = VH * 0.13, y1 = VH * 0.87, bh = (y1 - y0) * e;
  var g = ctx.createLinearGradient(0, y0, VW, y1); g.addColorStop(0, TH.g[0]); g.addColorStop(0.55, TH.g[1]); g.addColorStop(1, TH.g[2]);
  ctx.globalAlpha = fade; ctx.fillStyle = g; ctx.fillRect(0, VH / 2 - bh / 2, VW, bh);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';                                    // righe di velocita'
  for (var i = 0; i < 10; i++) { var lx = ((t * 14 + i * 71) % (VW + 80)) - 40; ctx.fillRect(VW - lx, y0 + 8 + i * ((y1 - y0 - 16) / 10), 50 + (i % 3) * 20, 2); }
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(0, VH / 2 - bh / 2, VW, 2); ctx.fillRect(0, VH / 2 + bh / 2 - 2, VW, 2);
  if (FACE) {
    var cutBusto = cid === 'gu' || cid === 'jurgi' || cid === 'bozzo' || cid === 'ab' || cid === 'brollo' || cid === 'marcy' || cid === 'chine' || cid === 'mihalich' || cid === 'gian' || cid === 'phil' || cid === 'cippo' || cid === 'edo' || cid === 'edo1' || cid === 'lollo' || cid === 'dscover' || cid === 'simo' || cid === 'paolo' || cid === 'nosky' || cid === 'carbonari';
    var dh = cutBusto ? VH * 0.96 * (1 + 0.025 * p) : VH * 1.06 * (1 + 0.07 * p), dw = dh * FACE.width / FACE.height;
    var fx = VW * (cutBusto ? 0.73 : 0.64) - dw * 0.5 + (1 - e) * dw * 0.5, fy = VH - dh + 6;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(FACE, fx, fy, dw, dh);
    ctx.imageSmoothingEnabled = false;
    if (cid === 'sponchia' && p > 0.2) {                                        // scintilla che brilla vicino all'occhio
      var sx2 = fx + dw * 0.463, sy2 = fy + dh * 0.343, sz = (3 + 9 * Math.abs(Math.sin(t / 4))) * (dh / 200);
      ctx.fillStyle = '#fff'; ctx.fillRect(sx2 - sz, sy2 - 0.8, sz * 2, 1.6); ctx.fillRect(sx2 - 0.8, sy2 - sz, 1.6, sz * 2);
    }
  }
  ctx.globalAlpha = fade;
  var tx = VW * 0.05 - (1 - e) * 60;
  if(cid==='carbonari'){
    txt(TH.title,tx,VH*.23,Math.min(16,VW/30),'#ffdaab','left',TH.stroke);
    txt('QUALE',tx,VH*.42,Math.min(40,VW/12),'#fff2db','left',TH.stroke);
    txt('SCHEMA?',tx,VH*.64,Math.min(41,VW/12),'#ffc176','left',TH.stroke);
  } else if(cid==='nosky'){
    txt(TH.title,tx,VH*.23,Math.min(16,VW/27),'#c3faee','left',TH.stroke);
    txt('SVEGLIA ALLE',tx,VH*.40,Math.min(28,VW/15),'#effff6','left',TH.stroke);
    txt('5:00',tx,VH*.61,Math.min(54,VW/8.4),'#ffe489','left',TH.stroke);
    drawNosClock(tx+Math.min(VW*.34,155),VH*.60,.61,t,true,false);
  } else if(cid==='paolo'){
    txt(TH.title,tx,VH*.25,Math.min(16,VW/27),'#ffe4c1','left',TH.stroke);
    txt('42km',tx,VH*.50,Math.min(68,VW/7),'#fff3df','left',TH.stroke);
    txt('PRONTI... VIA!',tx,VH*.69,Math.min(14,VW/31),'#ffcf8c','left',TH.stroke);
  } else if(cid==='simo'){
    var sz=Math.min(31,VW/15);
    txt(TH.title,tx,VH*.25,Math.min(16,VW/27),'#ffe0bc','left',TH.stroke);
    txt('PROVOCAZIONE!',tx,VH*.49,sz,'#fff4dd','left',TH.stroke);
    txt('EHI, TI SEI PERSO?',tx,VH*.65,Math.min(13,VW/33),'#ffc77e','left',TH.stroke);
  } else if (cid === 'dscover') {
    var ds=Math.min(34,VW/14);
    txt(TH.title,tx,VH*.24,Math.min(16,VW/27),'#c3f4ff','left',TH.stroke);
    txt('TIRO DA',tx,VH*.43,ds,'#e5fbff','left',TH.stroke);
    txt('FREDDO!',tx,VH*.62,ds,'#88e9ff','left',TH.stroke);
  } else if (cid === 'lollo') {
    var ld=Math.min(32,VW/14);
    txt(TH.title,tx,VH*.23,Math.min(16,VW/27),'#ffe2a4','left',TH.stroke);
    txt('DRIBBLING',tx,VH*.42,ld,'#fff7ec','left',TH.stroke);
    txt('DA PAPERE!',tx,VH*.60,ld,'#ffe272','left',TH.stroke);
    drawLolloDuck(tx+29,VH*.72+2*Math.sin(t*.18),.95);
    drawLolloDuck(tx+56,VH*.73+2*Math.sin(t*.18+1),.77);
  } else if (cid === 'edo1') {
    var ll = Math.min(36,VW/13);
    txt(TH.title,tx,VH*.24,Math.min(16,VW/27),'#ffd8e3','left',TH.stroke);
    txt('BIG',tx,VH*.44,ll,'#fff','left',TH.stroke);
    txt('LABBRONI',tx,VH*.63,ll,'#ffd0de','left',TH.stroke);
  } else if (cid === 'edo') {
    var en = Math.min(32,VW/13);
    txt(TH.title,tx,VH*.25,Math.min(16,VW/27),'#ffe0b6','left',TH.stroke);
    txt('ANTIPARABOLA',tx,VH*.49,en,'#fff','left',TH.stroke);
    txt(TH.sub,tx,VH*.66,Math.min(11,VW/38),'#ffcf79','left',TH.stroke);
  } else if (cid === 'cippo') {
    var nn = Math.min(37, VW / 12);
    txt(TH.title, tx, VH * .25, Math.min(16, VW / 27), '#ffe2d1', 'left', TH.stroke);
    txt('RAFFICA', tx, VH * .46, nn, '#ffffff', 'left', TH.stroke);
    txt('NO LOOK', tx, VH * .65, nn, '#ffd778', 'left', TH.stroke);
  } else if (cid === 'phil') {
    var ps0 = Math.min(38, VW / 12);
    txt(TH.title, tx, VH * 0.25, Math.min(16, VW / 28), '#efc7ff', 'left', TH.stroke);
    txt('FADEAWAY', tx, VH * 0.46, ps0, '#ffffff', 'left', TH.stroke);
    txt('DA TRE', tx, VH * 0.65, ps0, '#ffdf75', 'left', TH.stroke);
  } else if (cid === 'mihalich') {
    var rs = Math.min(40, VW / 10.5);
    txt(TH.title, tx, VH * 0.27, Math.min(15, VW / 28), '#ffd0c4', 'left', TH.stroke);
    txt('RISSOSO', tx, VH * 0.27 + rs * 1.05, rs, '#fff', 'left', TH.stroke);
    txt(TH.sub, tx, VH * 0.27 + rs * 1.85, Math.min(12, VW / 34), '#ffd23f', 'left', TH.stroke);
    for (i = 0; i < 4; i++) { var px2 = VW * 0.07 + ((t * 6 + i * 33) % 120), py2 = VH * 0.76 + (i % 2) * 6; ctx.fillStyle = '#ffd23f'; ctx.fillRect(px2, py2, 6, 6); ctx.fillStyle = '#fff'; ctx.fillRect(px2 + 6, py2 + 2, 10 - i, 2); }
  } else if (cid === 'gian') {
    var cs = Math.min(27, VW / 16);
    txt(TH.title, tx, VH * 0.25, Math.min(15, VW / 28), '#d8ffd8', 'left', TH.stroke);
    txt('FACCIAMO UN', tx, VH * 0.42, cs, '#fff', 'left', TH.stroke);
    txt('CONTROLLINO', tx, VH * 0.42 + cs * 1.1, cs, '#ffd23f', 'left', TH.stroke);
    txt(TH.sub, tx, VH * 0.42 + cs * 1.95, Math.min(11, VW / 38), '#bfe9ff', 'left', TH.stroke);
  } else if (cid === 'chine') {
    var ps = Math.min(36, VW / 11.5);
    txt(TH.title, tx, VH * 0.25, Math.min(15, VW / 28), '#bdf9f1', 'left', TH.stroke);
    txt('PRESSING', tx, VH * 0.45, ps, '#fff', 'left', TH.stroke);
    txt('ALTO', tx, VH * 0.61, ps, '#8dffdd', 'left', TH.stroke);
  } else if (cid==='marcy') {
    txt(TH.title,tx,VH*.23,Math.min(16,VW/26),'#ffe0a9','left',TH.stroke);
    txt('ADDETTO AI',tx,VH*.41,Math.min(29,VW/14),'#fff3d6','left',TH.stroke);
    txt('ROOSTER!',tx,VH*.59,Math.min(34,VW/13),'#ffd18e','left',TH.stroke);
    drawRooster(tx+38,VH*.76,1,t,0,.79);drawRooster(tx+68,VH*.75,1,t+4,1,.67);
  } else if (cid === 'brollo') {
    var vs = Math.min(36, VW / 11.5);
    txt(TH.title, tx, VH * 0.25, Math.min(15, VW / 28), '#c9e7ff', 'left', TH.stroke);
    txt('COLPO', tx, VH * 0.45, vs, '#fff', 'left', TH.stroke);
    txt('VISIONARIO', tx, VH * 0.61, vs * 0.85, '#ffd777', 'left', TH.stroke);
  } else if (cid === 'ab') {
    var as = Math.min(31, VW / 13);
    txt(TH.title, tx, VH * 0.25, Math.min(15, VW / 28), '#bdf9ff', 'left', TH.stroke);
    txt('TI SCHIACCIO', tx, VH * 0.45, as, '#fff', 'left', TH.stroke);
    txt('IN TESTA!', tx, VH * 0.61, as, '#bdf9ff', 'left', TH.stroke);
    txt(TH.sub, tx, VH * 0.73, Math.min(11, VW / 36), '#f1e8ff', 'left', TH.stroke);
  } else if (cid === 'bozzo') {
    var bs0 = Math.min(33, VW / 12);
    txt(TH.title, tx, VH * 0.25, Math.min(15, VW / 28), '#ffd477', 'left', TH.stroke);
    txt('TI INCHIODO', tx, VH * 0.45, bs0, '#fff', 'left', TH.stroke);
    txt('A TERRA!', tx, VH * 0.61, bs0 * 0.92, '#ffd477', 'left', TH.stroke);
    txt(TH.sub, tx, VH * 0.73, Math.min(12, VW / 35), '#fff0d3', 'left', TH.stroke);
  } else if (cid === 'jurgi') {
    var js = Math.min(38, VW / 10.8);
    txt(TH.title, tx, VH * 0.25, Math.min(15, VW / 28), '#ffe27b', 'left', TH.stroke);
    txt('GANCIO', tx, VH * 0.45, js, '#fff', 'left', TH.stroke);
    txt('DEL CAPITANO', tx, VH * 0.61, js * 0.67, '#ffe27b', 'left', TH.stroke);
  } else if (cid === 'gu') {
    var gs = Math.min(34, VW / 12);
    txt(TH.title, tx, VH * 0.26, Math.min(15, VW / 28), '#ffe27b', 'left', TH.stroke);
    txt('ADESSO', tx, VH * 0.44, gs, '#fff', 'left', TH.stroke);
    txt('TIRO DA TRE!', tx, VH * 0.60, gs * 0.76, '#fff', 'left', TH.stroke);
    txt(TH.sub, tx, VH * 0.73, Math.min(11, VW / 38), '#a9ffe8', 'left', TH.stroke);
  } else if (TH.big) {                                                                 // Melons: scritta grande BACK DOOR
    var bs = Math.min(40, VW / 11.5);
    txt(TH.title, tx, VH * 0.27, Math.min(14, VW / 32), '#ffd23f', 'left', TH.stroke);
    txt('BACK', tx, VH * 0.27 + bs * 1.0, bs, '#fff', 'left', TH.stroke);
    txt('DOOR', tx, VH * 0.27 + bs * 1.95, bs, '#fff', 'left', TH.stroke);
    for (i = 0; i < 3; i++) { var ax = VW * 0.06 + ((t * 5 + i * 40) % 130), ay = VH * 0.74 + i * 7; ctx.globalAlpha = fade * 0.55; ctx.fillStyle = '#fff'; ctx.fillRect(ax, ay, 26 - i * 5, 2); }
    ctx.globalAlpha = fade;
  } else {
    txt(TH.title, tx, VH * 0.36, Math.min(34, VW / 13), '#fff', 'left', TH.stroke);
    txt(TH.sub, tx, VH * 0.36 + Math.min(34, VW / 13) * 0.95, Math.min(17, VW / 26), '#ffd23f', 'left', TH.stroke);
    for (i = 0; i < 4; i++) { var hy = VH * 0.74 - ((t * 0.8 + i * 18) % 50), hx = VW * 0.1 + i * 26 + Math.sin(t / 8 + i) * 4; drawHeart(hx, hy, 10, 0.5 + 0.4 * Math.sin(t / 6 + i)); }
  }
  ctx.restore();
}
function drawArcadeMarkers(y){
  var a=game.arcade;
  for(var i=0;i<ARCADE_N;i++){
    var x=VW/2+(i-(ARCADE_N-1)/2)*23;
    ctx.fillStyle=i<a.cleared?'#ffd953':i===a.step?'#406fd1':'#2e3659';
    ctx.strokeStyle=i===a.step?'#fff2bc':'#7581a5';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.arc(x,y,8,0,6.283);ctx.fill();ctx.stroke();
    txt(String(i+1),x,y+.2,8,i<a.cleared?'#3e2830':'#fff','center',false);
  }
}
function drawSilverCup(){
  var a=game.arcade;
  drawBG((ARENA_W-VW)/2);ctx.fillStyle='rgba(9,14,35,.88)';ctx.fillRect(0,0,VW,VH);BTN=[];
  var now=game.t;
  for(var i=0;i<38;i++){
    var x=(i*83+Math.sin(i*.48)*20+VW)%VW,y=(i*37+now*(.35+i%4*.18))%VH;
    ctx.globalAlpha=.57;ctx.fillStyle=['#ffd956','#4bd5ea','#ff736c','#eef5ff'][i%4];ctx.fillRect(x,y,2.5+(i%3),3+(i%4));
  }
  ctx.globalAlpha=1;ctx.save();ctx.translate(VW/2,VH*.45);
  var glow=ctx.createRadialGradient(0,-5,7,0,-5,81);glow.addColorStop(0,'rgba(120,200,247,.35)');glow.addColorStop(1,'rgba(30,63,104,0)');
  ctx.fillStyle=glow;ctx.fillRect(-81,-87,162,162);
  var g=ctx.createLinearGradient(-30,0,29,3);g.addColorStop(0,'#819eb4');g.addColorStop(.38,'#f5fbff');g.addColorStop(.76,'#a3c0d5');g.addColorStop(1,'#e7eff8');
  ctx.strokeStyle='#7c93ae';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-22,-15);ctx.lineTo(-40,-15);ctx.quadraticCurveTo(-42,5,-18,9);
  ctx.moveTo(22,-15);ctx.lineTo(40,-15);ctx.quadraticCurveTo(42,5,18,9);ctx.stroke();
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-28,-22);ctx.lineTo(28,-22);ctx.quadraticCurveTo(25,12,5,16);
  ctx.lineTo(5,29);ctx.lineTo(20,29);ctx.lineTo(20,36);ctx.lineTo(-20,36);ctx.lineTo(-20,29);ctx.lineTo(-5,29);ctx.lineTo(-5,16);ctx.quadraticCurveTo(-25,12,-28,-22);ctx.fill();ctx.stroke();
  txt('CSI',0,-6,12,'#233859','center',false);ctx.restore();
  txt('HAI VINTO LA COPPA!',VW/2,24,17,'#ffdf76');
  txt('CAMPIONATO CSI SILVER',VW/2,VH*.69,13,'#ddf0ff');
  txt(CHARS[a.player].name+' · 7 SU 7',VW/2,VH*.77,9,'#ffd23f');
  drawSprite(CHARS[a.player].id,'idle',VW/2-115,VH-25,1,{sc:.93});
  drawArcadeMarkers(VH*.84);
  button('TORNA AL TITOLO',VW/2-70,VH-22,140,17,titleMenu,true);
}
function drawResult() {
  drawBG((ARENA_W - VW) / 2);
  ctx.fillStyle = 'rgba(8,10,30,0.6)'; ctx.fillRect(0, 0, VW, VH); BTN = [];
  var r = game.result, w = CHARS[r.winner], l = CHARS[r.loser];
  txt(r.win ? 'HAI VINTO!' : 'HAI PERSO', VW / 2, 30, 26, r.win ? '#ffd23f' : '#ff5a3a');
  txt(w.name + ' VINCE ' + Math.max(game.wins[0], game.wins[1]) + '-' + Math.min(game.wins[0], game.wins[1]), VW / 2, 54, 10, '#fff');
  drawSprite(w.id, (Math.floor(game.t / 20) % 2) ? 'special' : 'idle', VW / 2 - 90, VH - 24, 1, { sc: 1 });
  drawSprite(l.id, 'ko', VW / 2 + 100, VH - 24, -1, { sc: 1 });
  if(game.mode==='arcade'&&game.arcade){
    var a=game.arcade;txt('ARCADE · '+a.cleared+' / '+ARCADE_N+' VINTI',VW/2,75,11,'#ffd23f');
    drawArcadeMarkers(93);
    button(r.win?'PROSSIMO AVVERSARIO':'RIPROVA QUESTO INCONTRO',VW/2-93,108,186,20,arcadeNext,game.menuSel===0);
    button('TITOLO',VW/2-54,134,108,15,titleMenu,game.menuSel===1);
  }else{
    var bw=128,bx=VW/2-bw/2,by=72;
    button('RIVINCITA',bx,by,bw,20,startMatch,game.menuSel===0);
    button('CAMBIA SFIDA',bx,by+25,bw,17,goSelect,game.menuSel===1);
    button('TITOLO',bx,by+47,bw,15,titleMenu,game.menuSel===2);
  }
}

function render() {
  buttonScreen = game.screen;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#0b0f24'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(S, 0, 0, S, 0, 0);
  ctx.imageSmoothingEnabled = false;
  if (game.screen === 'title') drawTitle();
  else if (game.screen === 'select'||game.screen==='opponent') drawSelect();
  else if (game.screen === 'field') drawFieldSelect();
  else if (game.screen === 'vs') drawVS();
  else if (game.screen === 'fight') { BTN = []; drawFight(); }
  else if (game.screen === 'result') drawResult();
  else if (game.screen === 'cup') drawSilverCup();
  drawAudioButtons();
  if (!game.cutin) drawTouchControls();   // v0.14: nessun pulsante touch durante i cut-in delle super (tutti e 9)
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
// ---- ganci per i test automatici (non usati nel gioco)
PF.BIG_R = BIG_R; PF.FACES = FACES; PF.frameOf = frameOf; PF.CTRL = CTRL; PF.FIELDS = FIELDS; PF.fieldOk = fieldOk;
PF.setField = function (i) { game.field = i; loadField(i); };
PF.menuButtons = function () { return BTN.map(function (b) { return { x: (b.x + b.w / 2) * S / DPR, y: (b.y + b.h / 2) * S / DPR, w: b.w * S / DPR, h: b.h * S / DPR, label:b.label||null }; }); };
PF.step = function (n) { var p = PF.paused; PF.paused = false; PF.pauseWhen = null; for (var i = 0; i < (n || 1); i++) update(); PF.paused = p; };   // solo test: avanza di n passi a gioco fermo
PF.confirmField = confirmField; PF.confirmSelect = confirmSelect; PF.loadFields = loadFields;
PF.view = function () { return { S: S, DPR: DPR, GROUND: GROUND, VW: VW, VH: VH, cam: game.cam }; };
PF.audioButtons = function () { audioLayout(); return ABTN.map(function (b) { return { id: b.id, x: (b.x + b.w / 2) * S / DPR, y: (b.y + b.h / 2) * S / DPR, w: b.w * S / DPR }; }); };
PF.setup = function (a, b, dist, rightSide) {   // porta i due personaggi in 'fight', a distanza dist; rightSide: P1 a destra (guarda a sinistra)
  game.p1 = a; game.p2 = b; game.level = 1; game.screen = 'fight'; game.cam = 0; startRound();
  game.phase = 'fight'; game.phaseT = 0; game.banner = null; game.cnt = [{}, {}];
  var F = game.fighters, mid = 250; F[0].x = rightSide ? mid + dist : mid; F[1].x = rightSide ? mid : mid + dist; F[0].dir = rightSide ? -1 : 1; F[1].dir = -F[0].dir;
  game.cam = Math.max(0, Math.min(ARENA_W - VW, mid + dist / 2 - VW / 2)); game.lastHit = null; PF.dummy = {};
};
PF.audioTest = function () {   // renderizza ogni effetto e la musica su un contesto offline e misura il segnale
  var keep = { ctx: AU.ctx, master: AU.master, sfx: AU.sfx, mus: AU.mus, noise: AU.noise, ready: AU.ready, muted: AU.muted };
  var names = Object.keys(SFX), out = {}, jobs = [];
  function stats(buf) { var d = buf.getChannelData(0), pk = 0, sq = 0, nan = 0; for (var i = 0; i < d.length; i++) { var v = d[i]; if (v !== v) nan++; else { if (Math.abs(v) > pk) pk = Math.abs(v); sq += v * v; } }
    return { peak: +pk.toFixed(3), rms: +Math.sqrt(sq / d.length).toFixed(4), nan: nan }; }
  names.forEach(function (n) { jobs.push(function () { var oc = new OfflineAudioContext(1, 44100 * 2, 44100); AU.muted = false; auSetup(oc); SFX[n](n === 'round' ? 1 : 0);
    return oc.startRendering().then(function (b) { out[n] = stats(b); }); }); });
  jobs.push(function () { var oc = new OfflineAudioContext(1, 44100 * 8, 44100); AU.muted = false; auSetup(oc); for (var i = 0; i < 48; i++) musStep(i, i * 60 / 148 / 4);
    return oc.startRendering().then(function (b) { out.musica = stats(b); }); });
  var p = Promise.resolve(); jobs.forEach(function (j) { p = p.then(j); });
  return p.then(function () { AU.ctx = keep.ctx; AU.master = keep.master; AU.sfx = keep.sfx; AU.mus = keep.mus; AU.noise = keep.noise; AU.ready = keep.ready; AU.muted = keep.muted; return out; });
};
// simulazione veloce senza disegno (solo pagina con ?auto=1): n incontri CPU contro CPU, p1 contro p2
PF.sim = function (p1, p2, n, lvl) {
  var res = { p1: p1, p2: p2, n: n, wins: [0, 0], rounds: [0, 0], frames: 0, cnt: [{}, {}] };
  game.quiet = true;
  for (var i = 0; i < n; i++) {
    game.p1 = p1; game.p2 = p2; game.level = lvl == null ? 1 : lvl;
    game.cnt = [{}, {}]; startMatch();
    var guard = 0;
    while (game.screen === 'fight' && guard++ < 80000) updateFight();
    res.frames += guard;
    if (game.screen === 'fight') { res.timeout = (res.timeout || 0) + 1; continue; }
    res.wins[game.result.win ? 0 : 1]++; res.rounds[0] += game.wins[0]; res.rounds[1] += game.wins[1];
    for (var s2 = 0; s2 < 2; s2++) for (var k in game.cnt[s2]) res.cnt[s2][k] = (res.cnt[s2][k] || 0) + game.cnt[s2][k];
  }
  game.quiet = false; game.screen = 'result';
  return res;
};

resize(); loadSprites(); buildArena();
game.field = +(PARAMS.get('field') || 0); if (game.field > 0) loadField(game.field);
if (AUTO) { game.p1 = +(PARAMS.get('p1') || 0); game.p2 = +(PARAMS.get('p2') || 1); game.level = +(PARAMS.get('cpu') || 1); startMatch(); }
requestAnimationFrame(loop);
})();
