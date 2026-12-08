#!/bin/bash
# Lancé chaque nuit par cron (04:30, heure belge) : les relevés qui fonctionnent depuis ce serveur (Steam, rayons animaux,
# prix des autres marchands, historique bol). IKEA, Coolblue, Vanden Borre et Mr Bricolage refusent ce serveur : ils restent sur GitHub.
# Lit une copie de main (lecture seule) et dépose les fichiers de data/ qu'ils ont changés dans la branche donnees-releve.
# Le relevé du matin (collect-prices.yml) les réunit aux données du site (scripts/releve-fusion.mjs) et saute ces étapes ;
# un relevé qui a échoué ici, ou un dépôt de plus de 20 heures, est refait sur GitHub.
# « releve.sh indexnow » (cron, 14:40) : prévient les moteurs IndexNow des pages du jour, une fois la publication de la matinée en ligne.
set -euo pipefail
exec 8>"$HOME/releve.verrou"; flock -w 1800 8 || { echo "[releve] passage précédent encore en cours"; exit 0; }
DEPOT=git@github.com:qservais/quand-acheter.git S="$HOME/releve" B="$HOME/branche-releve"
[ -d "$S/.git" ] || git clone -q --depth 1 --branch main "$DEPOT" "$S"
cd "$S"
git fetch -q --depth 1 origin main && git reset -q --hard origin/main && git clean -qfd -- quand-acheter/data
cd quand-acheter
if [ "${1:-}" = "indexnow" ]; then node scripts/indexnow.mjs; exit 0; fi
# Un seul relevé par 12 heures (quota d'appels bol de l'historique) ; FORCER=1 pour un essai à la main.
if [ -z "${FORCER:-}" ] && [ -f "$HOME/releve.dernier" ] && [ $(( $(date +%s) - $(cat "$HOME/releve.dernier") )) -lt 43200 ]; then echo "[releve] déjà fait il y a moins de 12 heures"; exit 0; fi
DEBUT=$(date -u +%FT%TZ) E=""
lancer() { # nom, minutes au plus, commande
  local nom=$1 min=$2 t=$SECONDS; shift 2
  if timeout "${min}m" "$@"; then E="$E\"$nom\":\"ok\","; else E="$E\"$nom\":\"echec\","; fi
  echo "[releve] $nom : $(( (SECONDS - t) / 60 )) min"
}
lancer steam 20 node scripts/steam.mjs
lancer animaux 35 node scripts/animaux.mjs
lancer offres 50 env OFFER_MINUTES=40 node scripts/offers.mjs
lancer bolhist 45 node scripts/bolhist.mjs
VENDEURS=$(node -e 'import("./config/sellers.mjs").then((m) => console.log(JSON.stringify(m.SELLERS.map((s) => s.id))))')
# Fichiers changés ou nouveaux sous data/, copiés tels quels dans la branche.
rm -rf "$B" && mkdir -p "$B"
git ls-files -m -o --exclude-standard -- data | while read -r f; do [ -f "$f" ] || continue; mkdir -p "$B/$(dirname "$f")" && cp "$f" "$B/$f"; done
printf '{"genere":"%s","fin":"%s","source":"%s","scripts":{%s},"vendeurs":%s}\n' "$DEBUT" "$(date -u +%FT%TZ)" "$(git rev-parse HEAD)" "${E%,}" "$VENDEURS" > "$B/etat.json"
cd "$B" && git init -q -b donnees-releve
# Branche sans le vercel.json de main : sans ce fichier, l'ancien projet Vercel relié au dépôt tenterait de la construire (et échouerait).
echo '{ "git": { "deploymentEnabled": false } }' > vercel.json
git add -A && git -c user.name="serveur-bol" -c user.email="serveur-bol@users.noreply.github.com" commit -qm "[CF-Pages-Skip] Relevé du serveur $(date -u +%FT%H:%MZ)"
git push -q -f "$DEPOT" donnees-releve:donnees-releve && date +%s > "$HOME/releve.dernier"
echo "[releve] déposé $(date -u +%FT%H:%MZ) : $(find data -type f | wc -l) fichiers, ${E%,}"
