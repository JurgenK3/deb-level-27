// Il Mondo di [Nome] — prototipo interno v0.5 (Mondi 1–3, livelli 1–9, edizione Compleanno). Nessun dato lascia il browser.
import { applyPageTexture, setLiteRelief, reliefState } from "./paper.js";
import { fileToCanvas, findFaces, assessFace, ovalCoverage, cropHead, CROP_VARIANTS, getDetector, QUALITY } from "./face.js";
import { buildCharacter, placeholderHead, headToDataURL, dataURLToCanvas } from "./character.js";
import { createLevel1 } from "./level1.js";
import { createLevel2 } from "./level2.js";
import { runQuiz, fmtStars } from "./level3.js";
import { createLevel4 } from "./level4.js";
import { createLevel5 } from "./level5.js";
import { createLevel7 } from "./level7.js";
import { createLevel8 } from "./level8.js";
import { createLevel10 } from "./level10.js";
import { createLevel12 } from "./level12.js";

const $ = s => document.querySelector(s);
const KEY = "mondo-di-nome-proto-v11"; // v0.11: chiave propria, così le versioni precedenti (chiavi v10, v09, v08, v07, v06, v05, v04 e v02) non vengono toccate
const OLD_KEYS = ["mondo-di-nome-proto-v10", "mondo-di-nome-proto-v09", "mondo-di-nome-proto-v08", "mondo-di-nome-proto-v07", "mondo-di-nome-proto-v06", "mondo-di-nome-proto-v05", "mondo-di-nome-proto-v04", "mondo-di-nome-proto-v02"]; // alla prima apertura si importa la configurazione della v0.6 (poi v0.5, v0.4, v0.2/v0.3), se c'è

/* Archivio locale protetto (QA-PROTO-020, 030): ogni accesso a localStorage passa da qui.
 * Se il browser lo blocca, il gioco funziona lo stesso con una copia in memoria e avvisa che i progressi non verranno salvati. */
const store = (() => {
  let ok = true; const mem = {};
  try { const t = KEY + "-test"; localStorage.setItem(t, "1"); localStorage.removeItem(t); } catch { ok = false; }
  return {
    available: () => ok,
    get(k) { if (ok) { try { const v = localStorage.getItem(k); if (v !== null) return v; } catch { ok = false; } } return k in mem ? mem[k] : null; },
    set(k, v) {
      mem[k] = v;
      if (!ok) return "blocked";
      try { localStorage.setItem(k, v); return "ok"; }
      catch (e) { if (e && (e.name === "QuotaExceededError" || e.code === 22 || e.code === 1014)) return "quota"; ok = false; return "blocked"; }
    },
    remove(k) { delete mem[k]; if (ok) { try { localStorage.removeItem(k); } catch { ok = false; } } },
  };
})();
let storageWarned = "";
function storageWarning(kind) {
  if (storageWarned === kind) return; storageWarned = kind;
  const el = document.querySelector("#storage-warning");
  el.textContent = kind === "quota"
    ? "Non riesco a salvare: lo spazio del browser per questo sito è pieno. Puoi giocare, ma i progressi andranno persi quando chiudi la pagina."
    : "Questo browser non permette di salvare i dati: puoi giocare, ma i progressi andranno persi quando chiudi la pagina.";
  const b = document.createElement("button"); b.className = "btn btn-small"; b.textContent = "OK"; b.onclick = () => el.classList.add("hidden");
  el.appendChild(b); el.classList.remove("hidden");
}
export const MODES = {
  passeggiata: { id: "passeggiata", lives: Infinity, speed: 0.65, tolerance: "alta", label: "Passeggiata" },
  avventura: { id: "avventura", lives: 5, speed: 1, tolerance: "media", label: "Avventura" },
  sfida: { id: "sfida", lives: 3, speed: 1.2, tolerance: "bassa", label: "Sfida" },
};
const LEVELS = [
  { id: 1, name: "Primi passi", kind: "Platform" },
  { id: 2, name: "Il Bruco Goloso", kind: "Serpente" },
  { id: 3, name: "La Porta dei Ricordi", kind: "Quiz" },
  { id: 4, name: "Corsa sul Lungomare", kind: "Corsa" },
  { id: 5, name: "Pattuglia Cometa", kind: "Sparatutto" },
  { id: 6, name: "La Porta dei Viaggi", kind: "Quiz" },
  { id: 7, name: "La Torre degli Interruttori", short: "La Torre", kind: "Platform" },
  { id: 8, name: "Il Bruco delle Lettere", short: "Bruco delle Lettere", kind: "Serpente" },
  { id: 9, name: "La Porta delle Passioni", short: "Porta delle Passioni", kind: "Quiz" },
  { id: 10, name: "Il Carico delle Stelle", short: "Carico delle Stelle", kind: "Sparatutto" },
  { id: 11, get name() { return `La Porta di ${state?.name || "[Nome]"}`; }, get short() { return `Porta di ${state?.name || "[Nome]"}`; }, kind: "Quiz lampo" },
  { id: 12, name: "La Corsa verso la Festa", short: "Verso la Festa", kind: "Corsa + finale" },
];
const QUIZ_IDS = [3, 6, 9, 11];
const WORLDS = 4, LAST = 12; // v0.7: Mondo 4 «Domani» (L10, L11) e finale «La Festa» (L12) sulla stessa pagina della mappa
const worldOf = id => Math.ceil(id / 3);
const WORLD_NAMES = { 1: "Le radici", 2: "L'avventura", 3: "Oggi", 4: "Domani e la Festa" };
const firstOf = w => (w - 1) * 3 + 1; // prima tappa del mondo w: il mondo si apre quando è sbloccata
const EXAMPLE_QUIZ = [ // dati fittizi dell'esempio GDD §8
  { q: "Come ti chiamavano da piccola?", right: "Giugiù", wrong: ["Lulù", "Pupa", "Titti"], comment: "Lo dice ancora la nonna!" },
  { q: "Qual è il tuo piatto preferito?", right: "Lasagne della nonna", wrong: ["Pizza margherita", "Risotto ai funghi", "Spaghetti alle vongole"], comment: "Ne mangiasti tre porzioni a Natale 2015!" },
  { q: "Vero o falso: da piccola volevi fare la pilota di mongolfiere.", right: "Vero", wrong: ["Falso", "", ""], comment: "Lo scrivesti nel tema di terza elementare." },
  { q: "Qual era il tuo gioco preferito in giardino?", right: "L'altalena", wrong: ["Nascondino", "Campana", "Le costruzioni"], comment: "" },
];

// L6 «La Porta dei Viaggi»: dati fittizi dell'esempio GDD §8 (Giulia). Il modulo cliente per queste schede non è ancora nel prototipo.
// L9 «La Porta delle Passioni»: dati fittizi dell'esempio GDD §8 (Giulia: frase tipica «Ancora cinque minuti», passione «Fotografia»).
// Formulazioni e distrattori sono default da approvare (pacchetto decisioni, sezione aggiunta v0.5).
const EXAMPLE_QUIZ3 = [
  { q: "Qual è la frase che dici sempre?", right: "Ancora cinque minuti", wrong: ["Chi va piano va sano e va lontano", "Non ci sono più le mezze stagioni", "Meglio tardi che mai"], comment: "Soprattutto la mattina!" },
  { q: "Qual è la tua grande passione?", right: "Fotografia", wrong: ["Ceramica", "Corsa", "Giardinaggio"], comment: "Le foto della torre le hai scattate tu?" },
  { q: "Completa la frase: «Ancora cinque …»", right: "minuti", wrong: ["ore", "giorni", "secondi"], comment: "" },
];
// v0.7 · L11 «La Porta di [Nome]» (GDD §2.4): le schede dell'esempio §8 sono già tutte usate da L3, L6, L9 tranne l'aneddoto libero
// («ha imparato a nuotare a 25 anni», con il commento di Marco); le altre 2 domande usano dati del modulo (età, chi regala) al posto delle
// domande d'edizione [E] non ancora scritte. Default da approvare (pacchetto decisioni, «Sezione aggiunta v0.7»).
const EXAMPLE_GIVER = "Marco";
const EXAMPLE_QUIZ4 = (name, age) => { const a = Math.max(6, Math.min(110, Math.round(+age || 40))); return [
  { q: `Vero o falso: ${name} ha imparato a nuotare a 25 anni.`, right: "Vero", wrong: ["Falso"], comment: `${EXAMPLE_GIVER}: «E adesso non esci più dall'acqua!»` },
  { q: "Quanti anni compi oggi?", right: String(a), wrong: [String(a - 1), String(a + 1), String(a + 5)], comment: "Auguri!" },
  { q: "Chi ti ha preparato questo gioco?", right: EXAMPLE_GIVER, wrong: ["Luca", "Paolo", "Andrea"], comment: "" },
]; };
// v0.7 · L12 porte delle risposte: «le più facili» (GDD §4.2), esempio §8: «Fotografia / Ceramica / Corsa»
const EXAMPLE_GATES = [
  { q: "Qual è la tua grande passione?", right: "Fotografia", wrong: ["Ceramica", "Corsa"] },
  { q: "Come ti chiamavano da piccola?", right: "Giugiù", wrong: ["Lulù", "Pupa"] },
];
// v0.7 · Festa e scrigno: dedica, firma e voucher dell'esempio GDD §8 (DATI FITTIZI). Il modulo cliente non ha ancora questi campi:
// il voucher è letto solo all'apertura dello scrigno e non compare in nessuna schermata prima (GDD §4.3).
const EXAMPLE_DEDICA = "Quarant'anni e non li dimostri, soprattutto quando dici \"ancora cinque minuti\". Questo è per te, Giugiù. Buon compleanno.";
const EXAMPLE_VOUCHER = () => ({ title: "Weekend in rifugio per due", code: "RIFUGIO-40", text: "Scegli tu le date, io porto lo zaino." });
const thisYear = new Date().getFullYear();
const EXAMPLE_QUIZ2 = age => [
  { q: "Dove torneresti domani, se potessi partire subito?", right: "Monte Baldo", wrong: ["Lago di Garda", "Cinque Terre", "Dolomiti"], comment: "Il rifugio ti aspetta!" },
  { type: "year", q: "In che anno è arrivata la laurea a Bologna?", answer: 2010, min: thisYear - age, max: thisYear, comment: "Che festa, quella sera!" },
  { type: "photo", q: "Dove è stata scattata questa foto?", caption: "«Primo campeggio» (2004)", right: "Sardegna", wrong: ["Puglia", "Sicilia", "Toscana"], comment: "" },
];

