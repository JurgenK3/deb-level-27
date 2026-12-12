#!/usr/bin/env python3
"""
statico.py – controlli statici di una cartella di PACINOTTI FIGHTERS (nessun browser).

Uso:  python3 statico.py <cartella versione | versione> [--prec <cartella versione precedente>]
Es.:  python3 statico.py v14
      python3 statico.py ../../pacinotti-fighters-v14 --prec ../../pacinotti-fighters-v13

Controlla:
  1. sintassi di game.js, assets/sprites.js, assets/campi.js (node --check) e JSON del manifest;
  2. file referenziati da index.html, manifest, sprites.js, campi.js e dal codice (404 locali);
  3. file presenti ma mai referenziati (avviso), peso totale e dei file piu' grandi;
  4. etichetta di versione: cartella pacinotti-fighters-vXX, VERSION in game.js e <title> coerenti (vXX -> v0.XX);
  5. roster: sprite, fogli specchiati _sx e gigantografie _faccia presenti per ogni personaggio;
  6. bordi magenta residui negli sprite (alone dello sfondo #E0007A non tolto);
  7. gigantografia approvata di Melons identica byte per byte (SHA-256) a quella approvata;
  8. privacy: nessuna foto reale (jpg/jpeg/heic) nella cartella del gioco;
  9. con --prec: elenco dei file cambiati rispetto alla versione precedente (per la regressione mirata).
Richiede: python3, Pillow, numpy, node. Esito: testo + codice di uscita 1 se ci sono errori.
"""
import sys, os, re, json, hashlib, subprocess

MELONS_FACCIA_SHA256 = 'f42a0172369d53b3d4fdea7d2a97689bccbac849f9871b9f36d5eb117687b970'

def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def find_dir(arg):
    if re.fullmatch(r'v?\d+', arg):
        n = arg.lstrip('v').zfill(2)
        here = os.path.dirname(os.path.abspath(__file__))
        for root in [os.getcwd(), os.path.join(here, '..', '..'), os.path.dirname(os.getcwd())]:
            p = os.path.join(root, 'pacinotti-fighters-v' + n)
            if os.path.isdir(p):
                return os.path.abspath(p)
        sys.exit('cartella pacinotti-fighters-v%s non trovata' % n)
    return os.path.abspath(arg)

args = sys.argv[1:]
prec = None
if '--prec' in args:
    i = args.index('--prec'); prec = find_dir(args[i + 1]); del args[i:i + 2]
if not args:
    sys.exit(__doc__)
D = find_dir(args[0])
errors, warns, infos = [], [], []

# 1. sintassi
for f in ['game.js', 'assets/sprites.js', 'assets/campi.js']:
    p = os.path.join(D, f)
    if not os.path.exists(p):
        errors.append('manca ' + f); continue
    r = subprocess.run(['node', '--check', p], capture_output=True, text=True)
    if r.returncode:
        errors.append('sintassi ' + f + ': ' + (r.stderr.strip().splitlines() or [''])[-1])
try:
    json.load(open(os.path.join(D, 'manifest.webmanifest')))
except Exception as e:
    errors.append('manifest.webmanifest non valido: %s' % e)

# 2. riferimenti
refs = set()
html = open(os.path.join(D, 'index.html'), encoding='utf8').read()
for m in re.findall(r'(?:src|href)="([^"]+)"', html):
    if not m.startswith(('http', 'data:', '#')):
        refs.add(m.split('?')[0])
try:
    man = json.load(open(os.path.join(D, 'manifest.webmanifest')))
    for ic in man.get('icons', []):
        refs.add(ic['src'].split('?')[0])
except Exception:
    pass
for f in ['assets/sprites.js', 'assets/campi.js', 'game.js']:
    p = os.path.join(D, f)
    if os.path.exists(p):
        for m in re.findall(r'''["']((?:\./)?assets/[^"']+\.(?:png|webp|jpg|jpeg))(?:\?[^"']*)?["']''', open(p, encoding='utf8').read()):
            refs.add(m.replace('./', '').split('?')[0])
missing = sorted(r for r in refs if not os.path.exists(os.path.join(D, r)))
for m in missing:
    errors.append('file referenziato mancante (404): ' + m)
infos.append('file referenziati: %d, mancanti: %d' % (len(refs), len(missing)))

# 3. file non referenziati e pesi
allf = []
for root, _, files in os.walk(D):
    for f in files:
        allf.append(os.path.relpath(os.path.join(root, f), D))
base = {'index.html', 'game.js', 'manifest.webmanifest'}
unref = sorted(f for f in allf if f not in refs and f not in base)
if unref:
    warns.append('file presenti ma non referenziati: ' + ', '.join(unref))
