#!/bin/bash
# Lancé chaque nuit par cron (01:45, heure belge) : lit le flux bol et le dépose dans la branche donnees-bol du dépôt.
# La branche garde un seul commit : eans.txt et bol-flux.mjs (écrits par le relevé quotidien sur GitHub) et bol-flux.json (écrit ici).
set -euo pipefail
cd "$HOME/donnees"
set -a; . "$HOME/.env"; set +a
git fetch -q --depth 1 origin donnees-bol
git reset -q --hard origin/donnees-bol
node bol-flux.mjs
git checkout -q --orphan neuf
git add -A
git -c user.name="serveur-bol" -c user.email="serveur-bol@users.noreply.github.com" commit -qm "[CF-Pages-Skip] Flux bol $(date -u +%FT%H:%MZ)"
git push -q -f origin neuf:donnees-bol
git checkout -q -B donnees-bol neuf && git branch -q -D neuf
echo "[flux bol] déposé $(date -u +%FT%H:%MZ)"