let state = load();
// v0.6 QA-PROTO-036: alla prima apertura, se la configurazione arriva da una chiave precedente (v0.4/v0.2), la si scrive subito sulla chiave v05
// (le vecchie chiavi restano in sola lettura): così l'import non si perde se i dati vecchi vengono rimossi.
if (store.get(KEY) === null && OLD_KEYS.some(k => store.get(k) !== null)) { try { save(); } catch {} }
let frames = null, headCanvas = null;
const isTouch = () => window.matchMedia("(pointer: coarse)").matches || touchSeen;
let touchSeen = false;
window.addEventListener("touchstart", () => { touchSeen = true; }, { once: true, passive: true });

function defaults() {
  return { name: "Giulia", form: "f", age: 40, mode: "avventura", body: "donna", head: null, quiz: EXAMPLE_QUIZ, progress: { stars: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0 }, unlocked: 1, cartolina4: false, finale: false, cartolina: false, cartolina2: false, cartolina3: false } };
}
function load() {
  try {
    const raw = store.get(KEY) || OLD_KEYS.map(k => store.get(k)).find(Boolean) || "{}"; // la vecchia chiave si legge soltanto, non si riscrive mai
    const s = { ...defaults(), ...JSON.parse(raw) };
    s.progress = { ...defaults().progress, ...s.progress, stars: { ...defaults().progress.stars, ...(s.progress?.stars || {}) } };
    return s;
  } catch { return defaults(); }
}
/** v0.6 QA-PROTO-037: «1 stella», non «1 stelle» (anche per l'aria-label). Mezze stelle: «1,5 stelle». */
const starsWord = n => +n === 1 ? "stella" : "stelle";
const quiz2 = () => EXAMPLE_QUIZ2(Math.max(18, Math.min(99, +state.age || 40)));
/** stelle 0–3 con mezze stelle (L6): HTML per mappa e vittoria */
function starsHTML(n, on = "★", off = "☆") {
  const full = Math.floor(n), half = n - full >= 0.5;
  return [0, 1, 2].map(i => i < full ? `<span class="on">${on}</span>` : i === full && half ? `<span class="half">★</span>` : `<span class="off">${off}</span>`).join("");
}
function save() {
  const r = store.set(KEY, JSON.stringify(state));
  if (r !== "ok") { console.info("salvataggio locale non riuscito:", r); storageWarning(r); }
}
const words = () => ({
  bravo: { f: "Brava", m: "Bravo", n: "Ottimo lavoro" }[state.form],
  giusto: { f: "Giusto! Te lo ricordavi.", m: "Giusto! Te lo ricordavi.", n: "Giusto!" }[state.form],
});

function show(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.toggle("active", s.id === id));
  document.querySelectorAll(".name-slot").forEach(n => { n.textContent = state.name || "[Nome]"; });
}

/* ------------------------------ MODALE ------------------------------ */
function modal(title, text, actions) {
  $("#modal-title").textContent = title; $("#modal-text").textContent = text;
  const box = $("#modal-actions"); box.innerHTML = "";
  actions.forEach(([label, fn, primary]) => {
    const b = document.createElement("button"); b.className = "btn" + (primary ? " btn-primary" : ""); b.textContent = label;
    b.onclick = () => { closeModal(); fn(); }; box.appendChild(b);
  });
  $("#modal").classList.remove("hidden"); box.firstChild?.focus();
}
function closeModal() { $("#modal").classList.add("hidden"); }

/* ------------------------------ CONFIGURAZIONE ------------------------------ */
let srcCanvas = null, faces = [], cropIdx = 0;
function cropCombos() { const c = []; faces.forEach((f, fi) => CROP_VARIANTS.forEach((v, vi) => c.push({ fi, vi }))); return c; }

async function refreshPreview() {
  const body = document.querySelector("input[name=body]:checked").value;
  const hp = $("#head-preview").getContext("2d"); hp.clearRect(0, 0, 160, 200);
  hp.drawImage(headCanvas || placeholderHead(), 0, 0, 160, 200);
  const fr = await buildCharacter(body, headCanvas);
  const cp = $("#char-preview").getContext("2d"); cp.clearRect(0, 0, 200, 500); cp.drawImage(fr.idle, 0, 0);
}

const REJECT_MSG = {
  FORMATO: "Formato non supportato: usa JPG, PNG o WebP.",
  TROPPO_GRANDE: "La foto supera i 15 MB.",
  ILLEGGIBILE: "Non riesco ad aprire questo file.",
  NESSUNO: "Non ho trovato un volto. Prova con una foto di fronte, con il viso ben illuminato e abbastanza grande.",
  INCERTO: "Non trovo un volto abbastanza chiaro: forse è tagliato dal bordo, coperto o poco nitido. Prova con un'altra foto, di fronte e con il viso intero.",
  PICCOLO: `Il volto è troppo piccolo nella foto (servono almeno ${QUALITY.minFacePx} pixel di larghezza; meglio ${QUALITY.goodFacePx}). Scegli una foto più ravvicinata o a risoluzione più alta.`,
  SCURA: "La foto è troppo scura: il viso non si vede bene. Scegline una con più luce.",
  STORTA: "Il viso è capovolto o molto inclinato. Scegli una foto in cui il viso è dritto.",
  RETE: "Connessione assente o instabile: non riesco a scaricare il riconoscimento del volto. Controlla la connessione e premi «Riprova». I dati che hai inserito restano.",
  MOTORE: "Il riconoscimento del volto non è partito su questo browser. Premi «Riprova»; se non funziona, prova con un altro browser.",
  ALTRO: "Qualcosa non ha funzionato durante il ritaglio. Premi «Riprova».",
};
let lastFile = null, faceWarnings = [], busy = false, preloading = null;

function applyCrop() {
  const combos = cropCombos(), c = combos[cropIdx % combos.length];
  const face = faces[c.fi], variant = CROP_VARIANTS[c.vi];
  const r = cropHead(srcCanvas, face, variant);
  headCanvas = r.canvas;
  const warns = [...(face.quality?.warnings || [])];
  const cover = ovalCoverage(srcCanvas, face, variant);
  if (cover < QUALITY.edgeWarn) warns.push("il viso è vicino al bordo della foto: nell'ovale restano zone vuote (prova «Rifai ritaglio» o una foto con più spazio attorno al viso)");
  faceWarnings = warns;
  const st = $("#face-status");
  st.className = "status " + (warns.length ? "warn" : "ok");
  st.textContent = `Volto trovato${faces.length > 1 ? ` (${c.fi + 1} di ${faces.length})` : ""} · inquadratura ${variant.label}${r.angleDeg ? ` · raddrizzata di ${r.angleDeg}°` : ""}.`
    + (warns.length ? ` Attenzione: ${warns.join("; ")}.` : "");
  $("#btn-recrop").disabled = combos.length < 2;
  window.__lastFace = { faces: faces.map(f => ({ x: Math.round(f.x), y: Math.round(f.y), w: Math.round(f.w), h: Math.round(f.h), score: +f.score.toFixed(2) })), combo: c, angle: r.angleDeg, warnings: warns, coverage: +cover.toFixed(2), light: face.quality?.light };
  return refreshPreview();
}

function showProgress(frac) {
  const pg = $("#face-progress"); if (frac === null) { pg.classList.add("hidden"); return 0; }
  pg.classList.remove("hidden"); const pct = Math.round(frac * 100);
  pg.firstElementChild.style.width = pct + "%"; pg.setAttribute("aria-valuenow", pct);
  return pct;
}
/** Precarica il riconoscimento del volto (nessuna foto coinvolta) appena le dichiarazioni sono complete — QA-PROTO-014. */
function preloadDetector(force) {
  if (preloading && !force) return preloading;
  const st = $("#face-status"), t0 = performance.now();
  const onP = f => { if (!busy) { const pct = showProgress(f); st.className = "status"; st.textContent = `Preparo il riconoscimento del volto: ${pct}% (circa 15 MB, solo la prima volta)…`; } };
  preloading = getDetector(onP).then(d => {
    showProgress(null);
    if (!busy && !headCanvas) { st.className = "status"; st.textContent = "Riconoscimento del volto pronto. Scegli una foto."; }
    window.__detectorMs = Math.round(performance.now() - t0); return d;
  }, e => {
    preloading = null; showProgress(null);
    if (!busy) {
      st.className = "status error"; st.textContent = REJECT_MSG[e.message] || REJECT_MSG.ALTRO;
      $("#btn-face-retry").classList.remove("hidden"); window.__lastFace = { error: e.message, preload: true };
    }
    throw e;
  });
  preloading.catch(() => {});
  return preloading;
}

