#!/bin/bash
# Lancé toutes les deux heures par cron (01:30, 05:30, 07:30… 21:30 et 23:40, heure belge : une demi-heure après chaque nouveau flux bol)
# : lit les flux bol et Awin et les dépose dans la branche donnees-bol du dépôt.
# La branche garde un seul commit : eans.txt et les lecteurs (écrits par le relevé quotidien sur GitHub), bol-flux.json, awin-flux.json et catalogue.json (écrits ici),
# et etat.json (état du serveur, lu par la veille : scripts/veille.mjs).
set -euo pipefail
exec 7>"$HOME/bol-flux.verrou"; flock -n 7 || { echo "[flux bol] passage précédent encore en cours"; exit 0; }
cd "$HOME/donnees"
set -a; . "$HOME/.env"; set +a
# Awin : un flux n'est retéléchargé que si Awin l'a renouvelé (sinon, copie gardée ici).
export AWIN_CACHE="$HOME/cache-awin"
git fetch -q --depth 1 origin donnees-bol
git reset -q --hard origin/donnees-bol
# Un flux en panne n'empêche pas l'autre d'être déposé.
BOL=true AWIN=true
node bol-flux.mjs || { BOL=false; echo "[flux bol] échec, relevé précédent conservé"; }
if [ -f awin-flux.mjs ]; then node awin-flux.mjs || { AWIN=false; echo "[flux awin] échec, relevé précédent conservé"; }; fi
DISQUE=$(df --output=pcent / | tail -1 | tr -dc 0-9)
REDEM=$([ -f /var/run/reboot-required ] && echo true || echo false)
printf '{"genere":"%s","bol":%s,"awin":%s,"disque":%s,"redemarrage":%s}\n' "$(date -u +%FT%TZ)" "$BOL" "$AWIN" "$DISQUE" "$REDEM" > etat.json
# Branche sans le vercel.json de main : sans ce fichier, l'ancien projet Vercel relié au dépôt tenterait de la construire (et échouerait).
echo '{ "git": { "deploymentEnabled": false } }' > vercel.json
git checkout -q --orphan neuf
git add -A
git -c user.name="serveur-bol" -c user.email="serveur-bol@users.noreply.github.com" commit -qm "[CF-Pages-Skip] Flux bol et Awin $(date -u +%FT%H:%MZ)"
git push -q -f origin neuf:donnees-bol
git checkout -q -B donnees-bol neuf && git branch -q -D neuf
echo "[flux bol] déposé $(date -u +%FT%H:%MZ)"
