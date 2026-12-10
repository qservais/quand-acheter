# Assistant d'achat v2 : Claude comprend la demande, puis choisit — conception

Statut : validée par l'utilisateur le 2026-12-11 (« fais tout ce dont on a parlé »). Sites : quandacheter.com (FR) et wanneerkopen.com (NL), même code.

## Pourquoi

L'assistant (bouton « ✦ Assistant d'achat », `src/components/Assistant.tsx`) doit amener le visiteur à **cliquer chez un magasin partenaire** (commission). C'est le critère de réussite choisi par l'utilisateur.

Aujourd'hui il échoue sur une demande simple. « je cherche une batterie pour iphone » donne trois tondeuses. Trois causes, mesurées le 2026-12-11 :

1. **Le rayon est deviné par mots-clés, pas par Claude** (`deviner()` dans `Assistant.tsx`).
   - Les listes `nom` de `/api/assistant.json` contiennent des mots vides comptés 6 points : « une », « pour », « prix », « plus », « bas »…
   - Scores pour la phrase : Tondeuses à gazon 14 (une, batterie, pour), Litières pour chat 13 (pour), Batteries externes 13. « iphone » ne compte nulle part.
   - Claude ne reçoit ensuite que 30 tondeuses.
2. **Aucune question n'est posée.** Une demande vague mérite une précision : batterie MagSafe ou à câble ?
3. **La mise en page des réponses casse sur ordinateur.** Les images n'ont pas la même taille, les noms débordent des cartes, la carte du milieu rétrécit.

## Décisions de l'utilisateur

- **Réussite** : le visiteur clique chez un partenaire. Seuls des modèles en stock chez un marchand affilié sont proposés (déjà le cas : `rayonA()`, jamais Amazon). « Voir chez … » est le bouton principal.
- **Questions** : selon la demande.
  - Demande précise : trois modèles tout de suite.
  - Demande vague : **une seule** question, avec 2 à 4 réponses à toucher (« MagSafe », « Avec câble », « Peu importe »), puis trois modèles.
