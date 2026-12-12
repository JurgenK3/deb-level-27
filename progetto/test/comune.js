/*
 * comune.js – funzioni comuni agli script di test di PACINOTTI FIGHTERS.
 *
 * Ogni script accetta come primo argomento il gioco da provare, in una di queste forme:
 *   - URL:              http://127.0.0.1:8770/pacinotti-fighters-v14/   (oppure il link online su GitHub Pages)
 *   - cartella locale:  ./pacinotti-fighters-v14   oppure  /percorso/clone/pacinotti-fighters-v14
 *   - versione:         v14  oppure  14   (cerca la cartella pacinotti-fighters-v14 nella radice del repo,
 *                                          cioè due livelli sopra questa cartella: <repo>/progetto/test)
 * Se si passa una cartella o una versione, viene avviato da solo un piccolo server statico locale
 * (nessuna dipendenza esterna) su una porta libera.
 *
 * Variabili d'ambiente facoltative:
 *   PF_CHROME   percorso dell'eseguibile di Chrome/Chromium (default: ricerca automatica)
 *   NODE_PATH   cartella node_modules dove si trova playwright-core, se non è installato in progetto/test
 */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');

function loadPlaywright() {
  const tries = ['playwright-core', 'playwright',
    path.join(__dirname, 'node_modules', 'playwright-core'),
    '/workspace/pf-test/node_modules/playwright-core'];
  for (const t of tries) { try { return require(t); } catch (e) { /* prossimo */ } }
  try { const g = execSync('npm root -g', { encoding: 'utf8' }).trim(); return require(path.join(g, 'playwright-core')); } catch (e) {}
  console.error('playwright-core non trovato. Installa con:  cd progetto/test && npm install');
  process.exit(2);
}

function findChrome() {
  if (process.env.PF_CHROME && fs.existsSync(process.env.PF_CHROME)) return process.env.PF_CHROME;
  const c = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/snap/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'];
  for (const p of c) if (fs.existsSync(p)) return p;
  for (const n of ['google-chrome', 'chromium', 'chromium-browser']) {
    try { const p = execSync('command -v ' + n, { encoding: 'utf8', shell: '/bin/bash' }).trim(); if (p) return p; } catch (e) {}
  }
  return undefined; // lascia scegliere a playwright (browser installato con "npx playwright install chromium")
}

async function launch(opts = {}) {
  const { chromium } = loadPlaywright();
  const exe = findChrome();
  return chromium.launch(Object.assign({ executablePath: exe, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] }, opts));
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.css': 'text/css', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.md': 'text/plain; charset=utf-8' };

// Serve "root" (la cartella che contiene le cartelle delle versioni). Restituisce { base, close, root }.
function serveDir(root) {
  return new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      let f = path.join(root, p);
      if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
      fs.readFile(f, (err, data) => {
        if (err) { res.writeHead(404); return res.end('404'); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(data);
      });
    });
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => resolve({ port: srv.address().port, close: () => srv.close(), root }));
  });
}

function findRepoRoot() {
  // <repo>/progetto/test -> <repo>
  const cands = [process.cwd()];
  let d = process.cwd(); for (let i = 0; i < 5; i++) { cands.push(d); d = path.dirname(d); }
  d = __dirname; for (let i = 0; i < 5; i++) { cands.push(d); d = path.dirname(d); }
  for (const c of cands) if (fs.existsSync(c)) return c;
  return process.cwd();
}

/*
 * Risolve il bersaglio. Restituisce:
 *   { base, url(sub), dir (cartella locale o null), version (es. "v14"), close() }
 * base termina sempre con "/".
 */
async function resolveTarget(arg) {
  if (!arg) { console.error('Manca il gioco da provare: URL, cartella o versione (es. v14). Vedi TEST.md.'); process.exit(2); }
  let close = async () => {};
  if (/^https?:\/\//.test(arg)) {
    const base = arg.endsWith('/') || arg.endsWith('.html') ? arg : arg + '/';
    const m = base.match(/pacinotti-fighters-v(\d+)/);
    return { base, dir: null, version: m ? 'v' + m[1] : null, close };
  }
  let dir = null;
  if (/^v?\d+$/i.test(arg)) {
    const n = arg.replace(/^v/i, '').padStart(2, '0');
    const name = 'pacinotti-fighters-v' + n;
    for (const root of [findRepoRoot(), process.cwd(), path.resolve(process.cwd(), '..')]) {
      if (fs.existsSync(path.join(root, name, 'index.html'))) { dir = path.join(root, name); break; }
    }
    if (!dir) { console.error('Cartella ' + name + ' non trovata. Passa il percorso della cartella o un URL.'); process.exit(2); }
  } else {
    dir = path.resolve(arg);
    if (fs.existsSync(path.join(dir, 'index.html')) === false && fs.existsSync(dir)) {
      // forse è la radice del repo: usa l'ultima versione presente
      const vs = fs.readdirSync(dir).filter(d => /^pacinotti-fighters-v\d+$/.test(d)).sort();
      if (vs.length) dir = path.join(dir, vs[vs.length - 1]);
    }
    if (!fs.existsSync(path.join(dir, 'index.html'))) { console.error('In ' + dir + ' non c\'è index.html'); process.exit(2); }
  }
  const parent = path.dirname(dir), name = path.basename(dir);
  const s = await serveDir(parent);
  close = async () => s.close();
  const m = name.match(/pacinotti-fighters-v(\d+)/);
  return { base: 'http://127.0.0.1:' + s.port + '/' + name + '/', dir, version: m ? 'v' + m[1] : null, close };
}

// "v14" -> "v0.14" (etichetta mostrata dal gioco)
function versionLabel(v) { if (!v) return null; const n = v.replace(/^v/, ''); return 'v0.' + n; }

// Indice di un personaggio nel roster, cercato per id (non dipende dal numero di personaggi).
async function idxOf(pg, id) { return pg.evaluate(i => PF.CHARS.findIndex(c => c.id === i), id); }
async function roster(pg) { return pg.evaluate(() => PF.CHARS.map((c, i) => ({ i, id: c.id, name: c.name, num: c.num }))); }

function ensureDir(d) { fs.mkdirSync(d, { recursive: true }); return d; }

module.exports = { loadPlaywright, findChrome, launch, serveDir, resolveTarget, versionLabel, idxOf, roster, ensureDir };
