# Le pilote, en bref

Un agent Claude tourne chaque jour vers 9 h 30 (heure belge) dans le cloud. Il lit `REGLES.md`, `OBJECTIFS.md`, `JOURNAL.md` et les métriques du matin, répare ce qui est cassé, fait 1 à 3 améliorations par PR, et écrit un résumé dans le ticket « Journal du pilote ».

| Fichier | Rôle |
|---|---|
| `OBJECTIFS.md` | Le cap, les chiffres suivis, les priorités |
| `REGLES.md` | Ce que le pilote fait seul, ce qu'il demande, ce qu'il ne fait jamais |
| `PROMPT.md` | Ses consignes, étape par étape |
| `JOURNAL.md` | Ce qu'il a fait, pourquoi, et l'effet attendu |
| `metriques.mjs` | Relève visites, clics et programmes Awin (workflow `pilote-metriques.yml`, 6 h 20) |
| `metriques/` | Un fichier par jour. Les montants sont chiffrés (`.enc`) car le dépôt est public |

Pour l'arrêter : désactiver la tâche sur https://claude.ai/code/routines.
Pour lui parler : commenter le ticket « Journal du pilote », ou répondre dans un ticket `à décider`.

## Les clés à créer (par vous)

Le pilote ne crée et ne touche aucune clé. Rangez-les vous-même dans GitHub : dépôt → *Settings* → *Secrets and variables* → *Actions* → *New repository secret*.

| Secret GitHub | Où le créer | Droits | Sert à |
|---|---|---|---|
| `CLOUDFLARE_API_TOKEN` | dash.cloudflare.com → *Mon profil* → *Jetons d'API* → *Créer un jeton* → *Jeton personnalisé* | Compte → **D1 → Lecture** ; Compte → **Account Analytics → Lecture**. Ressource : votre compte seulement | Clics (base `clics`) et visites (Web Analytics) |
| `CLOUDFLARE_ACCOUNT_ID` | dash.cloudflare.com → *Workers & Pages* → colonne de droite, « ID de compte » | — | Dire à l'API quel compte lire |
| `AWIN_API_TOKEN` | ui.awin.com → menu de votre profil (en haut à droite) → *API Credentials* → afficher le jeton | Lecture seule (c'est le seul type) | Programmes acceptés ou en attente, ventes et commissions |
| `PILOTE_CLE` | Une phrase longue et au hasard que vous inventez (par exemple 6 mots sans lien) | — | Chiffrer les montants avant de les mettre dans le dépôt public |

`PILOTE_CLE` se met aussi, à l'identique, dans les variables d'environnement du pilote : claude.ai/code → *Environnements* → « Default » → *Variables d'environnement* → `PILOTE_CLE=<la même phrase>`. Sans elle, le pilote voit les visites et les clics mais pas les montants.

Si la lecture des clics renvoie une erreur 403 dans le workflow, le jeton Cloudflare a besoin de **D1 → Modification** au lieu de Lecture (certaines requêtes D1 l'exigent). Le script ne fait que des `SELECT`.

### Pas de clé possible (pour l'instant)

- **Amazon Partenaires** : Amazon n'offre pas d'API pour les gains. Si vous voulez que le pilote les suive, collez une capture de *Rapports* dans le ticket Journal le lundi.
- **bol** : je n'ai pas trouvé d'API publique pour les commissions du programme partenaire. Si votre espace partenaire propose une clé « rapportage », dites-le dans le ticket Journal ; sinon, même solution qu'Amazon.
- **Google Search Console** (plus tard, utile pour le référencement) : demande un compte de service Google. Le pilote ouvrira un ticket `à décider` le moment venu.