async function onPhoto(file) {
  const st = $("#face-status");
  if (!gate().ok) { // nessuna elaborazione senza le dichiarazioni (QA-PROTO-002, 003)
    st.className = "status error"; st.textContent = gate().msg; $("#f-photo").value = ""; window.__lastFace = { error: "CONSENSO" }; return;
  }
  lastFile = file; busy = true;
  $("#btn-face-retry").classList.add("hidden");
  st.className = "status"; st.textContent = "Cerco il volto… (tutto avviene in questo browser)";
  try {
    srcCanvas = await fileToCanvas(file);
    await getDetector(f => { const pct = showProgress(f); if (f < 1) st.textContent = `Scarico il riconoscimento del volto: ${pct}% (circa 15 MB, solo la prima volta)…`; });
    showProgress(null); st.textContent = "Cerco il volto… (tutto avviene in questo browser)";
    const { faces: found, discarded } = await findFaces(srcCanvas);
    const assessed = found.map(f => ({ ...f, quality: assessFace(srcCanvas, f) }));
    faces = assessed.filter(f => !f.quality.reject);
    if (!faces.length) {
      const code = assessed[0]?.quality.reject || (discarded.small ? "PICCOLO" : discarded.lowScore ? "INCERTO" : "NESSUNO");
      headCanvas = null; srcCanvas = null; await refreshPreview(); $("#btn-recrop").disabled = true;
      st.className = "status error"; st.textContent = REJECT_MSG[code];
      window.__lastFace = { faces: [], reject: code, discarded, light: assessed[0]?.quality.light };
      return;
    }
    cropIdx = 0; await applyCrop();
  } catch (e) {
    showProgress(null);
    const code = REJECT_MSG[e?.message] ? e.message : "ALTRO";
    console.info("foto non elaborata:", code, e?.message); // errore gestito, non un errore dell'applicazione (QA-PROTO-029)
    headCanvas = null; srcCanvas = null; await refreshPreview(); $("#btn-recrop").disabled = true;
    st.className = "status error"; st.textContent = REJECT_MSG[code];
    if (["RETE", "MOTORE", "ALTRO"].includes(code)) $("#btn-face-retry").classList.remove("hidden");
    window.__lastFace = { error: code };
  } finally { busy = false; }
}

/* ---------- Dichiarazioni prima della foto (QA-PROTO-002, 003) ---------- */
function ageInfo() {
  const v = $("#f-age").value.trim();
  const ok = /^\d{1,3}$/.test(v) && +v >= 6 && +v <= 110;
  return { ok, age: ok ? +v : null, minor: ok && +v < 18, empty: v === "" };
}
function gate() {
  const a = ageInfo();
  if (!a.ok) return { ok: false, msg: "Per caricare la foto indica prima l'età compiuta (un numero intero da 6 a 110): serve a sapere se occorre la dichiarazione per i minori." };
  if (!$("#f-consent").checked) return { ok: false, msg: "Per caricare la foto spunta prima la dichiarazione sul consenso della persona ritratta." };
  if (a.minor && !$("#f-parental").checked) return { ok: false, msg: "La persona festeggiata è minorenne: per caricare la foto serve anche la dichiarazione sulla responsabilità genitoriale." };
  return { ok: true, msg: "" };
}
function discardPhoto(reason) {
  if (!headCanvas && !srcCanvas) return;
  headCanvas = null; srcCanvas = null; faces = []; lastFile = null; $("#f-photo").value = ""; $("#btn-recrop").disabled = true;
  const st = $("#face-status"); st.className = "status"; st.textContent = reason;
  window.__lastFace = { discarded: true };
  refreshPreview();
}
function updateGate(fromChange, interactive = true) {
  const a = ageInfo();
  $("#parental-row").classList.toggle("hidden", !a.minor);
  if (a.ok && !a.minor) $("#f-parental").checked = false; // età adulta valida: la dichiarazione per i minori non serve
  const g = gate();
  $("#f-photo").disabled = !g.ok; $("#photo-btn").classList.toggle("is-disabled", !g.ok);
  $("#photo-btn").setAttribute("aria-disabled", String(!g.ok));
  const cs = $("#consent-status"); cs.className = "status" + (g.ok ? " ok" : ""); cs.textContent = g.ok ? "Dichiarazioni complete: puoi caricare la foto." : g.msg;
  if (!g.ok && fromChange && a.ok) discardPhoto("Le dichiarazioni non sono più complete: ho scartato la foto e il ritaglio. Completa le dichiarazioni e carica di nuovo la foto.");
  if (g.ok && interactive) preloadDetector(); // il precaricamento parte solo quando chi configura agisce, mai per chi riceve il gioco
}

