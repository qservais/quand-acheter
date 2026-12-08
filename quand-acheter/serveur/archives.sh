#!/bin/bash
# Lancé toutes les 6 heures par cron : anciens prix publics (Wayback Machine, Common Crawl) des fiches du site, 5 heures au plus par passage.
# Lit une copie du site (branche main, lecture seule) et dépose anciens.json et archives.json dans la branche donnees-archives.
# Le workflow archives.yml les recopie chaque jour dans le site : le serveur n'écrit jamais dans main.
set -euo pipefail
exec 9>"$HOME/archives.verrou"; flock -n 9 || { echo "[archives] passage précédent encore en cours"; exit 0; }
DEPOT=git@github.com:qservais/quand-acheter.git S="$HOME/site" B="$HOME/branche-archives"
[ -d "$S/.git" ] || git clone -q --depth 1 --branch main "$DEPOT" "$S"
cd "$S"
git fetch -q --depth 1 origin main && git reset -q --hard origin/main
D="$S/quand-acheter/data"
# Point de départ : la copie du serveur réunie avec celle du site (une lecture de secours sur GitHub y a peut-être ajouté des prix).
rm -rf "$B" && mkdir -p "$B"
if git fetch -q --depth 1 origin donnees-archives 2>/dev/null; then
  git show FETCH_HEAD:anciens.json > "$B/anciens.json" && git show FETCH_HEAD:archives.json > "$B/archives.json"
  (cd "$S/quand-acheter" && node scripts/archives-fusion.mjs "$B" "$D" "$D") || echo "[archives] fusion impossible, copie du site gardée"
fi
# archives.mjs enregistre ce qu'il trouve toutes les deux minutes : un arrêt brutal ne perd presque rien.
(cd "$S/quand-acheter" && ARCHIVE_MINUTES="${ARCHIVE_MINUTES:-300}" node scripts/archives.mjs) || echo "[archives] arrêt anormal, prix trouvés conservés"
rm -rf "$B" && mkdir -p "$B" && cp "$D/anciens.json" "$D/archives.json" "$B/"
cd "$B" && git init -q -b donnees-archives
# Branche sans le vercel.json de main : sans ce fichier, l'ancien projet Vercel relié au dépôt tenterait de la construire (et échouerait).
echo '{ "git": { "deploymentEnabled": false } }' > vercel.json
git add -A && git -c user.name="serveur-bol" -c user.email="serveur-bol@users.noreply.github.com" commit -qm "[CF-Pages-Skip] Anciens prix $(date -u +%FT%H:%MZ)"
git push -q -f "$DEPOT" donnees-archives:donnees-archives
echo "[archives] déposé $(date -u +%FT%H:%MZ)"
