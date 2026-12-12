#!/bin/bash
# tutto.sh – esegue in ordine tutti i test automatici di PACINOTTI FIGHTERS su una versione.
#
# Uso:  bash tutto.sh <URL | cartella | versione> [cartella-precedente] [cartella-uscita] [--veloce]
# Es.:  bash tutto.sh v14                       (dalla radice del repo)
#       bash tutto.sh v15 pacinotti-fighters-v14 out/v15
#       bash tutto.sh https://jurgenk3.github.io/deb-level-27/pacinotti-fighters-v14/
#
# Ordine: 1 statico.py, 2 verifica-arte.sh, 3 fumo.js, 4 personaggi.js, 5 regressione.js, 6 sim3.sh (bilanciamento).
# Con un URL i controlli sui file (1 e 2) vengono saltati: vanno fatti sulla cartella locale.
# --veloce: bilanciamento con 40 incontri per coppia invece di 170 e regressione senza screenshot delle sequenze.
# Durata indicativa completa: circa 6-8 minuti. Ogni passo scrive il suo output nella cartella di uscita.
# Alla fine stampa un riepilogo; codice di uscita 1 se un passo ha trovato errori.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
FAST=0; ARGS=()
for a in "$@"; do if [ "$a" = "--veloce" ]; then FAST=1; else ARGS+=("$a"); fi; done
TARGET="${ARGS[0]:?uso: bash tutto.sh <URL|cartella|versione> [cartella-precedente] [cartella-uscita] [--veloce]}"
PREV="${ARGS[1]:-}"
OUT="${ARGS[2]:-out/collaudo}"
mkdir -p "$OUT"
KO=0
step() { local name="$1"; shift; echo; echo "===== $name"; "$@" > "$OUT/$name.txt" 2>&1; local rc=$?; tail -n 6 "$OUT/$name.txt"; echo "[$name] codice uscita $rc"; [ $rc -ne 0 ] && KO=1; }
if [[ "$TARGET" =~ ^https?:// ]]; then
  echo "URL: controlli statici e arte saltati (servono i file locali)"
else
  if [ -n "$PREV" ]; then step 1-statico python3 "$HERE/statico.py" "$TARGET" --prec "$PREV"; else step 1-statico python3 "$HERE/statico.py" "$TARGET"; fi
  step 2-arte bash "$HERE/verifica-arte.sh" "$TARGET"
fi
step 3-fumo node "$HERE/fumo.js" "$TARGET" "$OUT/fumo"
step 4-personaggi node "$HERE/personaggi.js" "$TARGET" "$OUT/personaggi"
if [ $FAST -eq 1 ]; then step 5-regressione node "$HERE/regressione.js" "$TARGET" "$OUT/regressione" --veloce; N=40; else step 5-regressione node "$HERE/regressione.js" "$TARGET" "$OUT/regressione"; N=170; fi
step 6-bilanciamento bash "$HERE/sim3.sh" "$TARGET" "$OUT/bilanciamento" $N
echo; echo "===== RIEPILOGO"
for f in "$OUT"/*.txt; do printf '%-22s ' "$(basename "$f")"; grep -E '^(Risultato|\[)' "$f" | head -1 | tr '\n' ' '; python3 - "$f" <<'PY'
import json, sys, re
t = open(sys.argv[1], encoding='utf8', errors='replace').read()
m = re.search(r'^\{\s*$', t, re.M)
if m:
    try:
        j = json.loads(t[m.start():t.rindex('}') + 1])
        print('ok', j.get('ok'), 'ko', len(j.get('ko', [])), ('avvisi ' + str(len(j['avvisi']))) if 'avvisi' in j else '')
    except Exception as e:
        print('')
else:
    print('')
PY
done
[ -f "$OUT/bilanciamento/tabella.md" ] && cat "$OUT/bilanciamento/tabella.md"
echo "Esito complessivo: $([ $KO -eq 0 ] && echo 'nessun passo con errori' || echo 'ALMENO UN PASSO CON ERRORI (vedere i file in '"$OUT"')')"
exit $KO