/* ---------- Validazione dei dati (QA-PROTO-006, 015, 016, 024) ---------- */
function checkName(raw) {
  const name = raw.normalize("NFC").trim().replace(/\s+/g, " ");
  const count = [...name.replace(/ /g, "")].length;
  if (!name) return { err: "Scrivi il nome da mostrare.", count };
  if (!/^[\p{L}][\p{L}\p{M} '’\-]*$/u.test(name)) return { err: "Il nome può contenere solo lettere, spazi, apostrofo e trattino, e deve iniziare con una lettera.", count };
  if (count < 2) return { err: "Il nome deve avere almeno 2 caratteri.", count };
  if (count > 16) return { err: `Il nome è troppo lungo: ${count} caratteri (spazi esclusi), il massimo è 16. Usa un soprannome o una forma più breve: non lo accorciamo noi.`, count };
  return { name, count };
}
function updateNameCounter() {
  const r = checkName($("#f-name").value), el = $("#name-count");
  el.textContent = `${r.count}/16 caratteri (spazi esclusi)`;
  el.classList.toggle("over", r.count > 16); $("#f-name").classList.toggle("invalid", r.count > 16);
}
const normAns = t => t.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("it");

function renderQuizEditor() {
  const box = $("#quiz-editor"); box.innerHTML = "";
  state.quiz.forEach((q, i) => {
    const d = document.createElement("div"); d.className = "quiz-item";
    d.innerHTML = `<h3>Domanda ${i + 1}</h3>
      <div class="row">
        <label class="field wide">Domanda <input type="text" maxlength="120" data-i="${i}" data-f="q"></label>
        <label class="field">Risposta giusta <input type="text" maxlength="40" data-i="${i}" data-f="right"></label>
        <label class="field">Sbagliata 1 <input type="text" maxlength="40" data-i="${i}" data-f="w0"></label>
        <label class="field">Sbagliata 2 <input type="text" maxlength="40" data-i="${i}" data-f="w1"></label>
        <label class="field">Sbagliata 3 <input type="text" maxlength="40" data-i="${i}" data-f="w2"></label>
        <label class="field wide">Commento di chi regala (facoltativo) <input type="text" maxlength="120" data-i="${i}" data-f="comment"></label>
      </div>`;
    box.appendChild(d);
    d.querySelectorAll("input").forEach(inp => {
      const f = inp.dataset.f; inp.value = f[0] === "w" && f.length === 2 ? (q.wrong[+f[1]] || "") : (q[f] || "");
    });
  });
}
function readQuizEditor() {
  return state.quiz.map((_, i) => {
    const v = f => document.querySelector(`#quiz-editor input[data-i="${i}"][data-f="${f}"]`).value;
    return { q: v("q"), right: v("right"), wrong: [v("w0"), v("w1"), v("w2")], comment: v("comment") };
  });
}

async function initSetup() {
  $("#f-name").value = state.name; $("#f-form").value = state.form; $("#f-age").value = state.age ?? ""; $("#f-mode").value = state.mode;
  document.querySelector(`input[name=body][value=${state.body}]`).checked = true;
  if (state.head) {
    headCanvas = await dataURLToCanvas(state.head);
    // dichiarazioni già rese da chi ha creato il gioco: si ripristinano con la data (non è una casella preimpostata)
    if (state.consent?.at) { $("#f-consent").checked = true; $("#f-parental").checked = !!state.consent.parental; }
    $("#face-status").textContent = "Testa già ritagliata in precedenza (la foto originale non è stata conservata)."
      + (state.consent?.at ? ` Dichiarazioni rese il ${new Date(state.consent.at).toLocaleDateString("it-IT")}.` : "");
  }
  renderQuizEditor(); refreshPreview(); updateNameCounter(); updateGate(false, false);
  $("#f-photo").addEventListener("change", e => { const f = e.target.files[0]; if (f) onPhoto(f); });
  $("#f-photo").addEventListener("click", e => { if (!gate().ok) { e.preventDefault(); updateGate(false); } });
  $("#f-consent").addEventListener("change", () => updateGate(true));
  $("#f-parental").addEventListener("change", () => updateGate(true));
  $("#f-age").addEventListener("input", () => updateGate(false));
  $("#f-name").addEventListener("input", updateNameCounter);
  $("#btn-face-retry").addEventListener("click", () => { $("#btn-face-retry").classList.add("hidden"); if (lastFile) onPhoto(lastFile); else preloadDetector(true); });
  document.querySelectorAll("input[name=body]").forEach(r => r.addEventListener("change", refreshPreview));
  $("#btn-recrop").addEventListener("click", () => { if (!srcCanvas) return; cropIdx++; applyCrop(); });
  $("#f-age").addEventListener("change", () => { // modalità preselezionata dalla fascia (GDD §3.1), solo con un'età valida
    updateGate(true);
    const a = ageInfo(); if (a.ok) $("#f-mode").value = a.age < 9 || a.age >= 65 ? "passeggiata" : "avventura";
  });
  $("#btn-reset").addEventListener("click", () => modal("Cancellare tutto?", "Nome, testa ritagliata, domande e progressi salvati in questo browser verranno eliminati.", [
    ["Cancella", () => { store.remove(KEY); store.remove(KEY + "-dpad"); history.replaceState(null, "", location.pathname); location.reload(); }, true], ["Annulla", () => {}],
  ]));
  $("#setup-form").addEventListener("submit", async e => {
    e.preventDefault();
    const err = $("#setup-error"); err.textContent = "";
    const fail = (msg, el) => { err.textContent = msg; el?.focus(); };
    const nr = checkName($("#f-name").value);
    if (nr.err) return fail(nr.err, $("#f-name"));
    const name = nr.name; $("#f-name").value = name;
    const a = ageInfo();
    if (!a.ok) return fail("L'età compiuta deve essere un numero intero da 6 a 110.", $("#f-age"));
    const g = gate();
    if (!g.ok) return fail(g.msg, a.minor && !$("#f-parental").checked ? $("#f-parental") : $("#f-consent"));
    if (!headCanvas) return fail("Carica una foto con un volto riconoscibile.");
    const quiz = readQuizEditor();
    if (quiz.filter(q => q.q.trim() && q.right.trim() && q.wrong.some(w => w.trim())).length < 3) return fail("Servono almeno 3 domande complete (domanda, risposta giusta e almeno una sbagliata).");
    for (let i = 0; i < quiz.length; i++) { // risposte tutte diverse (QA-PROTO-015)
      const answers = [quiz[i].right, ...quiz[i].wrong].map(normAns).filter(Boolean);
      const dup = answers.find((t, k) => answers.indexOf(t) !== k);
      if (dup) return fail(`Domanda ${i + 1}: due risposte sono uguali («${dup}»). Ogni risposta deve essere diversa dalle altre.`, document.querySelector(`#quiz-editor input[data-i="${i}"][data-f="right"]`));
    }
    const commit = async resetProgress => {
      const keepDate = state.consent?.at && !srcCanvas; // stessa testa di prima: resta la data della dichiarazione
      Object.assign(state, { name, form: $("#f-form").value, age: a.age, mode: $("#f-mode").value, body: document.querySelector("input[name=body]:checked").value,
        head: headToDataURL(headCanvas), quiz, configured: true, consent: { at: keepDate ? state.consent.at : new Date().toISOString(), parental: a.minor } });
      if (resetProgress) state.progress = defaults().progress;
      save();
      srcCanvas = null; faces = []; lastFile = null; $("#f-photo").value = ""; // la foto originale non viene conservata: resta solo la testa ritagliata
      frames = await buildCharacter(state.body, headCanvas);
      openMap();
    };
    const pr = state.progress, hasProgress = pr.unlocked > 1 || Object.values(pr.stars).some(v => v > 0) || pr.cartolina || pr.cartolina2 || pr.cartolina3;
    if (state.configured && state.name !== name && hasProgress) { // QA-PROTO-025: niente azzeramento silenzioso
      modal("Hai cambiato il nome", `Da «${state.name}» a «${name}». Vuoi tenere i progressi già fatti (stelle, tappe sbloccate, cartolina) o ripartire da zero?`, [
        ["Tieni i progressi", () => commit(false), true], ["Riparti da zero", () => commit(true)], ["Annulla", () => {}],
      ]);
      return;
    }
    commit(false);
  });
}

/* ------------------------------ MAPPA ------------------------------ */
// v0.4: la mappa ha una pagina per mondo; il collegamento in alto a destra del Mondo 1 porta al Mondo 2 (e viceversa).
const NODE_POS = { 1: [190, 430], 2: [440, 250], 3: [690, 400], 4: [270, 420], 5: [500, 240], 6: [720, 400], 7: [210, 440], 8: [500, 215], 9: [790, 440], 10: [230, 420], 11: [470, 230], 12: [760, 430] };
// collegamenti: «next» in alto a destra verso il mondo successivo, «prev» in basso a sinistra verso il precedente (v0.5: anche Mondo 3 → Mondo 4 non incluso)
const LINK_POS = { next: [890, 200], prev: [110, 470] };
let mapWorld = 1;
function polaroid(x, y, rot, got, label, colA, colB) {
  return `<g transform="translate(${x} ${y}) rotate(${rot + 3})"><rect width="120" height="140" fill="#E9E1D2" stroke="#fff" stroke-width="2" filter="url(#sh)"/></g>
    <g class="pola" filter="url(#sh)" transform="translate(${x} ${y}) rotate(${rot})">
      <rect width="120" height="140" fill="#fff"/><rect x="10" y="10" width="100" height="95" fill="${got ? colA : "#e9e1d2"}"/>
      ${got ? `<circle cx="80" cy="35" r="12" fill="#E0A526"/><path d="M10 105 L45 60 L80 105Z" fill="${colB}"/>` : '<text x="60" y="64" text-anchor="middle" font-size="40" fill="#6B5E55">?</text>'}
      <text x="60" y="128" text-anchor="middle" font-family="Atkinson Hyperlegible" font-weight="700" font-size="16" fill="#2B2320">${label}</text>
      <rect x="40" y="-8" width="40" height="16" fill="#E0A526" opacity=".7"/></g>`;
}
// v0.9: fibre della carta della mappa (64×64, 12 tratti chiari + 8 scuri, seme fisso)
const MAP_FIB = (() => { let r = 23; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647); let o = "";
  for (let i = 0; i < 20; i++) { const x = rnd() * 64, y = rnd() * 64, a = rnd() * Math.PI, l = 4 + rnd() * 8, lt = i < 12;
    o += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}" stroke="${lt ? "#FFFDF7" : "#7a6a5a"}" stroke-opacity="${lt ? .5 : .25}" stroke-width="1"/>`; }
  return o; })();
// v0.9: tutte le fasce di terreno con ombra doppia; ombra del tratteggio (2,4); copia di spessore (0,4) sotto tende, case, torri e pianeta; velo di fibre
function rilievoMappa(svg) {
  const NS = "http://www.w3.org/2000/svg";
  svg.querySelectorAll('path[stroke-width="4"]').forEach(el => { if (/^M20 /.test(el.getAttribute("d") || "") && !el.hasAttribute("filter")) el.setAttribute("filter", "url(#sh)"); });
  svg.querySelectorAll('path[stroke-dasharray="14 12"]').forEach(el => { const c = el.cloneNode(); c.setAttribute("transform", "translate(2 4)"); c.setAttribute("stroke", "rgba(43,35,32,.18)"); el.before(c); });
  svg.querySelectorAll('g[filter="url(#sh)"]:not(.pola)').forEach(el => { const c = el.cloneNode(true); c.removeAttribute("filter"); c.setAttribute("class", "thk"); c.setAttribute("transform", `translate(0 4) ${el.getAttribute("transform") || ""}`); el.before(c); });
  const f = document.createElementNS(NS, "rect"); for (const [k, v] of Object.entries({ x: 20, y: 20, width: 960, height: 560, rx: 10, fill: "url(#fib)", opacity: ".5", "pointer-events": "none" })) f.setAttribute(k, v); svg.appendChild(f);
}
function drawMapSVG() {
  const p = a => `${NODE_POS[a][0]},${NODE_POS[a][1]}`, q = a => `${LINK_POS[a][0]},${LINK_POS[a][1]}`;
  // v0.9 «rilievo a strati» (rilievo-3d-v0.8.md §5.1): ombra doppia (contatto netto + portata morbida), spessore del foglio, fibre
  const frame = `<defs><filter id="sh" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow in="SourceGraphic" dx="1" dy="3" stdDeviation="0" flood-color="#2B2320" flood-opacity=".30" result="c"/><feDropShadow in="SourceGraphic" dx="3" dy="9" stdDeviation="4" flood-color="#2B2320" flood-opacity=".20" result="p"/><feMerge><feMergeNode in="p"/><feMergeNode in="c"/></feMerge></filter>
    <pattern id="fib" width="64" height="64" patternUnits="userSpaceOnUse">${MAP_FIB}</pattern></defs>
    <rect x="20" y="26" width="960" height="560" rx="10" fill="#DBDAD5"/>
    <rect x="20" y="20" width="960" height="560" rx="10" fill="#FFFDF7" filter="url(#sh)"/>
    <rect x="20" y="20" width="960" height="560" rx="10" fill="none" stroke="#C8553D" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>`;
  if (mapWorld === 1) {
    $("#map-svg").innerHTML = `${frame}
    <path d="M20 520 Q200 440 380 500 T760 470 T980 450 V580 H20Z" fill="#6B9A7A" stroke="#fff" stroke-width="4" filter="url(#sh)"/>
    <path d="M20 560 Q260 500 520 545 T980 520 V580 H20Z" fill="#5c8a69" stroke="#fff" stroke-width="4"/>
    <g filter="url(#sh)" transform="translate(70 300)">
      <rect x="0" y="40" width="90" height="70" fill="#e7c9a9" stroke="#fff" stroke-width="4"/>
      <path d="M-10 44 L45 0 L100 44Z" fill="#C8553D" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
      <rect x="34" y="70" width="22" height="40" fill="#3F7CAC" stroke="#fff" stroke-width="3"/>
    </g>
    ${polaroid(560, 90, -6, state.progress.cartolina, "Cartolina 1", "#3F7CAC", "#6B9A7A")}
    <path d="M820 470 Q900 440 980 455 V580 H820Z" fill="#7fb0cf" stroke="#fff" stroke-width="4"/>
    <text x="60" y="80" font-family="Fraunces" font-weight="700" font-size="34" fill="#2B2320">Mondo 1 · Le radici</text>
    <path d="M${p(1)} C 300 420, 330 260, ${p(2)} S 600 420, ${p(3)} S 820 220, ${q("next")}" fill="none" stroke="#2B2320" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round"/>`;
  } else if (mapWorld === 2) {
    $("#map-svg").innerHTML = `${frame}
    <path d="M20 470 Q250 430 500 465 T980 450 V580 H20Z" fill="#7fb0cf" stroke="#fff" stroke-width="4" filter="url(#sh)"/>
    <path d="M20 520 Q300 490 560 520 T980 505 V580 H20Z" fill="#3F7CAC" stroke="#fff" stroke-width="4"/>
    <path d="M20 556 Q300 540 600 556 T980 548 V580 H20Z" fill="#e3c48d" stroke="#fff" stroke-width="4"/>
    <g filter="url(#sh)" transform="translate(860 300)">
      <path d="M-26 170 L-16 20 L16 20 L26 170Z" fill="#fff" stroke="#2B2320" stroke-width="2"/>
      <path d="M-23 130 L-21 100 L21 100 L23 130Z M-19 70 L-17 45 L17 45 L19 70Z" fill="#C8553D"/>
      <rect x="-14" y="-6" width="28" height="26" fill="#E0A526" stroke="#fff" stroke-width="3"/><path d="M-20 -6 L0 -26 L20 -6Z" fill="#C8553D" stroke="#fff" stroke-width="3"/>
    </g>
    <g transform="translate(560 70)" fill="#E0A526" stroke="#2B2320" stroke-width="2">
      <path d="M0 -14 L4 -4 L14 -4 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -4 L-4 -4Z"/><path transform="translate(60 30) scale(.7)" d="M0 -14 L4 -4 L14 -4 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -4 L-4 -4Z"/>
    </g>
    ${polaroid(620, 110, 5, state.progress.cartolina2, "Cartolina 2", "#7fb0cf", "#3F7CAC")}
    <text x="60" y="80" font-family="Fraunces" font-weight="700" font-size="34" fill="#2B2320">Mondo 2 · L'avventura</text>
    <path d="M${q("prev")} C 180 450, 220 430, ${p(4)} C 340 400, 380 250, ${p(5)} S 640 420, ${p(6)} S 830 230, ${q("next")}" fill="none" stroke="#2B2320" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round"/>`;
  } else if (mapWorld === 3) { // v0.5 Mondo 3 «Oggi»: città di oggi, torre con l'orologio, finestre accese (grafica segnaposto nello stile «Album di Carta»)
    $("#map-svg").innerHTML = `${frame}
    <path d="M20 500 Q260 460 520 495 T980 470 V580 H20Z" fill="#c9b8d6" stroke="#fff" stroke-width="4" filter="url(#sh)"/>
    <path d="M20 545 Q300 515 560 540 T980 525 V580 H20Z" fill="#6B9A7A" stroke="#fff" stroke-width="4"/>
    <g filter="url(#sh)" transform="translate(915 300)">
      <rect x="-30" y="0" width="60" height="210" fill="#e7c9a9" stroke="#fff" stroke-width="4"/>
      <path d="M-38 4 L0 -40 L38 4Z" fill="#C8553D" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="0" cy="30" r="16" fill="#FFFDF7" stroke="#2B2320" stroke-width="2"/><path d="M0 30 V20 M0 30 H8" stroke="#2B2320" stroke-width="2"/>
      <rect x="-14" y="70" width="28" height="12" fill="#C8553D"/><rect x="-14" y="110" width="28" height="12" fill="#6B9A7A"/><rect x="-14" y="150" width="28" height="12" fill="#C8553D"/>
    </g>
    <g filter="url(#sh)" transform="translate(70 330)">
      <rect x="0" y="30" width="70" height="90" fill="#3F7CAC" stroke="#fff" stroke-width="4"/><rect x="14" y="48" width="16" height="16" fill="#E0A526"/><rect x="40" y="48" width="16" height="16" fill="#E0A526"/><rect x="14" y="80" width="16" height="16" fill="#FFFDF7"/>
      <rect x="80" y="60" width="60" height="60" fill="#e7c9a9" stroke="#fff" stroke-width="4"/><rect x="96" y="76" width="14" height="14" fill="#E0A526"/>
    </g>
    ${polaroid(640, 80, -4, state.progress.cartolina3, "Cartolina 3", "#c9b8d6", "#C8553D")}
    <text x="60" y="80" font-family="Fraunces" font-weight="700" font-size="34" fill="#2B2320">Mondo 3 · Oggi</text>
    <path d="M${q("prev")} C 150 460, 180 450, ${p(7)} C 330 400, 380 230, ${p(8)} S 680 440, ${p(9)} S 830 230, ${q("next")}" fill="none" stroke="#2B2320" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round"/>`;
  } else { // v0.7 Mondo 4 «Domani» + finale «La Festa»: cielo notturno di carta, pianeti, poi il tendone della Festa (grafica segnaposto «Album di Carta»)
    $("#map-svg").innerHTML = `${frame}
    <path d="M20 120 H980 V330 Q700 300 500 330 T20 320Z" fill="#2A5475" stroke="#fff" stroke-width="4" filter="url(#sh)"/>
    <g fill="#FFFDF7" stroke="#2B2320" stroke-width="1.5">${[[120, 160], [260, 200], [380, 150], [600, 190], [700, 140], [860, 180]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 -9 L3 -3 L9 -3 L4 2 L6 8 L0 4 L-6 8 L-4 2 L-9 -3 L-3 -3Z"/>`).join("")}</g>
    <g filter="url(#sh)"><circle cx="330" cy="250" r="34" fill="#F2B8A0" stroke="#fff" stroke-width="4"/><ellipse cx="330" cy="250" rx="56" ry="12" fill="none" stroke="#E0A526" stroke-width="5"/></g>
    <path d="M20 500 Q260 460 520 495 T980 470 V580 H20Z" fill="#6B9A7A" stroke="#fff" stroke-width="4" filter="url(#sh)"/>
    <g filter="url(#sh)" transform="translate(860 330)">
      <path d="M-80 120 L0 0 L80 120Z" fill="#C8553D" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
      <path d="M-30 120 L0 60 L30 120Z" fill="#FFFDF7" stroke="#2B2320" stroke-width="2"/>
      <path d="M0 0 V-24 L22 -16 L0 -8" fill="#E0A526" stroke="#2B2320" stroke-width="2"/>
      <rect x="-56" y="-6" width="40" height="34" fill="#E0A526" stroke="#2B2320" stroke-width="2" transform="rotate(-8)"/><path d="M-36 -6 V28 M-56 10 H-16" stroke="#C8553D" stroke-width="5" transform="rotate(-8)"/>
    </g>
    ${polaroid(600, 330, 4, state.progress.cartolina4, "Cartolina 4", "#2A5475", "#E0A526")}
    <text x="60" y="80" font-family="Fraunces" font-weight="700" font-size="34" fill="#2B2320">Mondo 4 · Domani → La Festa</text>
    <path d="M${q("prev")} C 150 460, 180 450, ${p(10)} C 330 400, 380 230, ${p(11)} S 640 440, ${p(12)}" fill="none" stroke="#2B2320" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round"/>`;
  }
  rilievoMappa($("#map-svg"));
  const cap = $("#map-caption-text");
  cap.innerHTML = `Mondo ${mapWorld} · <strong>${WORLD_NAMES[mapWorld]}</strong> — tocca una tappa sbloccata per giocare.`;
  cap.dataset.full = cap.innerHTML;
  $("#btn-world-prev").disabled = mapWorld === 1;
  $("#btn-world-next").disabled = !worldOpen(mapWorld + 1);
}
const worldOpen = w => w >= 1 && w <= WORLDS && state.progress.unlocked >= firstOf(w);
function setWorld(w) { if (!worldOpen(w)) return; mapWorld = w; drawMapSVG(); layoutMap(); }
$("#btn-world-prev").addEventListener("click", () => setWorld(mapWorld - 1));
$("#btn-world-next").addEventListener("click", () => setWorld(mapWorld + 1));
function layoutMap() {
  const wrap = $(".map-wrap"), w = wrap.clientWidth, h = wrap.clientHeight, s = Math.min(w / 1000, h / 600);
  const ox = (w - 1000 * s) / 2, oy = (h - 600 * s) / 2;
  const nodes = $("#map-nodes"); nodes.innerHTML = "";
  const pr = state.progress;
  const at = (el, [x, y]) => { el.style.left = ox + x * s + "px"; el.style.top = oy + y * s + "px"; };
  LEVELS.filter(L => worldOf(L.id) === mapWorld).forEach(L => {
    const b = document.createElement("button");
    const locked = L.id > pr.unlocked, stars = pr.stars[L.id] || 0;
    b.className = "node" + (locked ? " locked" : stars ? " done" : "");
    at(b, NODE_POS[L.id]);
    b.innerHTML = `${locked ? "🔒" : L.id}<span class="lbl"></span>${locked ? "" : `<span class="st" aria-label="${fmtStars(stars)} ${starsWord(stars)} su 3">${starsHTML(stars)}</span>`}`;
    b.querySelector(".lbl").textContent = `${L.name}`;
    b.setAttribute("aria-label", `Livello ${L.id}: ${L.name} (${L.kind})${locked ? ", bloccato" : `, ${fmtStars(stars)} ${starsWord(stars)}`}`);
    b.dataset.level = L.id;
    if (!locked) b.addEventListener("click", () => startLevel(L.id)); else b.disabled = true;
    nodes.appendChild(b);
  });
  // collegamenti tra i mondi sulla mappa. v0.5 QA-PROTO-034: in verticale la mappa è troppo piccola per ospitarli senza coprire
  // le tappe (es. «◀ Mondo 1» sulla tappa 4): lì si usano solo i pulsanti della didascalia in basso, con il nome del mondo.
  const portrait = w < h;
  $("#screen-map").classList.toggle("map-portrait", portrait);
  if (portrait) nodes.querySelectorAll(".node[data-level]").forEach(b => {
    const l = document.createElement("span"); l.className = "lbl-free"; l.setAttribute("aria-hidden", "true");
    l.textContent = LEVELS[b.dataset.level - 1].short || b.querySelector(".lbl").textContent; /* v0.5: nomi brevi in verticale per i titoli lunghi del Mondo 3 */ l.style.left = b.style.left; l.style.top = parseFloat(b.style.top) + 34 + "px";
    nodes.insertBefore(l, nodes.firstChild);
  });
  const prevB = $("#btn-world-prev"), nextB = $("#btn-world-next");
  prevB.classList.toggle("world-name", portrait); nextB.classList.toggle("world-name", portrait);
  prevB.innerHTML = portrait && mapWorld > 1 ? `◀ Mondo ${mapWorld - 1}` : "◀";
  nextB.innerHTML = portrait && !nextB.disabled ? `Mondo ${mapWorld + 1} ▶` : "▶";
  prevB.setAttribute("aria-label", mapWorld > 1 ? `Torna al Mondo ${mapWorld - 1}` : "Mondo precedente");
  nextB.setAttribute("aria-label", !nextB.disabled ? `Vai al Mondo ${mapWorld + 1}` : "Mondo successivo (bloccato)");
  const capT = $("#map-caption-text"), full = capT.dataset.full || capT.innerHTML;
  capT.innerHTML = portrait ? full.replace(/ — tocca una tappa sbloccata per giocare\./, "") : full;
  const link = (pos, label, aria, enabled, onClick, id) => {
    if (portrait) return;
    const b = document.createElement("button"); b.className = "node world-link" + (enabled ? "" : " locked"); b.id = id;
    at(b, pos); b.innerHTML = label; b.setAttribute("aria-label", aria);
    if (enabled) b.addEventListener("click", onClick); else b.disabled = true;
    nodes.appendChild(b);
  };
  const nw = mapWorld + 1, pw = mapWorld - 1;
  if (pw >= 1) link(LINK_POS.prev, `◀<br>Mondo ${pw}`, `Torna al Mondo ${pw}, ${WORLD_NAMES[pw]}`, true, () => setWorld(pw), `link-world-${pw}`);
  if (nw <= WORLDS) link(LINK_POS.next, worldOpen(nw) ? `Mondo ${nw}<br>▶` : `🔒<br>Mondo ${nw}`, worldOpen(nw) ? `Vai al Mondo ${nw}, ${WORLD_NAMES[nw]}` : `Mondo ${nw}, si apre con ${LEVELS[firstOf(nw) - 2].name}`, worldOpen(nw), () => setWorld(nw), `link-world-${nw}`);
  // segnaposto con la testa del festeggiato sulla tappa attuale (≥ 40 px); senza ombra né bordo (QA-PROTO-031)
  const cur = Math.min(pr.unlocked, LAST);
  if (worldOf(cur) === mapWorld) {
    const [px, py] = NODE_POS[cur];
    const pin = document.createElement("img"); pin.className = "pin"; pin.alt = ""; pin.src = state.head;
    pin.style.left = ox + px * s + "px"; pin.style.top = oy + py * s - 30 + "px";
    nodes.appendChild(pin);
  }
  $("#btn-gift").classList.toggle("hidden", !(pr.finale && mapWorld === WORLDS)); // v0.7: «Il tuo regalo» sempre consultabile dopo il finale (GDD §1.3 passo 11)
  $("#stars-total").textContent = fmtStars(Object.values(pr.stars).reduce((a, b) => a + (+b || 0), 0));
}
/* La mappa parte sotto l'intestazione, che su schermi stretti va su due righe (QA-PROTO-001) */
function fitMapToHud() {
  const hudB = $("#screen-map .hud-top").getBoundingClientRect().bottom;
  $(".map-wrap").style.top = Math.round(hudB + 8) + "px";
}
function openMap(world) {
  leaveLevelHistory();
  const w = typeof world === "number" ? world : lastPlayed ? worldOf(lastPlayed) : worldOf(Math.min(state.progress.unlocked, LAST));
  mapWorld = worldOpen(w) ? w : 1;
  setHash("#mappa");
  show("screen-map"); drawMapSVG(); fitMapToHud(); requestAnimationFrame(() => { fitMapToHud(); layoutMap(); });
}
let lastPlayed = 0;
let rotateDismissed = false, resizeT = 0, lastPortrait = window.innerHeight > window.innerWidth;
window.addEventListener("resize", () => {
  if ($("#screen-map").classList.contains("active")) { fitMapToHud(); layoutMap(); }
  if (level) level.resize();
  updateRotateHint();
  clearTimeout(resizeT); resizeT = setTimeout(checkOrientationChange, 350);
});
/* Rotazione a metà livello (QA-PROTO-013) */
function updateRotateHint() {
  const portrait = window.innerHeight > window.innerWidth;
  // v0.6 CD mod. 23: L5 in orizzontale invita a ruotare in verticale (il campo di L5 è alto e stretto)
  const wantLandscape = [1, 4, 7, 12].includes(levelId) && portrait, wantPortrait = (levelId === 5 || levelId === 10) && !portrait; // v0.7: L10 come L5, L12 come L4 (default D6)
  $("#rotate-text").textContent = wantPortrait ? "Ruota il telefono in verticale per giocare meglio" : "Ruota il telefono in orizzontale per giocare meglio";
  $("#rotate-hint").classList.toggle("hidden", !((wantLandscape || wantPortrait) && isTouch() && !rotateDismissed));
}
function checkOrientationChange() {
  const portrait = window.innerHeight > window.innerWidth;
  if (portrait === lastPortrait) return; lastPortrait = portrait;
  if (levelId === 2 && level?.gridMismatch?.() && !paused && $("#modal").classList.contains("hidden")) {
    paused = true;
    modal("Hai ruotato lo schermo", "Il campo del Bruco era stato preparato per l'altro orientamento. Vuoi ricominciare il livello con un campo adatto allo schermo?", [
      ["Ricomincia il livello", () => { stopLevel(); startLevel(2); }, true], ["Continua così", () => { paused = false; }],
    ]);
  }
}
$("#btn-edit").addEventListener("click", () => { setHash("#configura"); show("screen-setup"); });

