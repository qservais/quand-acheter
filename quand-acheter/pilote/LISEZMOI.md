# Le pilote, en bref

Un agent Claude tourne chaque jour vers 9 h 30 (heure belge) dans le cloud. Il lit `REGLES.md`, `OBJECTIFS.md`, `JOURNAL.md` et les métriques du matin, répare ce qui est cassé, fait 1 à 3 améliorations par PR, et écrit un résumé dans le ticket « Journal du pilote ».

| Fichier | Rôle |
|---|---|
| `OBJECTIFS.md` | Le cap, les chiffres suivis, les priorités |
| `REGLES.md` | Ce que le pilote fait seul, ce qu'il demande, ce qu'il ne fait jamais |
| `PROMPT.md` | Ses consignes, étape par étape |
| `COMMISSIONS.md` | Ce que rapporte chaque rayon (grille Amazon.com.be), pour départager les tâches |
| `JOURNAL.md` | Ce qu'il a fait, pourquoi, et l'effet attendu |
| `metriques.mjs` | Relève visites, clics, programmes Awin et Daisycon (workflow `pilote-metriques.yml`, 6 h 20) |
| `decisions.mjs`, `decisions.json` | Relais des choix faits sur la page pilote, et leur trace |
| `usage-jour.mjs` | Résume l'usage des 7 derniers jours (rebond, défilement, carte de chaleur des clics, clics morts et rageurs) dans `metriques/<jour>.usage.json` (même workflow) |
| `metriques/` | Un fichier par jour. Les montants sont chiffrés (`.enc`) car le dépôt est public |

Pour l'arrêter : désactiver la tâche sur https://claude.ai/code/routines.
Pour lui parler : bouton **« Écrire au pilote »** sur quandacheter.com/pilote/admin (le message devient un ticket `demande` dans l'heure, traité au passage suivant), commenter le ticket « Journal du pilote », ou répondre dans un ticket `à décider`.
Pour valider d'un clic : **https://quandacheter.com/pilote/admin** (l’ancienne adresse /pilote y renvoie) (mot de passe : secret Cloudflare Pages `PILOTE_MOT_DE_PASSE`, choisi par le propriétaire). Un seul espace : en haut l’argent (une ligne par partenaire : Amazon BE et FR, bol, annonceurs Awin, programmes Daisycon, Costway via Effinity pas encore branché), les clics et le trafic ; dans les onglets, propositions, questions et alertes à valider, chiffres (clics en direct, visites), ventes (bol lu automatiquement par l'API de rapports, Awin, Daisycon) et journal ; les choix sont transmis à GitHub dans l'heure par `pilote-decisions.yml` et gardés dans `decisions.json`. Le dépôt est public : ce que vous écrivez là devient public aussi. Après 30 mots de passe faux dans la journée, la page se ferme jusqu'au lendemain.

## Les clés (créées par le propriétaire le 7 décembre 2026)

Le pilote ne crée et ne touche aucune clé. Rangez-les vous-même dans GitHub : dépôt → *Settings* → *Secrets and variables* → *Actions* → *New repository secret*.

| Secret GitHub | Où le créer | Droits | Sert à |
|---|---|---|---|
| `CLOUDFLARE_API_TOKEN` | dash.cloudflare.com → *Mon profil* → *Jetons d'API* → *Créer un jeton* → *Jeton personnalisé* | Compte → **D1 → Lecture** ; Compte → **Account Analytics → Lecture**. Ressource : votre compte seulement | Clics (base `clics`) et visites (Web Analytics) |
| `CLOUDFLARE_ACCOUNT_ID` | dash.cloudflare.com → *Workers & Pages* → colonne de droite, « ID de compte » | — | Dire à l'API quel compte lire |
| `AWIN_API_TOKEN` | ui.awin.com → menu de votre profil (en haut à droite) → *API Credentials* → afficher le jeton | Lecture seule (c'est le seul type) | Programmes acceptés ou en attente, ventes et commissions |
| `DAISYCON_CLIENT_ID` | my.daisycon.com → *Developer* → application « QuandAcheter pilote » → *Client ID* | Lecture des données de l'éditeur | Connexion OAuth de la page pilote. Recopié dans les Workers par le workflow « Secrets des Workers » |
| `DAISYCON_CLIENT_SECRET` | Même page, *Client secret* (affiché une seule fois à la création) | — | Idem. Ensuite, bouton « Connecter Daisycon » sur quandacheter.com/pilote/admin (onglet Ventes) : les jetons restent dans la base D1 du site |

`PILOTE_CLE` (facultative, pas mise en place) : une phrase au hasard, à mettre à l'identique dans les secrets GitHub et dans les variables de l'environnement cloud du pilote. Avec elle, le pilote lirait aussi les montants des commissions, chiffrés. Sans elle, il voit le nombre de ventes par marchand, ce qui suffit pour décider ; les montants restent dans Awin.

### Pas de clé possible (pour l'instant)

- **Amazon Partenaires** : Amazon n'offre pas d'API pour les gains. Si vous voulez que le pilote les suive, collez une capture de *Rapports* dans le ticket Journal le lundi.
- **bol** : commandes et commissions lues par l'API de rapports du programme partenaire (`affiliate/reports/v2/order-report`), avec sa propre clé `BOL_RAPPORT_ID` / `BOL_RAPPORT_SECRET` (créée dans partner.bol.com > Account > Open API ; la clé du catalogue n'y a pas accès, et inversement). Le Worker les lit à 6 h 10 et 14 h 10 UTC (`functions/pilote/bol.js`) ; l'état de la dernière lecture est dans les métriques (`bol.synchro`). Le dépôt du rapport .xlsx reste un secours.
- **Google Search Console** : lue chaque matin par Francky (le serveur OVH, `serveur/gsc.sh`) avec un compte de service Google dont la clé reste sur le serveur (`/home/bolflux/gsc-cle.json`, jamais dans GitHub). Résultat dans la branche `donnees-gsc`, onglet Recherche de la page pilote, et `metriques/<jour>.gsc.json` pour le pilote. Mise en place : `serveur/LISEZMOI.md`, section Search Console.

## Noms néerlandais sur le site français

`node scripts/noms-neerlandais.mjs` liste les fiches bol dont le nom contient encore du néerlandais (marques et modèles compris : à trier à la main). Les traductions vont dans `config/noms-fr.json`. À passer une fois par semaine : bol ajoute des fiches chaque jour.
