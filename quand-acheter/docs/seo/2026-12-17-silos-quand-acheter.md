# Silos « quand acheter » TV et Apple, et calendrier éditorial — 17 décembre 2026

But : une mère par requête générique, des filles chacune sur leur propre requête, et des articles qui ne reprennent ni l'une ni les autres. Chaque page porte une donnée tirée des prix relevés et un visuel ; une page sans historique suffisant reste en ligne, hors index et hors plan du site, et dit depuis quand nous relevons. Aucune date ni année écrite dans le code des pages : tout se recalcule à chaque publication.

## Point de départ (Search Console, 3 derniers mois)

- /meilleur-moment-pour-acheter/televiseurs/ : 418 impressions, position 12,1. Quatre adresses se disputaient « quand acheter une tv » (positions 4 à 9), dont les pages « pas cher » et « entre X et Y € » du rayon, qui posaient la même question dans leur FAQ.
- « quand acheter un iphone » : position 8,5. « acheter un mac » : position 16.
- /quand-acheter/ps5/ : 22 clics, position 5,6 ; « quand acheter une ps5 » disputée par /consoles/ et le guide « PS5 ou attendre la PS6 ».
- « meilleur moment pour acheter un ipad » : /tablettes/ et /quand-acheter/ipad/.
- « quand sort le prochain iphone » : 480 recherches par mois en France.

## Règles communes

- Une requête cible par adresse : titre, h1 et questions de FAQ propres. Les pages « meilleur … pas cher » et « … entre X et Y € » ne posent plus « Quand acheter {rayon} ? » (elles gardent le lien vers la mère).
- Ouverture aux moteurs des nouvelles familles (`seuil`, `src/lib/families.ts`, `ouverture`), comptée sur nos relevés seulement (les prix d'archive, épars, n'ouvrent rien) : 8 fiches en stock, 30 jours entre notre premier relevé de la famille et le dernier, et 2 fiches suivies chacune depuis 30 jours. Sinon : `noindex`, hors plan du site, et aucun lien vers la page (menu, accueil, fiches produit, pages marque et budget, recherche, `llms.txt`, maillage : `ouvertes()`), et la page affiche « Prix relevés chaque jour depuis le … ». Nos relevés quotidiens commencent le 29/11/2026 : au 17/12, aucune famille `seuil` n'est ouverte ; elles s'ouvriront seules à la première publication qui passe le seuil (au plus tôt le 29/12/2026).
- Mois favorables : saisis à la main (`config/families.mjs`, `config/categories.mjs`), donc libellés « repère habituel, pas encore mesuré par nos relevés » sur les pages famille, la mère TV et le hub Apple.
- « Au plus bas » (`src/lib/tv-silo.ts`, `etat`) : prix du jour au plus bas connu ET au moins 2 % sous le plus haut de nos relevés, fiche suivie depuis 14 jours de nos relevés. Un prix qui n'a jamais bougé compte à part (« prix stable »).
- Fil d'Ariane et JSON-LD : Accueil / Quand acheter / mère / page. FAQPage sur chaque page.
- Jamais de classement selon la commission : la priorité « produits chers » a seulement décidé quels silos construire.

## Silo TV

