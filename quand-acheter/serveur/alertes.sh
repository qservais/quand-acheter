#!/bin/bash
# Lancé chaque matin par cron (08:15, heure belge) : alertes de baisse de prix. Les e-mails partent de GitHub (.github/workflows/alertes.yml) ;
# ici seulement si BREVO_API_KEY est dans le .env (ne pas la mettre aux deux endroits : double envoi)
# puis notifications du navigateur (scripts/push-envoi.mjs, avec VAPID_PUBLIC, VAPID_PRIVATE et PUSH_LOT_CLE).
# Lit une copie de main (~/alertes, lecture seule, clone https partiel : scripts, functions et config seulement). Aucune dépendance npm.
# APERCU=1 : ce qui partirait, sans rien envoyer ni modifier. Code de sortie non nul si l'une des deux étapes échoue.
set -euo pipefail
exec 8>"$HOME/alertes.verrou"; flock -w 600 8 || { echo "[alertes] passage précédent encore en cours"; exit 0; }
DEPOT=https://github.com/qservais/quand-acheter.git S="$HOME/alertes"
journal() { echo "[alertes] $(date '+%F %T') $*"; }
if [ ! -d "$S/.git" ]; then
  git clone -q --depth 1 --filter=blob:none --sparse --branch main "$DEPOT" "$S"
  git -C "$S" sparse-checkout set quand-acheter/scripts quand-acheter/functions quand-acheter/config
fi
git -C "$S" fetch -q --depth 1 origin main && git -C "$S" reset -q --hard origin/main
set -a; . "$HOME/.env"; set +a
cd "$S/quand-acheter"
journal "début ($(git rev-parse --short HEAD))"
E=0
if [ -n "${BREVO_API_KEY:-}" ] && [ -f scripts/alertes.mjs ]; then
  timeout 30m node scripts/alertes.mjs || { journal "e-mails : échec"; E=1; }
else journal "e-mails : BREVO_API_KEY absente ou scripts/alertes.mjs manquant, étape sautée"; fi
timeout 30m node scripts/push-envoi.mjs || { journal "notifications : échec"; E=1; }
journal "fin"
exit $E
