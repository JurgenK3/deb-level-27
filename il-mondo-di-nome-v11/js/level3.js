// Motore quiz — L3 «La Porta dei Ricordi» (GDD §2.1) e, dalla v0.4, L6 «La Porta dei Viaggi» (GDD §2.2).
// Nessuna sconfitta: la porta si apre sempre. Tipi di domanda: scelta multipla (predefinito), "year" (cursore
// «più vicino vince»), "photo" (scelta multipla con una foto da collocare).
export const fmtStars = n => String(n).replace(".", ",");
const $ = s => document.querySelector(s);

export function runQuiz(api) {
  const { questions, mode, words } = api;
  const valid = q => q.q?.trim() && (q.type === "year" ? Number.isFinite(q.answer) : q.right?.trim() && q.wrong.filter(w => w.trim()).length >= 1);
  const pool = questions.filter(valid);
  const picked = api.fixedOrder ? pool.slice(0, 3) : shuffle(pool).slice(0, 3); // L6: ordine del GDD (luogo, anno, foto)
  $("#quiz-title").textContent = api.title || "La Porta dei Ricordi";
  const extra = $("#quiz-extra");
  // stella piena con l'anno esatto o a ±1, mezza a ±3 (GDD §2.2, [DA APPROVARE])
  const yearScore = (v, a) => Math.abs(v - a) <= 1 ? 1 : Math.abs(v - a) <= 3 ? 0.5 : 0;
  let i = 0, score = 0, answered = false, sel = -1, helpLeft = mode.id === "passeggiata" ? Infinity : mode.id === "avventura" ? 1 : 0;
  let winT = null, timer = null, timeLeft = 0, buttons = [], current = null;
  const door = $("#quiz-door"); door.classList.remove("open");
  const help = $("#btn-quiz-help"), next = $("#btn-quiz-next"), fb = $("#quiz-feedback");

  function show() {
    answered = false; sel = -1; fb.textContent = ""; fb.className = "status"; next.hidden = true;
    const q = picked[i];
    extra.innerHTML = ""; extra.hidden = true; $("#quiz-answers").hidden = false;
    $("#quiz-q").textContent = q.q;
    $("#quiz-progress").textContent = `Domanda ${i + 1}/${picked.length} · ★ ${fmtStars(score)}`;
    if (q.type === "year") return showYear(q);
    if (q.type === "photo") { // segnaposto della foto da collocare (le foto aggiuntive non sono ancora nel prototipo)
      extra.hidden = false;
      const card = document.createElement("figure"); card.className = "photo-card placeholder";
      card.innerHTML = `<div class="photo-ph" role="img" aria-label="Segnaposto della foto"><span>SEGNAPOSTO</span><small></small></div><figcaption></figcaption>`;
      card.querySelector("small").textContent = "qui andrà una foto caricata da chi regala";
      card.querySelector("figcaption").textContent = q.caption || "";
      extra.appendChild(card);
    }
    const wrongs = q.wrong.map(w => w.trim()).filter(Boolean).slice(0, mode.id === "passeggiata" ? 2 : 3);
    current = { q, opts: shuffle([{ t: q.right.trim(), ok: true }, ...wrongs.map(t => ({ t, ok: false }))]) };
    const ol = $("#quiz-answers"); ol.innerHTML = "";
    buttons = current.opts.map((o, k) => {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.innerHTML = `<span class="k">${k + 1}</span><span></span>`; b.lastChild.textContent = o.t;
      b.addEventListener("click", () => answer(k));
      li.appendChild(b); ol.appendChild(li); return b;
    });
    help.hidden = helpLeft <= 0 || current.opts.length <= 2; help.disabled = false;
    help.textContent = helpLeft === Infinity ? "Elimina una risposta sbagliata" : `Elimina una risposta sbagliata (${helpLeft})`;
    clearInterval(timer);
    if (mode.id === "sfida") { // 15 s per domanda
      timeLeft = 15; fb.textContent = `Tempo: ${timeLeft} s`;
      timer = setInterval(() => { if (api.isPaused()) return; timeLeft--; if (!answered) fb.textContent = `Tempo: ${timeLeft} s`; if (timeLeft <= 0) { clearInterval(timer); answer(-1); } }, 1000);
    }
    buttons[0]?.focus({ preventScroll: true });
  }

  let yearInput = null;
  function showYear(q) {
    current = { q, year: true }; buttons = [];
    $("#quiz-answers").innerHTML = ""; $("#quiz-answers").hidden = true; help.hidden = true;
    extra.hidden = false;
    const mid = Math.round((q.min + q.max) / 2);
    extra.innerHTML = `<div class="year-box"><output id="quiz-year-val" aria-live="polite">${mid}</output>
      <input type="range" id="quiz-year" min="${q.min}" max="${q.max}" step="1" value="${mid}" aria-label="Scegli l'anno">
      <div class="year-ends"><span>${q.min}</span><span>${q.max}</span></div>
      <button class="btn btn-primary" id="btn-quiz-year" type="button">Conferma ${mid}</button></div>`;
    yearInput = extra.querySelector("#quiz-year");
    const out = extra.querySelector("#quiz-year-val"), conf = extra.querySelector("#btn-quiz-year");
    yearInput.addEventListener("input", () => { out.textContent = yearInput.value; conf.textContent = `Conferma ${yearInput.value}`; });
    yearInput.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); answerYear(); } });
    conf.addEventListener("click", () => answerYear());
    clearInterval(timer);
    if (mode.id === "sfida") {
      timeLeft = 15; fb.textContent = `Tempo: ${timeLeft} s`;
      timer = setInterval(() => { if (api.isPaused()) return; timeLeft--; if (!answered) fb.textContent = `Tempo: ${timeLeft} s`; if (timeLeft <= 0) { clearInterval(timer); answerYear(true); } }, 1000);
    }
    yearInput.focus({ preventScroll: true });
  }
  function answerYear(timeout = false) {
    if (answered) return; answered = true; clearInterval(timer);
    const q = current.q, v = +yearInput.value, pts = timeout ? 0 : yearScore(v, q.answer);
    yearInput.disabled = true; extra.querySelector("#btn-quiz-year").disabled = true;
    score += pts;
    if (pts === 1) { fb.textContent = `✓ ${v === q.answer ? words.giusto : `Quasi perfetto: era il ${q.answer}. Stella piena!`}`; fb.className = "status ok"; }
    else if (pts === 0.5) { fb.textContent = `½ Vicino! Era il ${q.answer}: mezza stella.`; fb.className = "status ok"; }
    else { fb.textContent = `✕ ${timeout ? "Tempo scaduto. " : ""}Era il ${q.answer}.`; fb.className = "status error"; }
    if (q.comment?.trim()) fb.textContent += ` — ${q.comment.trim()}`;
    afterAnswer();
  }
  function afterAnswer() {
    $("#quiz-progress").textContent = `Domanda ${i + 1}/${picked.length} · ★ ${fmtStars(score)}`;
    help.hidden = true; next.hidden = false; next.textContent = i < picked.length - 1 ? "Avanti" : "Apri la porta"; next.focus({ preventScroll: true });
    next.scrollIntoView({ block: "nearest" });
  }

  function answer(k) {
    if (answered) return; answered = true; clearInterval(timer);
    const ok = k >= 0 && current.opts[k].ok;
    buttons.forEach((b, j) => { b.disabled = true; if (current.opts[j].ok) b.classList.add("right"); else if (j === k) b.classList.add("wrong"); });
    buttons.forEach((b, j) => { if (current.opts[j].ok) b.firstChild.textContent = "✓"; else if (j === k) b.firstChild.textContent = "✕"; });
    if (ok) { score++; fb.textContent = `✓ ${words.giusto}`; fb.className = "status ok"; }
    else { fb.textContent = `✕ ${k < 0 ? "Tempo scaduto. " : ""}La risposta giusta era «${current.q.right.trim()}».`; fb.className = "status error"; }
    if (current.q.comment?.trim()) fb.textContent += ` — ${current.q.comment.trim()}`;
    afterAnswer(); // su schermi bassi «Avanti» resta visibile (QA-PROTO-009)
  }

  help.onclick = () => {
    if (answered || helpLeft <= 0 || current.year) return;
    const cand = current.opts.map((o, j) => j).filter(j => !current.opts[j].ok && !buttons[j].classList.contains("gone"));
    if (cand.length <= 1) return;
    buttons[cand[Math.floor(Math.random() * cand.length)]].classList.add("gone");
    helpLeft--; help.hidden = true;
  };
  next.onclick = () => {
    if (i < picked.length - 1) { i++; show(); return; }
    door.classList.add("open"); next.hidden = true;
    fb.textContent = "La porta si apre…"; fb.className = "status ok";
    winT = setTimeout(() => api.win({ stars: score, detail: picked.some(q => q.type === "year") ? `${fmtStars(score)} ${score === 1 ? "stella" : "stelle"} su ${picked.length}` : `${score} ${score === 1 ? "risposta giusta" : "risposte giuste"} su ${picked.length}` }), 1300);
  };

  const kd = e => {
    if (api.isPaused() || current?.year) return;
    if (/^[1-4]$/.test(e.key) && !answered) { const k = +e.key - 1; if (buttons[k] && !buttons[k].classList.contains("gone")) answer(k); e.preventDefault(); return; }
    if (!answered && ["ArrowDown", "ArrowUp"].includes(e.key)) {
      const n = buttons.length; let s = sel;
      do { s = (s + (e.key === "ArrowDown" ? 1 : -1) + n) % n; } while (buttons[s].classList.contains("gone"));
      sel = s; buttons.forEach((b, j) => b.classList.toggle("sel", j === sel)); buttons[sel].focus({ preventScroll: true }); e.preventDefault();
    }
    // Invio: lo gestisce il pulsante che ha il focus
  };
  window.addEventListener("keydown", kd);
  if (!picked.length) { $("#quiz-q").textContent = "Nessuna domanda configurata."; return { destroy() { window.removeEventListener("keydown", kd); } }; }
  show();
  return { destroy() { clearInterval(timer); clearTimeout(winT); window.removeEventListener("keydown", kd); /* QA-PROTO-023 */ }, debug: () => ({ i, score, n: picked.length }) };
}

function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
