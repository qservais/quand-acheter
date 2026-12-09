#!/bin/bash
# Lancé chaque matin par cron sur Francky (07:05, heure belge) : relevé Google Search Console (gsc.mjs) pour la page pilote et le pilote.
# Lit une copie de main (~/gsc, lecture seule, clone partiel : serveur/ seulement) et dépose gsc.json dans la branche donnees-gsc.
# La page pilote le lit là ; pilote-metriques.yml le recopie dans pilote/metriques/<jour>.gsc.json. Le serveur n'écrit jamais dans main.
# La clé du compte de service Google reste dans ~/gsc-cle.json (droits 600), jamais dans le dépôt.
set -euo pipefail
exec 9>"$HOME/gsc.verrou"; flock -n 9 || { echo "[gsc] passage précédent encore en cours"; exit 0; }
LIRE=https://github.com/qservais/quand-acheter.git DEPOT=git@github.com:qservais/quand-acheter.git S="$HOME/gsc" B="$HOME/branche-gsc"
if [ ! -d "$S/.git" ]; then
  git clone -q --depth 1 --filter=blob:none --sparse --branch main "$LIRE" "$S"
  git -C "$S" sparse-checkout set quand-acheter/serveur
fi
git -C "$S" fetch -q --depth 1 origin main && git -C "$S" reset -q --hard origin/main
rm -rf "$B" && mkdir -p "$B"
# IPv4 obligatoire : Google refuse les API à l'adresse IPv6 de Francky (403, constaté le 9 décembre 2026), pas à son IPv4.
timeout 15m node --dns-result-order=ipv4first "$S/quand-acheter/serveur/gsc.mjs" "$B/gsc.json"
cd "$B" && git init -q -b donnees-gsc
echo '{ "git": { "deploymentEnabled": false } }' > vercel.json
git add -A && git -c user.name="serveur-bol" -c user.email="serveur-bol@users.noreply.github.com" commit -qm "[CF-Pages-Skip] Search Console $(date -u +%FT%H:%MZ)"
git push -q -f "$DEPOT" donnees-gsc:donnees-gsc
echo "[gsc] déposé $(date -u +%FT%H:%MZ)"
