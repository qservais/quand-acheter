#!/bin/bash
# Horloge de secours, lancée par cron à :50 de chaque heure : GitHub ne déclenche plus les horaires (schedule) du dépôt depuis le 9 décembre 2026.
# Pousse un commit orphelin d'une seule révision sur la branche « horloge » ; ce push lance .github/workflows/horloge.yml,
# qui lance les workflows dont un horaire est tombé et qui n'ont pas tourné depuis. Le serveur n'écrit jamais dans main.
set -euo pipefail
exec 9>"$HOME/horloge.verrou"; flock -n 9 || { echo "[horloge] passage précédent encore en cours"; exit 0; }
DEPOT=git@github.com:qservais/quand-acheter.git B="$HOME/branche-horloge" W=.github/workflows/horloge.yml C="$HOME/horloge.yml"
# GitHub lit le workflow dans le commit poussé : copie de celui de main (la précédente si GitHub ne répond pas).
if curl -fsS --max-time 30 "https://raw.githubusercontent.com/qservais/quand-acheter/main/$W" -o "$C.neuf" && grep -q 'branches: \[horloge\]' "$C.neuf"; then
  mv "$C.neuf" "$C"
else
  rm -f "$C.neuf"; echo "[horloge] $W illisible dans main, copie précédente gardée"
fi
[ -s "$C" ] || { echo "[horloge] aucune copie de $W"; exit 1; }
rm -rf "$B" && mkdir -p "$B/.github/workflows" && cp "$C" "$B/$W"
cd "$B" && git init -q -b horloge
# Branche sans le vercel.json de main : sans ce fichier, l'ancien projet Vercel relié au dépôt tenterait de la construire (et échouerait).
echo '{ "git": { "deploymentEnabled": false } }' > vercel.json
git add -A && git -c user.name="serveur-bol" -c user.email="serveur-bol@users.noreply.github.com" commit -qm "[CF-Pages-Skip] Horloge $(date -u +%FT%H:%MZ)"
git push -q -f "$DEPOT" horloge:horloge
echo "[horloge] poussé $(date -u +%FT%H:%MZ)"
