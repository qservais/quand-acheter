# Serveur du flux bol

bol n'ouvre son flux produits (tout le catalogue, prix belges, mis à jour toutes les deux heures) qu'à une seule adresse IPv4 fixe.
Les relevés GitHub changent d'adresse à chaque passage : un petit VPS OVH télécharge donc le flux chaque nuit.

## Chaque nuit

1. 01:45, heure belge : `bol-flux.sh` (cron) récupère la branche `donnees-bol` du dépôt.
2. `bol-flux.mjs` télécharge les groupes de produits bol et garde les codes-barres de `eans.txt` (prix belge, vendeur bol ou partenaire).
3. Le résultat, `bol-flux.json`, est renvoyé dans la branche `donnees-bol`, qui garde un seul commit.
4. Le relevé quotidien (collect-prices.yml) applique ces prix s'ils ont moins de 26 heures. Il remet ensuite dans la branche la liste des codes-barres et la dernière version du lecteur.

## Installation (une fois)

Sur un VPS Debian ou Ubuntu neuf :

```bash
curl -fsSL https://raw.githubusercontent.com/qservais/quand-acheter/main/quand-acheter/serveur/installer.sh | sudo bash
```

L'installation affiche l'adresse IPv4 du serveur et sa clé de déploiement.
- L'adresse IPv4 s'enregistre dans l'espace partenaire bol, sous Productfeed. Elle est prise en compte en une heure.
- La clé de déploiement s'ajoute au dépôt GitHub, avec écriture.

Ensuite :
- Mettre l'identifiant et le mot de passe du flux dans `/home/bolflux/.env`, entre apostrophes : `sudo nano /home/bolflux/.env`.
- Faire un essai : `sudo -u bolflux -i ./bol-flux.sh`. Le résultat de chaque nuit est dans `/home/bolflux/bol-flux.log`.

Vérifier les noms de colonnes du flux : `sudo -u bolflux -i bash -c 'cd donnees && set -a && . ~/.env && node bol-flux.mjs --colonnes'`.