/* ---------- Cronologia del browser (QA-PROTO-011, 028) ---------- */
let ignorePop = 0, levelEntry = false; // levelEntry: c'è una voce «#livello-N» aggiunta da noi in cima alla cronologia
function setHash(h) { if (location.hash !== h) history.replaceState(null, "", h); }
function leaveLevelHistory() { if (levelEntry) { levelEntry = false; ignorePop++; history.back(); } }
window.addEventListener("popstate", () => {
  if (ignorePop) { ignorePop--; return; }
  if (levelId) { // Indietro durante un livello: apre la pausa; un secondo Indietro con la pausa aperta torna alla mappa
    const pauseOpen = paused && !$("#modal").classList.contains("hidden") && $("#modal-title").textContent === "Pausa";
    if (pauseOpen) { levelEntry = false; stopLevel(); openMap(); return; }
    history.pushState(null, "", `#livello-${levelId}`);
    if ($("#modal").classList.contains("hidden")) pause();
    return;
  }
  if ($("#screen-win").classList.contains("active")) openMap();
});


/* ------------------------------ LIVELLI ------------------------------ */
let level = null, levelId = 0, paused = false, raf = 0, last = 0, quiz = null;
/* HUD. v0.6 (validazione CD, modifiche 20 e 21): con `rich` i glifi ♥ e ◆ diventano icone SVG da 18 px (contorno ink 2 px) e un valore
 * {text, bar} nella striscia centrale diventa una barra di avanzamento 160×14 px con etichetta accessibile. Senza `rich` resta solo testo. */