tot = sum(os.path.getsize(os.path.join(D, f)) for f in allf)
big = sorted(allf, key=lambda f: -os.path.getsize(os.path.join(D, f)))[:5]
infos.append('peso totale: %.2f MB in %d file; piu grandi: %s' % (tot / 1e6, len(allf), ', '.join('%s %.0f KB' % (f, os.path.getsize(os.path.join(D, f)) / 1e3) for f in big)))
if tot > 15e6:
    warns.append('cartella oltre 15 MB: controllare il peso')

# 4. versione
name = os.path.basename(D)
m = re.fullmatch(r'pacinotti-fighters-v(\d+)', name)
gj = open(os.path.join(D, 'game.js'), encoding='utf8').read()
vm = re.search(r"VERSION\s*=\s*'([^']+)'", gj)
tm = re.search(r'<title>([^<]*)</title>', html)
ver = vm.group(1) if vm else None
title = tm.group(1) if tm else ''
if not m:
    warns.append('nome cartella non nel formato pacinotti-fighters-vXX: ' + name)
else:
    exp = 'v0.' + m.group(1)
    if ver != exp:
        errors.append('VERSION in game.js = %s, atteso %s per la cartella %s' % (ver, exp, name))
if not ver or ver not in title:
    errors.append('il titolo "%s" non contiene la versione %s' % (title, ver))
if 'noindex' not in html:
    warns.append('manca meta robots noindex')
infos.append('versione: cartella %s, VERSION %s, titolo "%s"' % (name, ver, title))

# 5. roster e sprite
fields = {'palazzetto', 'isola', 'vulcano', 'luna', 'ghiacciaio', 'venezia'}
ids = [i for i in re.findall(r"\{ id: '([a-z0-9_]+)', name: '", gj) if i not in fields]
infos.append('personaggi in game.js: %d (%s)' % (len(ids), ', '.join(ids)))
sp = open(os.path.join(D, 'assets/sprites.js'), encoding='utf8').read()
for i in ids:
    for suf in ['.png', '_sx.png', '_faccia.png']:
        p = os.path.join(D, 'assets/sprites', i + suf)
        if not os.path.exists(p):
            (errors if suf == '.png' else warns).append('manca assets/sprites/' + i + suf)
    if ('"%s"' % i) not in sp:
        errors.append('personaggio %s assente in sprites.js' % i)

# 6. magenta
try:
    from PIL import Image
    import numpy as np
    sd = os.path.join(D, 'assets/sprites')
    for f in sorted(os.listdir(sd)):
        if not f.endswith('.png'):
            continue
        im = np.array(Image.open(os.path.join(sd, f)).convert('RGBA')).astype(int)
        a = im[..., 3]; r_, g_, b_ = im[..., 0], im[..., 1], im[..., 2]
        mag = (a > 40) & (r_ > 140) & (b_ > 70) & (g_ < 80) & (r_ - g_ > 100) & (b_ - g_ > 40)
        n = int(mag.sum())
        if n > 0:
            warns.append('possibile alone magenta in %s: %d pixel (guardare a occhio)' % (f, n))
except ImportError:
    warns.append('Pillow/numpy non installati: controllo magenta saltato (pip install pillow numpy)')

# 7. Melons
mf = os.path.join(D, 'assets/sprites/melons_faccia.png')
if os.path.exists(mf):
    h = sha(mf)
    if h != MELONS_FACCIA_SHA256:
        errors.append('melons_faccia.png DIVERSA da quella approvata dal Founder: sha256 ' + h)
    else:
        infos.append('melons_faccia.png identica a quella approvata (sha256 ok)')
else:
    errors.append('manca assets/sprites/melons_faccia.png')

# 8. privacy
photos = [f for f in allf if f.lower().endswith(('.jpg', '.jpeg', '.heic'))]
if photos:
    errors.append('possibili foto reali nel gioco (privacy, repo pubblico): ' + ', '.join(photos))

# 9. confronto
if prec:
    def tree(d):
        out = {}
        for root, _, files in os.walk(d):
            for f in files:
                p = os.path.join(root, f); out[os.path.relpath(p, d)] = sha(p)
        return out
    A, B = tree(prec), tree(D)
    infos.append('rispetto a %s: aggiunti %s; rimossi %s; modificati %s' % (os.path.basename(prec),
        sorted(set(B) - set(A)) or '-', sorted(set(A) - set(B)) or '-', sorted(k for k in set(A) & set(B) if A[k] != B[k]) or '-'))

print('== Controlli statici:', D)
for x in infos: print('  info  ', x)
for x in warns: print('  AVVISO', x)
for x in errors: print('  ERRORE', x)
print('Risultato: %d errori, %d avvisi' % (len(errors), len(warns)))
sys.exit(1 if errors else 0)
