// Corpi SVG originali (segnaposto stile carta) + testa fotografica. Proporzione testa:corpo = 1:1,5
// (testa 40% dell'altezza). Stesso punto di aggancio per tutti i corpi.
export const CHAR_W = 200, CHAR_H = 500, HEAD_H = 200; // testa 200/500 = 40%
export const SLIDE_HEAD_DEG = -10; // rotazione della testa nella posa «slide» (v0.5)
const INK = "#2B2320";

const BODIES = {
  uomo:  { jacket: "#C8553D", scarf: "#E0A526", legs: "#4a3b33", shoe: "#2B2320", hat: "#6B9A7A", dot: "#FFFDF7" },
  donna: { jacket: "#6B9A7A", scarf: "#C8553D", legs: "#7d5a4a", shoe: "#2B2320", hat: "#E0A526", dot: "#C8553D" },
};

// pose: idle | walk1 | walk2 | jump
function bodySVG(kind, pose) {
  const c = BODIES[kind] || BODIES.uomo;
  const legA = { idle: 0, walk1: 16, walk2: -16, jump: 22, slide: 6 }[pose];
  const legB = { idle: 0, walk1: -16, walk2: 16, jump: -10, slide: -6 }[pose];
  const armA = { idle: 8, walk1: -18, walk2: 18, jump: -60, slide: -20 }[pose];
  const armB = { idle: -8, walk1: 18, walk2: -18, jump: 60, slide: 20 }[pose];
  const leg = (x, a) => `<g transform="rotate(${a} ${x} 380)"><rect x="${x - 15}" y="370" width="30" height="95" rx="12" fill="${c.legs}"/><path d="M${x - 18} 452 h40 a12 12 0 0 1 0 24 h-40 z" fill="${c.shoe}"/></g>`;
  const arm = (x, a) => `<g transform="rotate(${a} ${x} 240)"><rect x="${x - 14}" y="232" width="28" height="100" rx="13" fill="${c.jacket}"/><rect x="${x - 14}" y="300" width="28" height="12" fill="${c.dot}" opacity=".85"/><circle cx="${x}" cy="338" r="13" fill="#e8b48f"/></g>`;
  const torso = kind === "donna"
    ? `<path d="M58 225 Q100 210 142 225 L162 395 Q100 410 38 395 Z" fill="${c.jacket}"/>
       <path d="M60 330 L140 330" stroke="${c.dot}" stroke-width="10" stroke-dasharray="2 14" stroke-linecap="round"/>`
    : `<path d="M55 225 Q100 210 145 225 L150 385 L50 385 Z" fill="${c.jacket}"/>
       <rect x="96" y="232" width="8" height="150" fill="${INK}" opacity=".35"/>
       <rect x="62" y="300" width="28" height="22" rx="4" fill="${c.dot}" opacity=".7"/>`;
  const fig = `${leg(80, legA)}${leg(120, legB)}${arm(48, armA)}${torso}${arm(152, armB)}`;
  // contorno «sticker» bianco attorno a tutta la figura (v0.8: l'ombra morbida è aggiunta in buildCharacter, per tutta la figura)
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${CHAR_W}" height="${CHAR_H}" viewBox="0 0 ${CHAR_W} ${CHAR_H}">
    <defs><g id="f">${fig}</g></defs>
    <use xlink:href="#f" stroke="#FFFFFF" stroke-width="10" stroke-linejoin="round"/>
    <use xlink:href="#f"/>
  </svg>`;
}

// sciarpa e cappellino di carta disegnati sopra la testa: coprono la giunzione testa-corpo
function overlaySVG(kind) {
  const c = BODIES[kind] || BODIES.uomo;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CHAR_W}" height="${CHAR_H}" viewBox="0 0 ${CHAR_W} ${CHAR_H}">
    <path d="M44 196 Q100 176 156 196 L160 226 Q100 246 40 226 Z" fill="${c.scarf}" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>
    <path d="M52 205 Q100 190 148 205" stroke="${INK}" stroke-opacity=".25" stroke-width="3" fill="none" stroke-dasharray="6 6"/>
    <path d="M128 214 l18 60 l-26 -4 z" fill="${c.scarf}" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>
    <g transform="rotate(16 140 40)">
      <path d="M118 50 L140 12 L162 50 Z" fill="${c.hat}" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>
      <path d="M126 38 L154 38 M132 26 L148 26" stroke="${c.dot}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="140" cy="12" r="8" fill="#E0A526" stroke="#fff" stroke-width="4"/>
    </g>
  </svg>`;
}

function svgToImage(svg) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im); im.onerror = rej;
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  });
}

/** Testa segnaposto (nessuna foto): ovale di carta con viso stilizzato */
export function placeholderHead(w = 320, h = 400) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"), pad = w * 0.03;
  g.fillStyle = "rgba(43,35,32,.28)"; g.beginPath(); g.ellipse(w / 2 + 5, h / 2 + 7, w / 2 - pad, h / 2 - pad, 0, 0, 7); g.fill();
  g.fillStyle = INK; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - pad, h / 2 - pad, 0, 0, 7); g.fill();
  g.fillStyle = "#fff"; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - pad - 4, h / 2 - pad - 4, 0, 0, 7); g.fill();
  g.fillStyle = "#f0d2b6"; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - pad - 22, h / 2 - pad - 22, 0, 0, 7); g.fill();
  g.fillStyle = INK; g.beginPath(); g.arc(w * 0.38, h * 0.47, w * 0.03, 0, 7); g.arc(w * 0.62, h * 0.47, w * 0.03, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = w * 0.025; g.lineCap = "round"; g.beginPath(); g.arc(w / 2, h * 0.56, w * 0.12, 0.2, Math.PI - 0.2); g.stroke();
  g.font = `700 ${w * 0.09}px "Atkinson Hyperlegible", sans-serif`; g.textAlign = "center"; g.fillStyle = "#6B5E55";
  g.fillText("foto", w / 2, h * 0.8);
  return c;
}

