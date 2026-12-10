# Francky, le serveur des flux marchands (bol, Awin), des anciens prix, de la Search Console et de l'horloge de secours

Le serveur s'appelle **Francky** (nom donné le 9 décembre 2026) : VPS OVH, hôte `vps-c18a087c.vps.ovh.ca`, utilisateur des tâches `bolflux`.

bol n'ouvre son flux produits (tout le catalogue, prix belges, mis à jour toutes les deux heures) qu'à une seule adresse IPv4 fixe.
Les relevés GitHub changent d'adresse à chaque passage : un petit VPS OVH télécharge donc le flux.

## Toutes les deux heures

bol refait son flux toutes les deux heures (prêt vers 01:10, 05:10, 07:10… 23:10 ; pas de 03:10) et conseille de le lire une demi-heure après.
Awin limite ses flux à 5 téléchargements simultanés et 5 fois le même flux par heure, et demande de ne retélécharger un flux que s'il a changé.

1. 01:30, 05:30, 07:30… 21:30 et 23:40, heure belge (11 passages par jour ; 23:40 plutôt que 23:30, heure d'un éventuel redémarrage de sécurité) : `bol-flux.sh` (cron) récupère la branche `donnees-bol` du dépôt.
2. `bol-flux.mjs` télécharge les groupes de produits bol et garde les codes-barres de `eans.txt` (prix belge, vendeur bol ou partenaire).
   Le décodage occupe un cœur : trois groupes sont lus à la fois (`BOL_PARALLELE`), 13 à 15 minutes au lieu de 37.
   `awin-flux.mjs` fait de même avec le flux de chaque annonceur Awin qui nous a acceptés (Coolblue…), si la clé `AWIN_FEED_KEY` est remplie.
   Un flux Awin n'est retéléchargé que si sa date « Last Imported » a changé ; sinon la copie de `~/cache-awin` est relue.
3. Le résultat, `bol-flux.json` et `awin-flux.json`, est renvoyé dans la branche `donnees-bol`, qui garde un seul commit, avec `etat.json` (réussite de chaque flux, disque, redémarrage en attente).
4. Le relevé du matin (collect-prices.yml) applique ces prix s'ils ont moins de 26 heures. Il remet ensuite dans la branche la liste des codes-barres et la dernière version du lecteur.
5. En journée, `flux-journee.yml` (chaque heure à :05 UTC, de 5 h à 22 h) applique les prix des passages suivants s'ils ont changé et lance aussitôt la publication.

Le relevé des pages de ces boutiques reste sur GitHub : depuis le serveur, bol, Fnac et IKEA répondent 403, Coolblue une page anti-robot et Vanden Borre ne répond pas (essais des 7 et 8 décembre 2026). Les autres relevés passent la nuit par le serveur (« Relevés de nuit » plus bas).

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

## Flux Awin

La clé des flux se trouve dans Awin, menu Outils > Create-a-Feed : c'est le texte après `apikey/` dans un lien de téléchargement, ou le long code dans l'adresse « Détails du téléchargement de flux » (`…/publisher/3171293/<clé>/1/feedList`). Ce n'est pas la clé de l'API éditeur. Elle se met dans `/home/bolflux/.env` sur la ligne `AWIN_FEED_KEY=''`, entre apostrophes.
Un annonceur Awin n'est utilisé que s'il a son numéro dans `config/merchants.mjs` (champ `awin`, par exemple Coolblue `85165`).
Le lecteur prend le lien de chaque flux dans la liste d'Awin : format Awin classique et nouveau format Google (« Enhanced ») sont lus tous les deux.
Flux disponibles : `sudo -u bolflux -i bash -c 'cd donnees && set -a && . ~/.env && node awin-flux.mjs --liste'`.
En-têtes du premier flux : même commande avec `--colonnes`.

Le lecteur écrit aussi `catalogue.json` : tous les produits neufs des flux belges en français (Coolblue : environ 16 600), avec leur nom néerlandais.
Le relevé du site y relie les fiches Coolblue par leur numéro (prix du jour, code-barres manquant) et crée chaque jour au plus 150 nouvelles fiches (`scripts/bol-flux-appliquer.mjs`).
Le flux Coolblue n'a pas de colonne de stock : le délai de livraison en tient lieu (« livré demain » en stock, « Pre-order » non).

## Photos bol en grand (`photos.sh`)

Le catalogue bol ne donne qu'une vignette de 250 × 200. Chaque heure (:10), `photos.sh` demande les photos en grand de 150 fiches bol qui n'en ont pas encore
à notre `/api/bol?media=` (public, aucun secret ici) : au plus 300 appels sur les 1 200 par heure que bol autorise, le reste pour les prix en direct des visiteurs.
Il lit une copie de `main` (`~/photos`) et dépose `photos.json` complété dans la branche `donnees-photos` ; `flux-journee.yml` et le relevé du matin
le réunissent à `data/photos.json` (`scripts/photos-fusion.mjs`). Les nouvelles fiches bol sont prises au fil des passages. Suivi : `/home/bolflux/photos.log`.

## Relevés de nuit (`releve.sh`)

Chaque nuit à 04:30, `releve.sh` lance sur une copie de `main` (`~/releve`) les relevés qui fonctionnent depuis ce serveur : Steam, rayons animaux (Zooplus, Maxi Zoo), prix des autres marchands (Alternate, Gomibo, Electro Depot) et historique bol. Il dépose les fichiers de `data/` qu'ils ont changés dans la branche `donnees-releve`, avec `etat.json` (relevés réussis ou ratés).
Le relevé du matin sur GitHub les réunit aux données du site (`scripts/releve-fusion.mjs` : prix réunis par date, rien n'est perdu) et saute ces étapes. Un relevé raté ici, ou un dépôt de plus de 20 heures, est refait sur GitHub comme avant.
IKEA, Coolblue (pages), Vanden Borre et Mr Bricolage refusent l'adresse de ce serveur : ils restent sur GitHub (Mr Bricolage refuse aussi GitHub depuis le 4 décembre 2026).
À 14:40, `releve.sh indexnow` prévient les moteurs IndexNow (Bing…) des pages dont le prix a bougé, une fois la publication de la matinée en ligne.
Suivi : `/home/bolflux/releve.log`. Essai à la main : `sudo -u bolflux -i env FORCER=1 ./releve.sh` (sinon, un seul passage par 12 heures).
Les scripts `bol-flux.sh`, `archives.sh`, `releve.sh`, `photos.sh`, `alertes.sh`, `gsc.sh` et `horloge.sh` sont des copies : après les avoir changés dans le dépôt, les réinstaller (copie dans un nouveau fichier puis `mv`, un passage peut être en cours).

## Alertes de baisse (`alertes.sh`)

Chaque matin à 08:15 (heure belge), `alertes.sh` met à jour sa copie de `main` (`~/alertes`, clone https partiel : `scripts`, `functions`, `config`, sans npm), charge `~/.env` puis lance :
1. `scripts/alertes.mjs` : e-mails de baisse par Brevo, seulement si `BREVO_API_KEY` est remplie ;
2. `scripts/push-envoi.mjs` : notifications du navigateur. Il lit les abonnés des deux sites par `https://quandacheter.com/api/push/lot` (clé `PUSH_LOT_CLE`), les prix du jour de chaque site (`/api/prix/<k>.json`), envoie au plus une notification par abonné (clé privée `VAPID_PRIVATE`, qui ne vit qu'ici), puis renvoie au Worker les références annoncées et les abonnements morts.

Les clés (`VAPID_PUBLIC`, `VAPID_PRIVATE`, `PUSH_LOT_CLE`, et au besoin `BREVO_API_KEY`) se posent depuis le Mac, à la racine du dépôt : `node quand-acheter/scripts/cles-alertes.mjs`. Il les écrit dans `/home/bolflux/.env` par SSH et range la clé publique et `PUSH_LOT_CLE` dans GitHub pour les Workers.
Suivi : `/home/bolflux/alertes.log`. Essai sans rien envoyer : `sudo -u bolflux -i env APERCU=1 ./alertes.sh`.
Installation sur le serveur existant : copier `alertes.sh` dans `/home/bolflux/` (propriétaire bolflux, droits 700) et la ligne `15 8 * * * bolflux /home/bolflux/alertes.sh >> /home/bolflux/alertes.log 2>&1` dans `/etc/cron.d/alertes` (le serveur est à l'heure de Bruxelles, voir `installer.sh`).

## Search Console (`gsc.sh`)

Chaque matin à 07:05 (heure belge), `gsc.sh` met à jour sa copie de `main` (`~/gsc`, clone https partiel : `serveur/` seulement) et lance `serveur/gsc.mjs`.
Il lit Google Search Console avec un compte de service en lecture seule (portée `webmasters.readonly`) : 28 derniers jours de données disponibles (jusqu'à J-3, les jours plus récents sont incomplets) comparés aux 28 d'avant, pour `quandacheter.com` et `wanneerkopen.com` (propriété de domaine `sc-domain:` si elle existe, sinon l'adresse https).
Le résultat, `gsc.json` (totaux, jours, requêtes, pages, pays, recherches par pays France et Belgique (`parPays`), pages /fr/ (`pagesFr`), appareils et des pistes : requêtes presque en première page, bien placées mais peu cliquées, nouvelles, pages en baisse), part dans la branche `donnees-gsc` (un seul commit). La page pilote (onglet Recherche) le lit là ; `pilote-metriques.yml` le recopie chaque matin dans `pilote/metriques/<jour>.gsc.json` pour le pilote.

La clé du compte de service est **uniquement** sur Francky : `/home/bolflux/gsc-cle.json` (propriétaire bolflux, droits 600). Ne jamais la mettre dans le dépôt ni dans GitHub. Sans clé, `gsc.json` est quand même déposé, avec `manque`.
Mise en place de la clé (par le propriétaire) : Google Cloud → projet → activer « Google Search Console API » → compte de service → clé JSON ; dans la Search Console, Paramètres → Utilisateurs et autorisations → ajouter l'adresse du compte de service, autorisation « Restreint », pour chaque propriété ; puis, depuis le Mac :
`scp -i ~/.ssh/ovh_bolflux <clé>.json ubuntu@51.161.177.120:/tmp/gsc.json && ssh -i ~/.ssh/ovh_bolflux ubuntu@51.161.177.120 'sudo install -o bolflux -g bolflux -m 600 /tmp/gsc.json /home/bolflux/gsc-cle.json && rm /tmp/gsc.json && sudo -u bolflux -i ./gsc.sh'`.
Deux pièges constatés le 9 décembre 2026 :
- Google refuse l'adresse IPv6 de Francky (page HTML « 403. That's an error » sur toutes les API, alors que l'IPv4 passe). `gsc.sh` lance donc Node avec `--dns-result-order=ipv4first` ; toute autre API Google appelée depuis Francky en a besoin aussi.
- La Search Console refuse d'ajouter un compte de service récent (« adresse e-mail introuvable », bug Google depuis mai 2026). Contournement utilisé : OAuth Playground (portée `https://www.googleapis.com/auth/siteverification`, connecté avec le compte propriétaire), `GET` puis `PUT https://www.googleapis.com/siteVerification/v1/webResource/dns%3A%2F%2F<domaine>` avec le corps `{"site":{"identifier":"<domaine>","type":"INET_DOMAIN"},"owners":[<propriétaires actuels>, "<adresse du compte de service>"]}` ; puis, avec la clé (portée `https://www.googleapis.com/auth/webmasters`), `PUT https://www.googleapis.com/webmasters/v3/sites/sc-domain%3A<domaine>` pour que la propriété apparaisse dans sa liste. Le compte est alors **propriétaire** (invisible dans la liste des utilisateurs de l'interface) : si la clé fuit, refaire le `PUT` siteVerification sans lui et supprimer la clé dans Google Cloud.

Suivi : `/home/bolflux/gsc.log`. Installation sur le serveur existant : copier `gsc.sh` dans `/home/bolflux/` (bolflux, 700) et la ligne `5 7 * * * bolflux /home/bolflux/gsc.sh >> /home/bolflux/gsc.log 2>&1` dans `/etc/cron.d/gsc`.

## Anciens prix (Wayback Machine, Common Crawl)

Toutes les 6 heures, `archives.sh` (cron, 5 heures de lecture au plus) :
1. met à jour sa copie du site (`~/site`, branche `main`, lecture seule) ;
2. reprend les anciens prix déjà trouvés (branche `donnees-archives`), réunis à ceux du site (`scripts/archives-fusion.mjs`) ;
3. lance `scripts/archives.mjs`, qui lit les pages produits archivées et garde un prix par produit et par mois ;
4. dépose `anciens.json` et `archives.json` dans la branche `donnees-archives`.

Chaque matin, le workflow `archives.yml` recopie ces deux fichiers dans le site. Si le serveur se tait depuis trois jours, le workflow reprend le dimanche soir l'ancienne lecture sur GitHub.
Suivi : `/home/bolflux/archives.log`. Essai à la main : `sudo -u bolflux -i env ARCHIVE_MINUTES=10 ./archives.sh`.

## Horloge de secours (`horloge.sh`)

Depuis le 9 décembre 2026 (05:51 UTC), GitHub ne déclenche plus aucun horaire (`schedule`) de ce dépôt ; les lancements à la main et les push marchent.
Chaque heure à :50, `horloge.sh` pousse sur la branche `horloge` un commit orphelin d'une seule révision (`vercel.json` qui coupe Vercel, message `[CF-Pages-Skip]`)
avec une copie de `.github/workflows/horloge.yml` prise dans `main` : GitHub lit le workflow dans le commit poussé, et ce push le lance.
`horloge.yml` lance `scripts/horloge.mjs`, qui lit les `cron` de tous les workflows de `main` (heure UTC) et, pour chaque horaire tombé depuis le passage précédent
(fenêtre de 90 minutes), lance le workflow (`workflow_dispatch`, ref `main`) s'il n'a eu aucune exécution depuis, quel que soit l'événement.
Les workflows dont le comportement dépend de l'horaire (`collect-prices`, `publier`, `archives`, `alertes`, `rappels`) reçoivent l'entrée `horloge` (le cron remplacé) et se conduisent comme un passage programmé.
Un workflow sans `workflow_dispatch` ou avec une entrée obligatoire est signalé et sauté. Si le planificateur de GitHub revient, ses passages comptent : rien n'est lancé deux fois
(les horaires de moins de 20 minutes lui sont alors laissés). Journal de chaque passage : onglet Actions, « Horloge de secours ».
Suivi côté serveur : `/home/bolflux/horloge.log`. Essai à la main : `sudo -u bolflux -i ./horloge.sh` ; essai sans rien lancer : `gh workflow run horloge.yml -f essai=true`.
Installation sur le serveur existant : copier `horloge.sh` dans `/home/bolflux/` (bolflux, 700) et la ligne `50 * * * * bolflux /home/bolflux/horloge.sh >> /home/bolflux/horloge.log 2>&1` dans `/etc/cron.d/horloge`.
Pour l'arrêter quand GitHub aura réparé ses horaires : `sudo rm /etc/cron.d/horloge` (sans risque de le laisser tourner : il ne lance que ce qui a sauté).

## Sécurité

`durcir.sh` (lancé par l'installation, à relancer sans risque : `curl -fsSL …/serveur/durcir.sh | sudo bash`) :
pare-feu (seul SSH entre), SSH par clé seulement et sans root, fail2ban (5 essais ratés en 10 minutes : une heure de blocage),
mises à jour de sécurité chaque jour avec redémarrage si besoin à 23:30. En cas de clé SSH perdue : console KVM de l'espace client OVH.

## Veille

`veille.yml` (09:20, 15:20 et 21:20 à Bruxelles) lance `scripts/veille.mjs` : flux bol et Awin relus depuis moins de 14 heures et assez fournis,
anciens prix déposés depuis moins de 14 heures, disque, relevé du jour, dernières publications, les deux sites.
Un problème ouvre le ticket « Veille : quelque chose ne tourne plus » (étiquette alerte, avec une mention qui envoie une notification) ; il se ferme tout seul ensuite.
Un changement fusionné resté plus d'une heure et demie sans publication relance la publication.