const HUD_ICON = {
  "♥": `<svg class="hud-ico" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false"><path d="M9 15.6C3 11 1.8 7.4 3.4 5c1.6-2.2 4.4-1.8 5.6.6 1.2-2.4 4-2.8 5.6-.6 1.6 2.4.4 6-5.6 10.6z" fill="#C8553D" stroke="#2B2320" stroke-width="2" stroke-linejoin="round"/></svg>`,
  "◆": `<svg class="hud-ico" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false"><path d="M9 1.8 16 9 9 16.2 2 9z" fill="#BFE3CF" stroke="#2B2320" stroke-width="2" stroke-linejoin="round"/></svg>`,
};
const hudEsc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const hudCache = { l: null, m: null };
function hudLeft(l, rich) {
  const key = (rich ? "R" : "T") + l; if (hudCache.l === key) return; hudCache.l = key;
  const el = $("#hud-left");
  if (!rich) { el.removeAttribute("role"); el.removeAttribute("aria-label"); el.textContent = l; return; }
  el.innerHTML = [...l].map(c => HUD_ICON[c] || hudEsc(c)).join("");
  el.setAttribute("role", "img");
  el.setAttribute("aria-label", l.replace(/◆ /g, "Scudo ").replace(/♥/g, "Vite").replace(/Scudo (◆+)/, (_, d) => "Scudo " + d.length));
}
function hudMid(m, rich) {
  const bar = rich && typeof m === "object" ? m : null, txt = bar ? (bar.text || "") : String(m);
  const key = (bar ? "B" + bar.bar + "|" : "T") + txt; if (hudCache.m === key) return; hudCache.m = key;
  const el = $("#hud-mid");
  if (!bar) { el.removeAttribute("role"); el.removeAttribute("aria-label"); el.textContent = txt; return; }
  const p = Math.max(0, Math.min(100, Math.round(bar.bar)));
  el.removeAttribute("role"); el.removeAttribute("aria-label");
  el.innerHTML = `${txt ? `<span class="hud-txt">${hudEsc(txt)}</span>` : ""}<span class="faro-bar" role="progressbar" aria-label="${hudEsc(bar.label)} ${p}%" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}"><i style="width:${p}%"></i><b style="left:${p}%"></b></span>`;
}
function hud(l, m, rich = false) { hudLeft(l, rich); hudMid(m, rich); }
function bindTouch(id, cb) {
  const pad = $("#" + id); pad.classList.toggle("hidden", !isTouch());
  pad.querySelectorAll("[data-k]").forEach(b => {
    b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add("on"); cb(b.dataset.k, true); };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { b.classList.remove("on"); cb(b.dataset.k, false); };
    b.oncontextmenu = e => e.preventDefault();
  });
}
function bindDpad(id, cb, onToggle = () => {}) {
  const pad = $("#" + id); pad.classList.toggle("hidden", !isTouch());
  const dp = pad.querySelector(".dpad"), tg = $("#btn-dpad-toggle");
  const setDp = on => { dp.classList.toggle("hidden", !on); tg.textContent = on ? "Croce: sì" : "Croce: no"; store.set(KEY + "-dpad", on ? "1" : "0"); onToggle(isTouch() && on); };
  setDp(store.get(KEY + "-dpad") === "1"); // predefinito: scorrimento del dito; croce a schermo come opzione (GDD §2.1)
  tg.onclick = () => setDp(dp.classList.contains("hidden"));
  pad.querySelectorAll("[data-d]").forEach(b => { b.onpointerdown = e => { e.preventDefault(); b.classList.add("on"); cb(b.dataset.d); }; b.onpointerup = b.onpointercancel = () => b.classList.remove("on"); });
}

