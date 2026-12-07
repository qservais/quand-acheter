#!/bin/bash
# Protections de base du serveur, à relancer sans risque (sudo bash durcir.sh) ; installer.sh l'appelle aussi.
#  - pare-feu : seul SSH entre, tout peut sortir (flux marchands, GitHub, archives) ;
#  - SSH par clé seulement (si une clé est bien installée, sinon on se fermerait la porte), pas de connexion root ;
#  - fail2ban : une adresse qui rate 5 connexions en 10 minutes est bloquée une heure ;
#  - mises à jour de sécurité chaque jour, redémarrage si besoin à 23:30 (entre deux passages des archives, avant les flux de nuit).
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
apt-get install -y -qq ufw fail2ban unattended-upgrades >/dev/null

ufw default deny incoming >/dev/null
ufw default allow outgoing >/dev/null
ufw allow OpenSSH >/dev/null
ufw --force enable >/dev/null

# Le premier fichier lu l'emporte : « 00- » passe avant le réglage d'origine (50-cloud-init.conf).
if [ -s /home/ubuntu/.ssh/authorized_keys ] || [ -s /root/.ssh/authorized_keys ]; then
  printf 'PasswordAuthentication no\nKbdInteractiveAuthentication no\nPermitRootLogin no\nMaxAuthTries 3\n' > /etc/ssh/sshd_config.d/00-durci.conf
  sshd -t && (systemctl reload ssh 2>/dev/null || systemctl reload sshd)
else
  echo "Aucune clé SSH installée : connexion par mot de passe laissée ouverte."
fi

printf '[sshd]\nenabled = true\nbackend = systemd\nmaxretry = 5\nfindtime = 10m\nbantime = 1h\n' > /etc/fail2ban/jail.d/sshd.local
systemctl enable -q fail2ban && systemctl restart fail2ban

printf 'APT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Unattended-Upgrade "1";\nAPT::Periodic::AutocleanInterval "7";\n' > /etc/apt/apt.conf.d/20auto-upgrades
printf 'Unattended-Upgrade::Automatic-Reboot "true";\nUnattended-Upgrade::Automatic-Reboot-Time "23:30";\nUnattended-Upgrade::Remove-Unused-Dependencies "true";\n' > /etc/apt/apt.conf.d/52quand-acheter
systemctl enable -q --now unattended-upgrades

echo "Pare-feu : $(ufw status | head -1) · SSH par mot de passe : $(sshd -T | awk '/^passwordauthentication/{print $2}') · fail2ban : $(systemctl is-active fail2ban) · mises à jour automatiques : $(systemctl is-active unattended-upgrades)"