// v0.8 «rilievo 3D»: ombra portata morbida sotto tutta la figura (testa compresa), come nell'immagine di riferimento dirB.
// La testa resta senza bordo, contorno o cornice (decisione di Jurgen del 27/11): il bordino bianco è solo intorno al corpo.
// v0.9 (rilievo-3d-v0.8.md §2.7 R6): due passaggi. 1) contatto NETTO solo sul corpo (corpo + sciarpa + cappellino, SENZA testa:
// nessun alone scuro netto intorno al viso); 2) portata morbida più leggera su tutta la figura.
export const CHAR_CONTACT = { color: "rgba(43,35,32,.30)", blur: 0, dx: 3, dy: 5 };
export const CHAR_SHADOW = { color: "rgba(43,35,32,.24)", blur: 10, dx: 6, dy: 11 };
function withShadow(g, S, fn) { g.save(); g.shadowColor = S.color; g.shadowBlur = S.blur; g.shadowOffsetX = S.dx; g.shadowOffsetY = S.dy; fn(g); g.restore(); }
function withSoftShadow(g, fnBody, fnFull) { withShadow(g, CHAR_CONTACT, fnBody); withShadow(g, CHAR_SHADOW, fnFull); }

/** Compone i fotogrammi del personaggio: { idle, walk1, walk2, jump } come canvas 200×500 */
export async function buildCharacter(kind, headCanvas) {
  const head = headCanvas || placeholderHead();
  const over = await svgToImage(overlaySVG(kind));
  const frames = {};
  for (const pose of ["idle", "walk1", "walk2", "jump"]) {
    const body = await svgToImage(bodySVG(kind, pose));
    const c = document.createElement("canvas"); c.width = CHAR_W; c.height = CHAR_H;
    const g = c.getContext("2d");
    const f = document.createElement("canvas"); f.width = CHAR_W; f.height = CHAR_H; const fg = f.getContext("2d");
    fg.drawImage(body, 0, 0);
    // sede della testa: ovale 160×200 in alto, centrato; stesso aggancio per ogni corpo
    fg.drawImage(head, 20, 2, 160, HEAD_H);
    fg.drawImage(over, 0, 0);
    const fb = document.createElement("canvas"); fb.width = CHAR_W; fb.height = CHAR_H; const fbg = fb.getContext("2d"); fbg.drawImage(body, 0, 0); fbg.drawImage(over, 0, 0); // solo corpo
    withSoftShadow(g, () => g.drawImage(fb, 0, 0), () => g.drawImage(f, 0, 0));
    frames[pose] = c;
  }
  // v0.5 (Creative Director, validazione L4–L5 mod. 3): posa «slide» per la scivolata di L4. Ruota solo il corpo (−78° attorno al collo);
  // la testa resta quasi dritta (−10°, limite GDD ±15°), nella sua sede standard, con sciarpa e cappellino che ruotano con lei.
  {
    const body = await svgToImage(bodySVG(kind, "slide"));
    const c0 = document.createElement("canvas"); c0.width = 420; c0.height = 300;
    const g = c0.getContext("2d"), NX = 110, NY = 215;
    g.save(); g.translate(NX, NY); g.rotate(-78 * Math.PI / 180); g.translate(-100, -200); g.drawImage(body, 0, 0); g.restore();
    g.save(); g.translate(NX, NY - 98); g.rotate(SLIDE_HEAD_DEG * Math.PI / 180); g.translate(-100, -102);
    g.drawImage(head, 20, 2, 160, HEAD_H); g.drawImage(over, 0, 0); g.restore();
    // v0.9: stesso corpo ruotato senza testa, per il passaggio di contatto netto
    const cb = document.createElement("canvas"); cb.width = 420; cb.height = 300; const gb = cb.getContext("2d");
    gb.save(); gb.translate(NX, NY); gb.rotate(-78 * Math.PI / 180); gb.translate(-100, -200); gb.drawImage(body, 0, 0); gb.restore();
    gb.save(); gb.translate(NX, NY - 98); gb.rotate(SLIDE_HEAD_DEG * Math.PI / 180); gb.translate(-100, -102); gb.drawImage(over, 0, 0); gb.restore();
    const c = document.createElement("canvas"); c.width = 420; c.height = 300;
    withSoftShadow(c.getContext("2d"), cg => cg.drawImage(cb, 0, 0), cg => cg.drawImage(c0, 0, 0));
    frames.slide = c;
  }
  return frames;
}

/** Testa salvata in WebP (con trasparenza) dove il browser lo supporta: ~5 volte più leggera del PNG (QA-PROTO-030). */
export function headToDataURL(c) { const w = c.toDataURL("image/webp", 0.9); return w.startsWith("data:image/webp") ? w : c.toDataURL("image/png"); }
export function dataURLToCanvas(url) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; c.getContext("2d").drawImage(im, 0, 0); res(c); };
    im.onerror = rej; im.src = url;
  });
}