function levelApi() {
  return {
    canvas: $("#game"), frames, head: headCanvas, name: state.name, age: state.age, gates: EXAMPLE_GATES, mode: MODES[state.mode], words: words(), questions: state.quiz,
    hud, bindTouch, bindDpad, isTouch, isPaused: () => paused,
    resume: () => { paused = false; },
    win: stats => { const id = levelId, lv = level; setTimeout(() => { if (levelId === id && level === lv) finishLevel(stats); }, stats.stars !== undefined && !QUIZ_IDS.includes(levelId) ? 400 : 0); },
    defeat: (n, restart) => {
      paused = true;
      const acts = [["Riprova", restart, true]];
      if (n >= 3 && state.mode !== "passeggiata") acts.push(["Prosegui comunque", () => { paused = false; level.skipWin(); }]);
      acts.push(["Torna alla mappa", exitLevel]);
      const again = levelId === 10 ? "Si riparte dal campo di asteroidi (le capsule in salvo restano) o dall'inizio della cometa." : levelId === 12 ? "Si riparte dall'ingresso del mondo in corso." : levelId === 5 ? "Si riparte dall'inizio dell'ondata." : levelId === 8 ? "Le lettere già composte restano." : levelId === 7 ? (state.mode === "sfida" ? "Si riparte dal pianerottolo del 6° piano, se l'hai raggiunto, altrimenti dal piano terra." : "Si riparte dall'ultimo pianerottolo raggiunto.") : state.mode === "sfida" && levelId !== 4 ? "Si riparte dall'inizio del livello." : "Si riparte dall'ultima girandola raggiunta.";
      modal(levelId === 5 || levelId === 10 ? "Ops, scudo esaurito!" : "Ops, vite finite!", n >= 3 ? "Questo livello è un osso duro. Vuoi andare avanti lo stesso? Potrai tornare a giocarlo quando vuoi." : again, acts);
    },
  };
}

async function startLevel(id) {
  if (!frames) frames = await buildCharacter(state.body, headCanvas);
  levelId = id; paused = false; lastPlayed = id;
  if (levelEntry) history.replaceState(null, "", `#livello-${id}`); else { history.pushState(null, "", `#livello-${id}`); levelEntry = true; }
  if (QUIZ_IDS.includes(id)) {
    show("screen-quiz");
    const extra = id === 6 ? { questions: quiz2(), title: "La Porta dei Viaggi", fixedOrder: true } : id === 9 ? { questions: EXAMPLE_QUIZ3, title: "La Porta delle Passioni", fixedOrder: true } : id === 11 ? { questions: EXAMPLE_QUIZ4(state.name, state.age), title: `La Porta di ${state.name}`, fixedOrder: true } : { title: "La Porta dei Ricordi" };
    quiz = runQuiz({ ...levelApi(), ...extra, win: stats => { if (levelId === id && quiz) finishLevel(stats); } }); // QA-PROTO-023
    $("#quiz-hint").textContent = id === 6 ? "Tastiera: 1–4 oppure frecce + Invio; per l'anno ← → e Invio." : "Tastiera: 1–4 oppure frecce + Invio.";
    window.__level = quiz; return;
  }
  show("screen-level");
  ["#touch-l1", "#touch-l2", "#touch-l4", "#touch-l12", "#btn-autofire"].forEach(sel => $(sel).classList.add("hidden"));
  const api = levelApi();
  level = ({ 1: createLevel1, 2: createLevel2, 4: createLevel4, 5: createLevel5, 7: createLevel7, 8: createLevel8, 10: createLevel10, 12: createLevel12 })[id](api);
  window.__level = level;
  level.resize();
  lastPortrait = window.innerHeight > window.innerWidth;
  updateRotateHint();
  last = performance.now(); liteBuf = []; liteSkip = 30;
  cancelAnimationFrame(raf);
  const loop = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!paused && level) level.update(dt);
    if (level) { const t0 = performance.now(); level.draw(); liteProbe(performance.now() - t0); }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
}
// v0.9 (rilievo-3d §6): modalità leggera automatica — se il disegno di un fotogramma costa in media più di 14 ms su 60 fotogrammi,
// si tolgono sfocature, fibre e secondo passo di spessore per il resto della sessione (l'aspetto resta «a strati», solo più semplice).
let liteBuf = [], liteSkip = 30; // i primi 30 fotogrammi di un livello (creazione delle cache dei ritagli) non contano
function liteProbe(ms) { if (reliefState().lite) return; if (liteSkip > 0) { liteSkip--; return; } liteBuf.push(ms); if (liteBuf.length >= 60) { const m = liteBuf.reduce((a, b) => a + b, 0) / liteBuf.length; liteBuf = []; if (m > 14) { setLiteRelief(true); console.info("[v0.9] modalità leggera attivata: draw medio", m.toFixed(1), "ms"); } } }
function stopLevel() { cancelAnimationFrame(raf); level?.destroy(); level = null; quiz?.destroy(); quiz = null; paused = false; closeModal(); }
function exitLevel() { stopLevel(); openMap(); }