| Page | Requête cible | Donnée unique | Visuel | Indexée |
|---|---|---|---|---|
| /meilleur-moment-pour-acheter/televiseurs/ (mère) | quand acheter une TV, meilleur moment pour acheter une TV | constat daté en tête : TV au plus bas après une baisse (17/12 : 7 sur 112 suivies, 6 à prix stable), écart médian entre gammes avec ce qu'il compte (17/12 : 9 paires de TV OLED LG, séries B, C et G, gamme 2025 −31 % contre 2026), soldes et CES | cycle de l'année (CES, arrivée en magasin, soldes, Black Friday, mois en cours) + chiffres clés + gabarit des tailles | oui |
| /quand-acheter/tv-43-pouces/ … tv-75-pouces/ | quand acheter une TV {n} pouces | fourchette du jour, médiane, plus bas relevé daté (archives et prix du jour compris), modèles au plus bas, prix stables, paires de la taille ; tout sur les mêmes fiches (diagonale lisible) | fourchette de prix (un point par fiche, au plus bas en vert) | selon le seuil (17/12 : aucune, relevés depuis le 29/11) |
| /quand-acheter/tv-oled/, tv-lg/, tv-samsung/, tv-sony/, tv-tcl/ | quand acheter une TV OLED / LG / Samsung / Sony / TCL | mêmes chiffres sur la marque ou la dalle ; paires de la marque | fourchette + gabarit des tailles de la marque | oui |
| /guides/tv-attendre-ces-nouveaux-modeles/ (nouveau) | faut-il attendre le CES, quand sortent les nouveaux modèles TV {année} | calendrier daté (CES, soldes, arrivée en magasin, Black Friday) ; tableaux des paires groupés par années réelles (17/12 : 9 paires de TV OLED LG 2025/2026, médiane −31 % ; 1 paire Sony Bravia 8 2024/2025, −37 %) | cycle des fabricants avec les dates du CES, des soldes et du Black Friday | si le groupe le plus récent a 5 paires au moins (`PAIRES_MIN`) ; oui le 17/12 |
| /guides/televiseur-annee-precedente/ | acheter le téléviseur de l'année précédente | le conseil « gamme d'avant ou non » (angle propre, inchangé) ; le guide CES y renvoie | – | oui, relié au silo |

Données : `src/lib/tv-silo.ts` (paires, chiffres, verdict), `config/tv-cycle.mjs` (dates du CES par édition, phases générales), `config/families.mjs` (`tv(n)`).

## Silo Apple

| Page | Requête cible | Donnée unique | Visuel | Indexée |
|---|---|---|---|---|
| /quand-acheter/apple/ (hub, Belgique) | quand acheter un produit Apple | une ligne par gamme : verdict du mois (repère habituel), prix d'entrée dans les générations suivies (un iPhone SE, un iPad Air 2 ou un MacBook Pro M1 de vendeur tiers ne compte pas : `suivies`), génération la plus récente, son prix d'entrée et depuis quand ; lien seulement vers les pages ouvertes | cycle des annonces Apple + repères de première apparition + rumeurs à part | oui |
| /quand-acheter/iphone/ (mère) | quand acheter un iPhone, meilleur moment, baisse de prix iPhone, quand sort le prochain iPhone | générations vues (date du premier prix connu) ; rumeurs datées et sourcées à part | cycle des annonces + liste des générations | oui |
| /quand-acheter/iphone-16/, -17/, -18/ | quand acheter l'iPhone {n}, prix iPhone {n} | courbe du plus bas prix du jour à la capacité la plus vendue ; écart à capacité égale avec la génération voisine (sinon « stockages différents, pas d'écart calculé ») | courbe | oui |
| /quand-acheter/iphone-air/ | quand acheter un iPhone Air | prix du jour, générations | fourchette | non (relevé depuis le 10/12) |
| /quand-acheter/macbook/ (mère Mac portable) | quand acheter un MacBook, quand acheter un Mac | familles du site ; question « Quand acheter un Mac ? » | – | oui |
| /quand-acheter/macbook-air/, macbook-pro/ | quand acheter un MacBook Air / Pro | générations de puce, écart à configuration égale (taille, mémoire, stockage) | tableau puce d'avant / nouvelle + fourchette (générations suivies) | non au 17/12 (relevés depuis le 29/11) |
| /quand-acheter/imac/, mac-mini/ | quand acheter un iMac / un Mac mini | générations, écarts | fourchette | non (relevés depuis le 7-8/12) |
| /quand-acheter/ipad/ (mère) + ipad-air/, ipad-pro/, ipad-mini/ | quand acheter un iPad (Air, Pro, mini) | générations par année de modèle, écart à capacité égale | liste des générations + fourchette (générations suivies) | mère oui ; filles non au 17/12 (relevés depuis le 29-30/11) |

`config/apple-cycle.mjs` sépare les faits (comment reconnaître une génération ; rythme général) des rumeurs (texte, échéance, source, date de saisie). Les dates de première apparition sont lues dans data/products, jamais écrites. Les rumeurs disparaissent seules 120 jours après leur saisie.

