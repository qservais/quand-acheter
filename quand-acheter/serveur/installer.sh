#!/bin/bash
# Installation du lecteur de flux bol sur un serveur Debian ou Ubuntu neuf (VPS OVH). À lancer une fois, en root (sudo).
# Protège le serveur (durcir.sh), puis crée l'utilisateur « bolflux », sa clé de déploiement GitHub, le fichier d'identifiants (.env),
# la tâche des flux (toutes les 6 heures) et celle des anciens prix.
set -euo pipefail
DEPOT=git@github.com:qservais/quand-acheter.git
apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq git curl nodejs ca-certificates >/dev/null
timedatectl set-timezone Europe/Brussels || true
# Pare-feu, SSH par clé seulement, fail2ban, mises à jour de sécurité automatiques.
curl -fsSL https://raw.githubusercontent.com/qservais/quand-acheter/main/quand-acheter/serveur/durcir.sh | bash
id bolflux >/dev/null 2>&1 || useradd -m -s /bin/bash bolflux
H=/home/bolflux
sudo -u bolflux mkdir -p $H/.ssh && chmod 700 $H/.ssh
[ -f $H/.ssh/id_ed25519 ] || sudo -u bolflux ssh-keygen -q -t ed25519 -N "" -C "serveur-bol" -f $H/.ssh/id_ed25519
ssh-keyscan -t ed25519 github.com 2>/dev/null > $H/.ssh/known_hosts && chown bolflux: $H/.ssh/known_hosts
if [ ! -f $H/.env ]; then printf "BOL_FEED_USER=''\nBOL_FEED_PASS=''\nAWIN_FEED_KEY=''\n" > $H/.env; fi
chown bolflux: $H/.env && chmod 600 $H/.env
for f in bol-flux.sh archives.sh releve.sh alertes.sh; do
  curl -fsSL https://raw.githubusercontent.com/qservais/quand-acheter/main/quand-acheter/serveur/$f -o $H/$f
  chown bolflux: $H/$f && chmod 700 $H/$f
done
if [ ! -d $H/donnees/.git ]; then sudo -u bolflux git init -q -b donnees-bol $H/donnees && sudo -u bolflux git -C $H/donnees remote add origin $DEPOT; fi
# Flux bol et Awin : toutes les 6 heures (le flux bol change toutes les deux heures) ; flux-journee.yml applique leurs prix en journée.
echo '45 1,7,13,19 * * * bolflux /home/bolflux/bol-flux.sh >> /home/bolflux/bol-flux.log 2>&1' > /etc/cron.d/bol-flux
# Anciens prix : toutes les 6 heures, 5 heures de lecture au plus (archives.sh).
echo '20 */6 * * * bolflux /home/bolflux/archives.sh >> /home/bolflux/archives.log 2>&1' > /etc/cron.d/archives
# Relevés de nuit qui fonctionnent depuis ce serveur (releve.sh), puis IndexNow une fois la publication de la matinée en ligne.
echo '30 4 * * * bolflux /home/bolflux/releve.sh >> /home/bolflux/releve.log 2>&1' > /etc/cron.d/releve
echo '40 14 * * * bolflux /home/bolflux/releve.sh indexnow >> /home/bolflux/releve.log 2>&1' >> /etc/cron.d/releve
# Alertes de baisse (e-mails puis notifications du navigateur), chaque matin après la publication du relevé : alertes.sh.
echo '15 8 * * * bolflux /home/bolflux/alertes.sh >> /home/bolflux/alertes.log 2>&1' > /etc/cron.d/alertes
# Journaux : une rotation par semaine, huit semaines gardées (compressées).
printf '/home/bolflux/*.log {\n  weekly\n  rotate 8\n  compress\n  delaycompress\n  missingok\n  notifempty\n  copytruncate\n  su bolflux bolflux\n}\n' > /etc/logrotate.d/bolflux
echo
echo "Adresse IPv4 du serveur (à enregistrer chez bol) : $(curl -4 -fsS https://api.ipify.org || hostname -I)"
echo "Clé de déploiement (à ajouter au dépôt GitHub, avec écriture) :"
cat $H/.ssh/id_ed25519.pub
echo
echo "Reste : sudo nano /home/bolflux/.env (identifiant et mot de passe du flux bol, clé des flux Awin), puis un essai :"
echo "  sudo -u bolflux -i ./bol-flux.sh"
