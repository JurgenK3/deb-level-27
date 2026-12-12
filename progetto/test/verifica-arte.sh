#!/bin/bash
# verifica-arte.sh – confronta i file grafici di una versione con quelli della v0.14 (riferimento, arte-v14.sha256).
#
# Uso:  bash verifica-arte.sh <cartella versione | versione>
# Es.:  bash verifica-arte.sh v15
#
# Stampa per ogni file: UGUALE, CAMBIATO, MANCANTE, oppure NUOVO per i file non presenti nella v0.14.
# La gigantografia di Melons (assets/sprites/melons_faccia.png) DEVE risultare UGUALE in ogni versione:
# il Founder l'ha approvata e ha chiesto di non cambiarla ([Decisione del Founder]).
# Un altro file CAMBIATO non e' per forza un errore: va confrontato a occhio con la versione precedente e con le foto.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
ARG="${1:?uso: bash verifica-arte.sh <cartella|versione>}"
D=""
if [[ "$ARG" =~ ^v?[0-9]+$ ]]; then
  N=$(echo "$ARG" | sed 's/^v//'); N=$(printf '%02d' "$((10#$N))")
  for R in "$PWD" "$HERE/../.." "$PWD/.."; do [ -d "$R/pacinotti-fighters-v$N" ] && D="$R/pacinotti-fighters-v$N" && break; done
else
  D="$ARG"
fi
[ -d "$D" ] || { echo "cartella non trovata: $ARG"; exit 2; }
ko=0
flag=$(mktemp)
while read -r H F; do
  if [ ! -f "$D/$F" ]; then echo "MANCANTE  $F"; [ "$F" = "assets/sprites/melons_faccia.png" ] && echo x >> "$flag"; continue; fi
  H2=$(sha256sum "$D/$F" | cut -d' ' -f1)
  if [ "$H" = "$H2" ]; then echo "UGUALE    $F"; else
    echo "CAMBIATO  $F"
    [ "$F" = "assets/sprites/melons_faccia.png" ] && { echo "          ^ ERRORE: la gigantografia approvata di Melons non deve cambiare"; echo x >> "$flag"; }
  fi
done < "$HERE/arte-v14.sha256"
( cd "$D" && find assets icons -type f \( -name "*.png" -o -name "*.webp" \) | sort ) | while read -r F; do grep -q "  $F\$" "$HERE/arte-v14.sha256" || echo "NUOVO     $F"; done
[ -s "$flag" ] && ko=1
rm -f "$flag"
exit $ko
