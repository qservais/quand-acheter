#!/bin/bash
# Lancé chaque nuit par cron (01:45, heure belge) : lit les flux bol et Awin et les dépose dans la branche donnees-bol du dépôt.
# La branche garde un seul commit : eans.txt et les lecteurs (écrits par le relevé quotidien sur GitHub), bol-flux.json et awin-flux.json (écrits ici).
set -euo pipefail
cd "$HOME/donnees"
set -a; . "$HOME/.env"; set +a
git fetch -q --depth 1 origin donnees-bol
git reset -q --hard origin/donnees-bol
# Un flux en panne n'empêche pas l'autre d'être déposé.
node bol-flux.mjs || echo "[flux bol] échec, relevé précédent conservé"
[ ! -f awin-flux.mjs ] || node awin-flux.mjs || echo "[flux awin] échec, relevé précédent conservé"
git checkout -q --orphan neuf
git add -A
git -c user.name="serveur-bol" -c user.email="serveur-bol@users.noreply.github.com" commit -qm "[CF-Pages-Skip] Flux bol et Awin $(date -u +%FT%H:%MZ)"
git push -q -f origin neuf:donnees-bol
git checkout -q -B donnees-bol neuf && git branch -q -D neuf
echo "[flux bol] déposé $(date -u +%FT%H:%MZ)"
