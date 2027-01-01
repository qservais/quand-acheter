# Chute dans Google : diagnostic du 1er janvier 2027

Remplace l'audit du 22/12/2026 sur deux points : quandacheter.com **a** été déclassé, et la mise à jour en cause n'est pas celle de janvier.
Sources : Search Console lu le 1/01/2027, inspection de 96 adresses, lecture de 95 564 pages construites. Chaque ligne dit si c'est un fait ou une hypothèse.

## Ce qui s'est passé

| Site | Avant | Après | Ce que Google a fait |
|---|---|---|---|
| quandacheter.com | 2 760 affichages, 36 clics le 20/12 | 174 le 21/12, puis 14 à 87 par jour | Pages **sorties de l'index** |
| wanneerkopen.com | 540 affichages le 8/12 | 31 le 9/12, puis 16 à 102 par jour | Pages **gardées, mais reculées** de la position 18 à 40-58 |

Ordinateur, mobile et tablette chutent le même jour. Les réponses IA de Google aussi : 407 à 510 affichages par jour du 14 au 20/12, 74 le 21/12, 9 au plus depuis le 24/12.

### Inspection de 96 adresses (échantillon choisi à la main, pas un sondage)

| | Indexées | Explorées, non indexées | Inconnues de Google | Détectées, non indexées | Vues en noindex |
|---|---|---|---|---|---|
| quandacheter.com (70) | 17 | 29 | 21 | 0 | 3 |
| wanneerkopen.com (26) | 21 | 0 | 2 | 3 | 0 |

- **Fait.** Aucune panne : sur les pages que Google a visitées, lecture réussie, robots autorisés, canonique de Google identique à la nôtre.
- **Fait.** Beaucoup de pages sont sorties **sans nouvelle visite de Google** : dernière visite le 6/12 pour `/baisses/`, le 8/12 pour le rayon smartphones, le 17/12 pour le Galaxy S25. Une modification du site le 21/12 ne peut donc pas l'expliquer.
- **Fait.** Google visite peu. Sur 10 fiches ouvertes, 5 lui sont inconnues et 2 sont gardées dans leur ancien état « noindex » (visites du 30/11 et du 2/12). Sur 10 fiches fermées le 27/12 ou avant, 2 sont encore indexées, vues pour la dernière fois les 12 et 13/12. Le tri du 27/12 n'est donc pas encore vu partout.

## Pourquoi

| Date | Site | Google |
|---|---|---|
| 30/11 au 20/12 | de 2 982 à 36 699 fiches | |
| 2 au 18/12 | | mise à jour principale |
| 8 au 9/12 | wanneerkopen chute le 9 | mise à jour anti-spam |
| 21/12 | quandacheter chute | rien d'annoncé |

- **Hypothèse la plus solide.** Google a jugé l'ensemble du site, pas une page : trop de fiches créées en trois semaines depuis des flux marchands, sur un domaine presque sans lien entrant. Ses règles visent les pages produites en masse avec peu de valeur ajoutée, même traduites.
- **Appuis.** wanneerkopen chute pendant la mise à jour anti-spam ; quandacheter trois jours après la mise à jour principale ; les deux chutes touchent tous les gabarits.
- **Ce qui n'est pas prouvé.** Google ne donne pas de cause. Le passé de spam du domaine (2023) a pu jouer. Les incohérences corrigées plus bas n'expliquent pas une chute aussi brutale.

Sources : [fin de la mise à jour principale](https://www.searchenginejournal.com/google-december-2026-core-update-complete/602140/), [mise à jour anti-spam](https://keywordseverywhere.com/news/google-algorithm-updates/december-2026-spam-update/), [règles de Google](https://developers.google.com/search/docs/essentials/spam-policies).

## Ce que les pages disaient à Google

| Contrôle | Belgique | Néerlandais | France, après correction |
|---|---|---|---|
| Pages construites | 44 206 | 40 973 (construction arrêtée avant la fin) | 10 385 |
| Ouvertes à Google, dont fiches | 10 589, dont 9 245 | 7 026, dont 6 230 | 1 396 au plan, dont 583 |
| Plan du site : page fermée, ou canonique ailleurs | 0 | non contrôlé | 0 |
| hreflang posé sur une page fermée | 339 | 24 763 | 0 |
| Lien vers une page `/fr/` absente ou fermée | 268 | non contrôlé | sans objet |
| Ouvertes mais absentes du plan | 2 | non contrôlé | 0 |

Corrigé : hreflang retirés des pages fermées (le visiteur garde son changement de langue) ; hreflang de `/fr/french-days/` vers une page qui n'existe pas ; `/assistant/` et `/newsletter/` ajoutées au plan ; `/extension/` reliée depuis le pied de page ; section France signalée à IndexNow ; pages belges et néerlandaises qui ne citent plus que les pages `/fr/` présentes dans le plan de la France en ligne (`PLAN_FR`) ; `/fr/newsletter/`, hors plan mais ouverte, fermée.
Non changé : 276 des 583 fiches `/fr/` ouvertes ont une jumelle belge fermée depuis le 27/12. Les fermer aussi est un choix de Quentin ; les deux pages ne se citent simplement plus.
Gardé par `scripts/verifier-seo.mjs`, lancé à chaque publication sur les trois sites.

## D'où venaient les clics (7 au 20/12, 496 clics)

- **France 350 clics, Belgique 75.** Les Français arrivaient surtout sur les pages belges : `/quand-acheter/ps5/` 35 clics, sa version `/fr/` 5.
- **75 pages donnaient 260 clics sur 496.** Presque toutes : « quand acheter », rayons, guides. Une seule fiche produit parmi elles.
- À renforcer d'abord : PS5, iPad, Switch 2, Galaxy S25, iPhone, TV Sony, TV Samsung, TV LG, Galaxy Tab, Xbox ; rayons tablettes, ordinateurs portables, lave-linge, smartphones, téléviseurs.

## Dans les IA

- **Fait.** 11 questions d'acheteur passées dans un moteur de recherche web le 1/01 (9 en français, 2 en néerlandais) : notre site n'apparaît dans aucune, pas même en cherchant son nom. Test-Achats apparaît dans 6.
- **Limite.** Ce n'est pas un test de ChatGPT, Perplexity ou Gemini : pas d'accès depuis cette session.
- **Conséquence.** Les réponses IA de Google suivent l'index. Tant que les pages en sont sorties, soigner leur format pour les IA ne rend rien.

## Suivi

| | 20/12 | 30/12 | 8/01 | 31/01 | 31/03 |
|---|---|---|---|---|---|
| quandacheter, affichages par jour | 2 760 | 29 | | | |
| wanneerkopen, affichages par jour | entre 16 et 102 | entre 16 et 102 | | | |
| Pages suivies indexées, sur 20 | non relevé | 0 | | | |
| Incohérences relevées à la publication | | 25 102 hreflang | | | |

Les 20 pages suivies sont celles trouvées hors de l'index le 1/01 : `/quand-acheter/` ps5, ipad, switch-2, samsung-galaxy-s25, iphone, tv-sony ; `/soldes/`, `/soldes/dates/` ; rayons téléviseurs, tablettes, consoles, smartphones ; guides Galaxy S26 et iPad Air ; `/fr/` rayon téléviseurs et PS5 ; `/comparer/playstation-5-ou-xbox-series/` ; une fiche IKEA Pax ; `/baisses/`, `/calendrier/`.
