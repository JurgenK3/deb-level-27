#!/bin/bash
# sim3.sh – protocollo di bilanciamento completo: facile, medio e difficile, 170 incontri per coppia ordinata.
#
# Uso:  bash sim3.sh <URL | cartella | versione> [cartella-uscita] [n]
# Es.:  bash sim3.sh v14 out/bilanciamento 170
#
# Produce sim-facile.json, sim-medio.json, sim-difficile.json e tabella.md (tabella pronta per PROGRESSI.md / report).
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
TARGET="${1:?uso: bash sim3.sh <URL|cartella|versione> [cartella-uscita] [n]}"
OUT="${2:-out/bilanciamento}"
N="${3:-170}"
mkdir -p "$OUT"
for L in 0 1 2; do
  case $L in 0) NM=facile;; 1) NM=medio;; 2) NM=difficile;; esac
  node "$HERE/sim.js" "$TARGET" "$N" $L "$OUT/sim-$NM.json" > /dev/null || { echo "sim.js fallito ($NM)"; exit 1; }
done
node -e '
const fs=require("fs"); const out=process.argv[1]; const lv=["facile","medio","difficile"];
const J=lv.map(l=>JSON.parse(fs.readFileSync(out+"/sim-"+l+".json")));
const ids=Object.keys(J[0].pct);
let s="| Versione | Partite | "+ids.map(i=>({ab:"AB",gu:"GU"})[i]||(i[0].toUpperCase()+i.slice(1))).join(" | ")+" |\n|---|---|"+ids.map(()=>"---|").join("")+"\n";
J.forEach((j,k)=>{ s+="| "+j.versione+" "+lv[k]+" | "+j.partiteTotali+" | "+ids.map(i=>String(j.pct[i]).replace(".",",")).join(" | ")+" |\n"; });
const m=J[1].pct; const bad=ids.filter(i=>m[i]<42||m[i]>58);
s+="\nLivello medio, fascia 42-58%: "+(bad.length?"FUORI FASCIA: "+bad.map(i=>i+" "+m[i]).join(", "):"tutti dentro")+"\n";
for (const k of [0,2]) { const p=J[k].pct; const b=ids.filter(i=>p[i]<42||p[i]>58); s+="Livello "+lv[k]+", fuori 42-58%: "+(b.length?b.map(i=>i+" "+p[i]).join(", "):"nessuno")+"\n"; }
const errs=J.reduce((a,j)=>a+j.errs.length,0); s+="Errori/timeout: "+errs+"\n";
fs.writeFileSync(out+"/tabella.md", s); console.log(s);
' "$OUT"