function pause() {
  if (!levelId || paused || !$("#modal").classList.contains("hidden")) return;
  paused = true;
  const actions = [["Riprendi", () => { paused = false; }, true], ["Ricomincia", () => { const id = levelId; stopLevel(); startLevel(id); }]];
  ["passeggiata", "avventura", "sfida"].filter(m => m !== state.mode).forEach(m => actions.push([`Modalità: ${MODES[m].label}`, () => { state.mode = m; save(); const id = levelId; stopLevel(); startLevel(id); }]));
  actions.push(["Mappa", exitLevel]);
  modal("Pausa", `Modalità attuale: ${MODES[state.mode].label}.`, actions);
}
$("#btn-pause").addEventListener("click", pause);
$("#btn-quiz-pause").addEventListener("click", pause);
$("#btn-rotate-ok").addEventListener("click", () => { rotateDismissed = true; $("#rotate-hint").classList.add("hidden"); });
window.addEventListener("keydown", e => {
  if ((e.key === "Escape" || e.key === "p" || e.key === "P") && ($("#screen-level").classList.contains("active") || $("#screen-quiz").classList.contains("active"))) {
    if (!$("#modal").classList.contains("hidden")) { if (paused && $("#modal-title").textContent === "Pausa") { closeModal(); paused = false; } return; }
    pause(); e.preventDefault();
  }
});

function finishLevel(stats) {
  const id = levelId;
  if (!id) return; // livello già chiuso (QA-PROTO-023)
  stopLevel();
  leaveLevelHistory();
  const pr = state.progress;
  pr.stars[id] = Math.max(pr.stars[id] || 0, stats.stars);
  if (id === 1 && stats.detail.includes("cartolina")) pr.cartolina = true;
  if (id === 4 && stats.cartolina) pr.cartolina2 = true;
  if (id === 7 && stats.cartolina) pr.cartolina3 = true;
  if (id === 10 && stats.cartolina) pr.cartolina4 = true;
  if (id === 12) pr.finale = true;
  pr.unlocked = Math.max(pr.unlocked, Math.min(LAST + 1, id + 1));
  save();
  if (stats.festa) { levelId = 0; showFesta(stats); return; } // v0.7: all'arrivo di L12 parte la scena della Festa (GDD §1.3 passi 7–10)
  show("screen-win");
  const w = words();
  $("#win-title").textContent = QUIZ_IDS.includes(id) ? "La porta è aperta!" : `${w.bravo}, ${state.name}!`;
  $("#win-stars").innerHTML = starsHTML(stats.stars, "★", "★");
  $("#win-stars").setAttribute("aria-label", `${fmtStars(stats.stars)} ${starsWord(stats.stars)} su 3`);
  $("#win-text").textContent = `«${LEVELS[id - 1].name}» completato. ${stats.detail}.` + (id === 3 ? " Si apre il Mondo 2 «L'avventura»: lo trovi sulla mappa." : id === 6 ? " Si apre il Mondo 3 «Oggi»: lo trovi sulla mappa." : id === 9 ? " Si apre il Mondo 4 «Domani»: lo trovi sulla mappa." : id === 11 ? " Ora c'è solo la corsa verso la Festa!" : "");
  $("#btn-win-map").onclick = () => openMap(id === 3 || id === 6 || id === 9 ? worldOf(id) + 1 : worldOf(id));
  const g = $("#win-char").getContext("2d"); g.clearRect(0, 0, 200, 500); g.drawImage(frames.idle, 0, 0);
  $("#btn-win-retry").onclick = () => startLevel(id);
  levelId = 0;
}
// «Torna alla mappa»: il gestore viene impostato in finishLevel (dopo L3 si apre la pagina del Mondo 2)

/* ------------------------------ FINALE: LA FESTA E LO SCRIGNO (v0.7, GDD §1.3, §2.5, §4.3) ------------------------------ */
const ROUND_AGES = [18, 30, 40, 50, 60]; // modulo «anno tondo» (GDD §3.1, [DA APPROVARE])
let festaConf = 0;
function showFesta(stats, openGift = false) {
  show("screen-festa"); setHash("#festa");
  const age = Math.round(+state.age || 0), round = ROUND_AGES.includes(age);
  $("#festa-title").textContent = `Buon compleanno, ${state.name}!`;
  $("#festa-round").textContent = round ? String(age) : "";
  $("#festa-round").classList.toggle("hidden", !round);
  $("#festa-dedica").textContent = `«${EXAMPLE_DEDICA}»`;
  $("#festa-firma").textContent = `— ${EXAMPLE_GIVER}`;
  $("#festa-stats").textContent = stats ? `«La Corsa verso la Festa» completata. ${stats.detail}.` : "";
  const g = $("#festa-char").getContext("2d"); g.clearRect(0, 0, 200, 500); if (frames) g.drawImage(frames.jump || frames.idle, 0, 0);
  $("#festa-gift").innerHTML = ""; $("#festa-gift").classList.add("hidden");
  $("#festa-chest").classList.remove("hidden", "open"); $("#festa-chest-hint").classList.remove("hidden");
  bindChest();
  if (openGift) openChest();
}
let chestT = 0, chestHeld = false;
function bindChest() {
  const b = $("#btn-chest"), ring = $("#chest-ring");
  const start = e => { if (e) e.preventDefault(); if (chestHeld || $("#festa-chest").classList.contains("open")) return; chestHeld = true; ring.style.transition = "stroke-dashoffset 1s linear"; ring.style.strokeDashoffset = "0"; chestT = setTimeout(openChest, 1000); };
  const stop = () => { if (!chestHeld) return; chestHeld = false; clearTimeout(chestT); ring.style.transition = "none"; ring.style.strokeDashoffset = "289"; };
  b.onpointerdown = start; b.onpointerup = b.onpointerleave = b.onpointercancel = stop; b.oncontextmenu = e => e.preventDefault();
  b.onkeydown = e => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) start(e); };
  b.onkeyup = e => { if (e.key === "Enter" || e.key === " ") stop(); };
  b.onclick = e => e.preventDefault(); // un clic breve non apre: serve il gesto prolungato (1 s)
}
function openChest() {
  chestHeld = false; clearTimeout(chestT);
  $("#festa-chest").classList.add("open"); $("#festa-chest-hint").classList.add("hidden");
  const box = $("#festa-gift"); box.innerHTML = ""; box.classList.remove("hidden");
  const pr = state.progress, total = Object.values(pr.stars).reduce((a, b) => a + (+b || 0), 0);
  const v = state.voucher === null ? null : EXAMPLE_VOUCHER(); // il voucher si legge solo qui (GDD §4.3)
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  if (v) {
    const card = el("div", "voucher-card"); card.id = "voucher";
    card.append(el("p", "badge", "Esempio fittizio (GDD §8)"), el("h3", "", v.title));
    const row = el("p", "voucher-code"); const code = el("code", "", v.code); code.id = "voucher-code";
    const cp = el("button", "btn btn-small", "Copia"); cp.id = "btn-voucher-copy"; cp.type = "button";
    cp.onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(v.code); ok = true; } catch { const r = document.createRange(); r.selectNodeContents(code); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } cp.textContent = ok ? "Copiato!" : "Seleziona e copia"; };
    row.append(code, cp); card.append(row, el("p", "voucher-text", `«${v.text}» — ${EXAMPLE_GIVER}`));
    box.appendChild(card);
  }
  const att = el("div", "attestato"); att.id = "attestato";
  att.append(el("h3", "", "Attestato"), el("p", "", `${state.name} ha completato il gioco «Il Mondo di ${state.name}»`), el("p", "stars-line", `★ ${fmtStars(total)}/36`));
  box.appendChild(att);
  const album = el("div", "album"); album.id = "album";
  [["Cartolina 1", pr.cartolina], ["Cartolina 2", pr.cartolina2], ["Cartolina 3", pr.cartolina3], ["Cartolina 4", pr.cartolina4]].forEach(([l, got]) => {
    const f = el("figure", "album-card" + (got ? " got" : "")); f.append(el("div", "album-ph", got ? "★" : "?"), el("figcaption", "", got ? l : `${l} · non trovata`)); album.appendChild(f);
  });
  box.append(el("h3", "album-title", "Album delle cartoline"), album);
  const c = $("#festa-confetti"); c.classList.remove("hidden"); clearTimeout(festaConf); festaConf = setTimeout(() => c.classList.add("hidden"), 2500);
}
$("#btn-festa-map").addEventListener("click", () => openMap(WORLDS));
$("#btn-festa-retry").addEventListener("click", () => startLevel(12));
$("#btn-gift").addEventListener("click", () => showFesta(null, true));

/* ------------------------------ AVVIO ------------------------------ */
applyPageTexture();
if (!store.available()) storageWarning("blocked");
initSetup().then(async () => {
  // ricarica: se il gioco è già configurato si riapre la mappa, non la configurazione con le risposte del quiz (QA-PROTO-011)
  if (state.head && state.configured && location.hash !== "#configura") { frames = await buildCharacter(state.body, headCanvas); openMap(); }
  else setHash("#configura");
  window.__ready = true;
});
window.__app = { state: () => state, startLevel, openMap, showFesta, MODES, checkName, storeAvailable: () => store.available() };