- **Questions générales** (« quand commencent les soldes ? », « PS5 ou attendre la PS6 ? ») : une réponse courte tirée de nos guides et du calendrier, le lien vers le guide, puis trois produits liés.
- **Approche A**, Claude en deux temps (ci-dessous).
- **Bilingue** dès le départ.
- **Style** : les cartes produit du site (demande précédente : « pourquoi ça n'a pas le même style du site ? »).

## Approches considérées

- **A. Claude en deux temps** (choisie). Un appel pour comprendre la demande, un pour choisir les modèles parmi nos relevés. Environ 1 $ pour 1 000 questions, 2 à 4 s.
- **B. Claude avec outils** (boucle agent : chercher rayon, produits, guides). Plus souple, mais 3 à 5 fois plus cher, 3 à 8 s, moins prévisible.
- **C. Réparer seulement les règles** (mots vides, synonymes). Gratuit, mais ne sait ni poser de question ni répondre aux questions générales. C'est le mode de secours de A.

## Fonctionnement

### Temps 1 — comprendre (`POST /api/assistant-ia`, phase `comprendre`)

Claude Haiku (`claude-haiku-5-5`, sortie structurée zod, effort bas) reçoit :

- la phrase du visiteur ;
- la fiche de compréhension précédente, s'il y en a une (suite de conversation) ;
- la liste des rayons : slug, nom, nombre de modèles en stock — lue côté serveur depuis `/api/assistant.json` via `env.ASSETS` ;
- la liste des guides : slug, titre, description, rayon — un nouveau fichier publié `/api/assistant-guides.json`, ou le même fichier enrichi ;
- les faits datés calculés par le site : prochains soldes (`nextSales()`), prochain Black Friday (`nextBlackFriday()`), et pour chaque rayon ses meilleurs mois (`bestMonths`) et `why`.

Il renvoie une fiche :

```
{ genre: "produit" | "question" | "hors_sujet",
  rayon: slug | null,              // doit exister dans la liste, sinon ignoré
  criteres: { budget_max?: number, marques?: string[], mots?: string[] },  // mots : synonymes utiles, ex. ["magsafe","magnétique","maggo"]
  precision?: { question: string, reponses: string[2..4] },  // seulement si la demande est vague
  reponse?: string,                // genre "question" : 1 à 3 phrases, uniquement à partir des faits et descriptions fournis
  guide?: slug,                    // doit exister
  compris: string }                // moins de 12 mots
```

Le serveur rejette tout slug inconnu. Il n'invente rien.

### Temps 2 — choisir (même appel HTTP si aucune précision n'est demandée)

- Le serveur lit `/api/assistant-rayon/<slug>.json` (données de nos relevés, marchands affiliés seulement).
- Il filtre par `criteres` : budget, marques, présence d'un des `mots` dans le nom. Si moins de 3 modèles restent, il relâche dans cet ordre : mots, puis marques, puis budget.
- Il dit ce qu'il a relâché.
- Claude choisit au plus 3 modèles parmi 30 candidats, avec titre et « pourquoi ». C'est le prompt actuel, inchangé sur le fond.
- Prix, magasin et lien viennent toujours de nos fichiers.
- Si `precision` est présente, le temps 2 attend la réponse du visiteur. La réponse touchée est renvoyée avec la fiche, et le temps 1 la complète.

Le temps 2 passe côté serveur : la page n'envoie plus la liste des candidats, seulement la phrase et la fiche précédente. On évite ainsi qu'une page modifiée envoie de faux produits.

### Mode de secours (sans clé, quota atteint, erreur ou délai > 9 s)

- Le calcul actuel dans le navigateur, avec des listes de mots nettoyées à la publication (`rayonsA()`) :
  - mots vides FR/NL retirés ;
  - seuls le nom du rayon et ses synonymes comptent pour le choisir ;
  - pas de suggestion « Ou plutôt » sans correspondance de nom.
- La réponse le signale discrètement.

### Affichage

- **Une réponse** : la ligne « compris », puis l'avis du moment en une ligne (« Bon moment » / « Mieux vaut attendre septembre »), puis trois cartes produit **identiques à celles du site** (`.product`). En dessous :
  - « Voir chez X ↗ », bouton noir pleine largeur, action principale ;
  - la carte elle-même mène à la fiche, avec l'historique.
- **Ordinateur** : grille de 3 colonnes égales, images carrées de même taille, noms limités à 2 lignes. Le « pourquoi » se place sous le titre de la carte, pas au-dessus de l'image.
- **Téléphone** : cartes en défilement horizontal, une carte et demie visible.
- **Question de précision** : une bulle et 2 à 4 pastilles cliquables, plus un champ libre.
- **Question générale** : la réponse en 1 à 3 phrases, le lien « Lire le guide : … », puis les trois produits du rayon lié.
- **Suivi des clics** : les liens « Voir chez » portent `data-m={marchand}` et `data-z="assistant"`, comme les autres liens marchands. On mesure ainsi les clics de l'assistant dans la table D1 `clics`.

### Néerlandais

- Prompts FR et NL.
- Textes de l'interface dans `nl/textes.json` : `scripts/nl.mjs` doit indiquer 0 manquant.
- Les rayons et guides envoyés à Claude sont ceux du site servi (`env.LANGUE`), adresses NL comprises.

## Contraintes

- **Coût** : Haiku, au plus 2 appels par question. Limites actuelles gardées : 20 questions par visiteur et par jour, 3 000 par jour, empreinte d'IP salée.
- **Latence** : l'animation « Je regarde nos relevés de prix… » couvre l'attente. Au-delà de 9 s, le mode de secours prend le relais.
- **Honnêteté** : aucun prix, aucune caractéristique ni aucune date inventés. Les réponses générales ne s'appuient que sur les faits et descriptions fournis. Le texte légal sous l'assistant dit qu'une IA explique les choix (déjà corrigé, #316).
- **Sécurité** :
  - la phrase du visiteur est traitée comme une donnée (tentative de détourner le prompt → `hors_sujet`) ;
  - même origine exigée ;
  - taille limitée.

## Non-objectifs et anti-objectifs

- **Non-objectifs** : pas de mémoire entre visites, pas de compte. Pas de produits hors de nos relevés, ni Amazon. Pas de conseil financier ou médical.
- **Anti-objectifs** — un échec même si ça « marche » :
  - un produit hors sujet proposé avec assurance (le cas des tondeuses) ;
  - une date de soldes ou un prix inventé ;
  - plus de 2 questions avant de voir un produit.

## Laissé au constructeur

- Les formulations exactes des prompts.
- La mise en cache de la partie fixe du prompt.
- Le format exact des fichiers JSON publiés.
- Les synonymes de secours.
- Les animations d'apparition, en gardant `prefers-reduced-motion`.

## Vérification attendue

Phrases test, sur les deux sites, en ligne :

- « je cherche une batterie pour iphone » → précision MagSafe/câble, puis des batteries externes.
- « une télé OLED 55 pouces moins de 1000 € » → 3 téléviseurs OLED ≤ 1000 €.
- « quand commencent les soldes ? » → dates exactes du calendrier, lien vers le guide des soldes, 3 produits.
- « PS5 ou attendre la PS6 ? » → réponse tirée du guide, 3 PS5.
- « wanneer wordt de PS5 goedkoper » sur wanneerkopen.com.
- « écris-moi un poème » → réponse polie hors sujet, avec des idées de rayons.
- Capture ordinateur 1440 px et téléphone 375 px : cartes alignées, rien ne déborde.

## Arbitrages après relecture (décidés par Claude, l'utilisateur dormait)

- Version France (/fr/) : l'assistant y est masqué pour l'instant (sinon dates de soldes et marchands belges). À reprendre quand la France aura ses partenaires.
- Question générale sans rayon lié (soldes, guides sans rayon) : Claude donne le rayon le plus proche s'il y en a un ; sinon pas de produits, mais des raccourcis vers les rayons populaires.
- Réponse touchée après une précision : ajoutée aux critères (`mots`) sans rappeler le temps 1 ; un seul appel Claude (temps 2). Compte comme une question.
