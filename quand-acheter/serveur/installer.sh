#!/bin/bash
# Installation du lecteur de flux bol sur un serveur Debian ou Ubuntu neuf (VPS OVH). À lancer une fois, en root (sudo).
# Protège le serveur (durcir.sh), puis crée l'utilisateur « bolflux », sa clé de déploiement GitHub, le fichier d'identifiants (.env),
# la tâche des flux (toutes les deux heures), celle des photos bol (chaque heure), celle des anciens prix et l'horloge de secours (chaque heure).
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
for f in bol-flux.sh archives.sh releve.sh photos.sh alertes.sh gsc.sh horloge.sh; do
  curl -fsSL https://raw.githubusercontent.com/qservais/quand-acheter/main/quand-acheter/serveur/$f -o $H/$f
  chown bolflux: $H/$f && chmod 700 $H/$f
done
if [ ! -d $H/donnees/.git ]; then sudo -u bolflux git init -q -b donnees-bol $H/donnees && sudo -u bolflux git -C $H/donnees remote add origin $DEPOT; fi
# Flux bol et Awin : toutes les deux heures, une demi-heure après chaque nouveau flux bol (prêt vers 01:10, 05:10, 07:10… 23:10 ; pas de 03:10),
# comme bol le conseille ; 23:40 plutôt que 23:30, heure d'un éventuel redémarrage de sécurité. flux-journee.yml applique leurs prix en journée.
printf '30 1,5,7,9,11,13,15,17,19,21 * * * bolflux /home/bolflux/bol-flux.sh >> /home/bolflux/bol-flux.log 2>&1\n40 23 * * * bolflux /home/bolflux/bol-flux.sh >> /home/bolflux/bol-flux.log 2>&1\n' > /etc/cron.d/bol-flux
# Photos en grand des fiches bol : 150 fiches par heure (photos.sh).
echo '10 * * * * bolflux /home/bolflux/photos.sh >> /home/bolflux/photos.log 2>&1' > /etc/cron.d/photos
# Anciens prix : toutes les 6 heures, 5 heures de lecture au plus (archives.sh).
echo '20 */6 * * * bolflux /home/bolflux/archives.sh >> /home/bolflux/archives.log 2>&1' > /etc/cron.d/archives
# Relevés de nuit qui fonctionnent depuis ce serveur (releve.sh), puis IndexNow une fois la publication de la matinée en ligne.
echo '30 4 * * * bolflux /home/bolflux/releve.sh >> /home/bolflux/releve.log 2>&1' > /etc/cron.d/releve
echo '40 14 * * * bolflux /home/bolflux/releve.sh indexnow >> /home/bolflux/releve.log 2>&1' >> /etc/cron.d/releve
# Alertes de baisse (e-mails puis notifications du navigateur), chaque matin après la publication du relevé : alertes.sh.
echo '15 8 * * * bolflux /home/bolflux/alertes.sh >> /home/bolflux/alertes.log 2>&1' > /etc/cron.d/alertes
# Search Console (clics, requêtes, positions) pour la page pilote et le pilote, chaque matin : gsc.sh (clé Google dans ~/gsc-cle.json).
echo '5 7 * * * bolflux /home/bolflux/gsc.sh >> /home/bolflux/gsc.log 2>&1' > /etc/cron.d/gsc
# Horloge de secours : GitHub ne lance plus les horaires du dépôt ; un push sur la branche horloge, à :50, lance horloge.yml (horloge.sh).
echo '50 * * * * bolflux /home/bolflux/horloge.sh >> /home/bolflux/horloge.log 2>&1' > /etc/cron.d/horloge
# Journaux : une rotation par semaine, huit semaines gardées (compressées).
printf '/home/bolflux/*.log {\n  weekly\n  rotate 8\n  compress\n  delaycompress\n  missingok\n  notifempty\n  copytruncate\n  su bolflux bolflux\n}\n' > /etc/logrotate.d/bolflux
echo
echo "Adresse IPv4 du serveur (à enregistrer chez bol) : $(curl -4 -fsS https://api.ipify.org || hostname -I)"
echo "Clé de déploiement (à ajouter au dépôt GitHub, avec écriture) :"
cat $H/.ssh/id_ed25519.pub
echo
echo "Reste : sudo nano /home/bolflux/.env (identifiant et mot de passe du flux bol, clé des flux Awin), puis un essai :"
echo "  sudo -u bolflux -i ./bol-flux.sh"