Articles : pas de nouvel article « Quand sort le prochain iPhone, et faut-il attendre ? » : il aurait doublé le bloc de la mère iPhone (même requête) et le guide existant « iPhone 17 ou attendre l'iPhone 18 », qui reçoit le bloc de données (générations, rumeurs) ; son texte ne donne plus de date non confirmée (la date de mars 2027 rapportée par ETNews est dans `RUMEURS`, libellée, sourcée et masquée après 120 jours). Pas d'« effet de la sortie de l'iPhone 18 sur le prix de l'iPhone 17 » : la date du 6/11/2026 n'est que la première apparition dans nos données, et les prix d'avant sont des archives éparses (un seul modèle relevé dans le mois précédent) : rien d'honnête à mesurer. Pas d'article « MacBook Air ou MacBook Pro : lequel baisse le plus ? » : nos relevés quotidiens commencent le 29/11/2026 et seules 5 fiches MacBook ont 30 jours d'historique ; rien ne permet encore de dire lequel baisse le plus. Le guide « Quand acheter un MacBook ? » (même requête que la mère) devient « MacBook : génération précédente, offre éducation ou nouvelle puce ? ».

## Gains rapides traités

- PS5 : hors périmètre de ce silo (le silo consoles s'en occupe) ; le guide PS6 garde sa question.
- TV et tous les rayons : plus de question « Quand acheter {rayon} ? » dans les pages « pas cher » et fourchettes de prix.
- iPad : /quand-acheter/ipad/ devient la mère de ses filles ; le rayon tablettes garde « quand acheter une tablette ».

## Variantes

- France (/fr/) : les familles existent si elles ont 3 fiches livrables en France (sans bol) ; jumelle hreflang seulement si la page France est ouverte aux moteurs (`src/lib/france.ts`, `versFr`). Hub Apple et article CES : Belgique seulement.
- Néerlandais : familles `nl: false` et hub absents (`FAMILLES_FR`, `scripts/nl.mjs` `PAS_NL`, `nl/patchs.mjs`) ; blocs des silos réservés au français. Titres iPhone traduits (`nl/textes-silos.json`).

## Calendrier éditorial

**TV**
- Fin décembre : vérifier l'ouverture des pages de taille et des filles Apple (seuil de 30 jours de nos relevés, au plus tôt le 29/12/2026).
- Début janvier (CES ; 6-9 janvier 2027) : vérifier `config/tv-cycle.mjs` (saisir l'édition suivante dès l'annonce), relire la mère et l'article CES ; pousser l'article sur les réseaux.
- Janvier (soldes) : la mère affiche les soldes ; contrôler la part au plus bas.
- Mars à juin (arrivée des gammes) : les paires changent d'année toutes seules (gamme N contre N-1) ; vérifier que la lecture des noms reconnaît les nouvelles séries (Samsung : lettre finale de l'année ; LG : chiffre après la lettre) et compléter `serie()` dans `src/lib/tv-silo.ts` si une marque manque (Sony, TCL, Hisense, Philips).
- Novembre (Black Friday) : relire titres et extraits de la mère et des tailles.

**Apple**
- Printemps (Mac, iPad, iPhone d'entrée de gamme) et septembre (iPhone) : à chaque keynote, retirer de `config/apple-cycle.mjs` la rumeur devenue fait, ajouter la génération (motif `re`) si son nom n'est pas reconnu, saisir les nouvelles rumeurs avec source et date.
- Tous les 120 jours au plus : ressaisir ou retirer les rumeurs (elles se masquent seules).

## File d'attente des silos suivants (par priorité)

1. Consoles : PS5 (mère /quand-acheter/ps5/), Switch 2, Xbox ; guide PS6 relié.
2. PC portables (hors Mac) : tailles et usages, rentrée et Black Friday.
3. Galaxy S : cycle de février, S25 / S26 / S27.
4. Smartphones (Android) : Pixel, Galaxy A.
5. Électroménager : lave-linge, réfrigérateurs, aspirateurs.
6. Écouteurs : AirPods, Sony, Bose.
