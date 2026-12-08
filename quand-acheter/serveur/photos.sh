#!/bin/bash
# Lancé chaque heure par cron (:10) : photos en grand des fiches bol qui n'en ont pas encore (scripts/photos.mjs, par notre /api/bol?media=, public).
# bol coupe son API au-delà de 1 200 appels par heure et une fiche coûte 1 ou 2 appels : 150 fiches par passage (≤ 300 appels),
# le reste pour les prix en direct des visiteurs et le relevé du matin. Les nouvelles fiches bol sont prises au fil des passages.
# Lit une copie de main (~/photos) et dépose data/photos.json complété dans la branche donnees-photos (un seul commit) ;
# flux-journee.yml et le relevé du matin le réunissent aux données du site (scripts/photos-fusion.mjs).
set -euo pipefail
exec 9>"$HOME/photos.verrou"; flock -n 9 || { echo "[photos] passage précédent encore en cours"; exit 0; }
DEPOT=git@github.com:qservais/quand-acheter.git S="$HOME/photos" B="$HOME/branche-photos"
[ -d "$S/.git" ] || git clone -q --depth 1 --branch main "$DEPOT" "$S"
cd "$S"
git fetch -q --depth 1 origin main && git reset -q --hard origin/main && git clean -qfd -- quand-acheter/data
cd quand-acheter
# Photos déjà trouvées ici mais pas encore reprises par le site.
rm -rf "$B"
git clone -q --depth 1 --branch donnees-photos "$DEPOT" "$B" 2>/dev/null && node scripts/photos-fusion.mjs "$B" || mkdir -p "$B"
avant=$(sha1sum data/photos.json | cut -d' ' -f1)
PHOTOS_VDB=0 BOL_PHOTOS="${BOL_PHOTOS:-150}" node scripts/photos.mjs
[ "$(sha1sum data/photos.json | cut -d' ' -f1)" = "$avant" ] && [ -f "$B/photos.json" ] && { echo "[photos] rien de neuf"; exit 0; }
rm -rf "$B" && mkdir -p "$B" && cp data/photos.json "$B/photos.json"
cd "$B" && git init -q -b donnees-photos
# Branche sans le vercel.json de main : sans ce fichier, l'ancien projet Vercel relié au dépôt tenterait de la construire (et échouerait).
echo '{ "git": { "deploymentEnabled": false } }' > vercel.json
git add -A && git -c user.name="serveur-bol" -c user.email="serveur-bol@users.noreply.github.com" commit -qm "[CF-Pages-Skip] Photos bol du serveur $(date -u +%FT%H:%MZ)"
git push -q -f "$DEPOT" donnees-photos:donnees-photos
echo "[photos] déposé $(date -u +%FT%H:%MZ)"
