# Audit des gabarits : fiches, rayons, haut de page (14 décembre 2026)

Relevé automatique (Playwright, ordinateur 1440×900 et iPhone 13) sur 12 rayons et leur première fiche, pour BE et FR, et 8 rayons et fiches pour NL, plus des captures à la main.

## Pourquoi la France avait d'autres gabarits
`src/app/fr/page.tsx` et `src/app/fr/meilleur-moment-pour-acheter/[cat]/page.tsx` étaient des pages propres à la France. `scripts/france.mjs` les fait gagner sur leurs jumelles belges : l'accueil et les rayons France n'avaient ni grille en haut de page, ni filtres, ni habillage. Les deux pages sont supprimées (PR 415 et 417) : la France reprend les gabarits belges, avec les soldes françaises (`france/patchs.mjs`) et un bloc « Comparer les prix en France ».

## Constats et corrections
| Site | Page | Constat | Correction |
|---|---|---|---|
| FR | Accueil | Liste de textes, sans les sections | Accueil belge (PR 415) |
| FR | Rayons | Grille hors écran sur les 12 rayons, ordinateur et mobile | Gabarit belge (PR 417) |
| FR | Rayons | Jusqu'à 8 cartes sans photo (photos Costway bloquées hors de leur site) | Cartes avec photo d'abord, icône à la place de la case vide |
| FR | Fiches sans prix | Aucun bouton en avant ; logo Amazon.fr absent ; bouton mobile sur trois lignes | Bouton vers une boutique rémunérée, logo, barre d'achat sur une ligne (PR 416, 417) |
| FR | En-tête | Assistant d'achat masqué | Réactivé avec les données françaises (`/fr/api/`) |
| BE, FR, NL | Rayons meubles, animaux, sport, brico | Décorations des compteurs qui barrent les chiffres | Décorations retirées du format compact (`premier-ecran.css`) |
| BE, FR, NL | Rayons | « 240 produits » contre « Produits suivis 334 » | « 240 sur N modèles » quand la grille est plafonnée |
| NL | Filtres | Textes restés en français (« Mémoire vive », « 18 à 24 Go »…) | 63 traductions ajoutées |

## Voulu, à garder
- Habillage du haut de rayon par univers (high-tech, meubles, animaux, cuisine…) : même structure partout (titre, avis, compteurs, filtres, grille), seul le décor change (`src/lib/facings/univers.tsx`).
- Mobile : menu et recherche dans la barre du bas sur les rayons, dans l'en-tête sur les fiches ; barre d'achat fixée en bas des fiches.

## Reste ouvert
- Prix Amazon : aucune source (pas de PA-API, pas de Keepa) ; les liens Amazon restent sans prix.
- Vérification complète des versions France et NL après publication (seuls des échantillons ont été construits).

## Audit complet en ligne (15 décembre 2026, iPhone 13 simulé)

Pages : tous les rayons des trois sites (BE 144, FR 132, NL 144) et 60 fiches tirées au hasard par site (600 pages).

- Aucune erreur : toutes les pages répondent 200, ont un titre visible en haut d'écran, pas de débordement horizontal, pas d'image cassée au-dessus du pli, pas de français sur wanneerkopen.com.
- Même gabarit partout : chaque rayon commence par fil d'Ariane, titre, sous-titre, bloc du haut, puis la grille ; chaque fiche par fil d'Ariane, bloc produit, offres, barre d'achat. Les écarts relevés viennent des données (filtres A-Z, puces, FAQ présents ou non), pas d'un autre gabarit.
- Hauts spécialisés voulus, identiques sur les trois sites : cartes à collectionner (`tcg-haut`), LEGO (`lg-haut`), jeux et puzzles (`jt-haut`, pas en France faute de prix français).
- Un produit visible au-dessus du pli sur tous les rayons.
- Défaut corrigé : la barre de tri (ordinateur) et le bouton Filtres (téléphone) n'apparaissaient qu'après chargement du script et poussaient la grille de 80 à 153 px sous le premier écran. Une réserve de même hauteur est maintenant rendue d'emblée.

### Fiches France : les 480 (15 décembre)
Toutes les fiches du plan du site France, en ligne sur iPhone simulé : 480 sur 480 répondent, titre visible, même gabarit que la Belgique (bloc produit, offres, barre d'achat), aucun débordement, aucune image cassée au-dessus du pli.

### Pourquoi la France n'avait pas le gabarit belge
La variante France (`scripts/france.mjs`) reprend le code belge, mais l'ancienne section `/fr/` d'avant le site France avait ses propres pages : `src/app/fr/page.tsx` (accueil en liste de textes) et une page rayon `fr/…/[cat]/page.tsx` avec sa grille à elle. Le script les gardait au lieu de servir les pages belges. #417 les a supprimées : accueil, rayons et fiches France passent par les mêmes composants que la Belgique, seuls les textes et les prix changent (`france/patchs.mjs`).

### Limites
Fiches belges et néerlandaises : 60 tirées au hasard par site (sur environ 35 000 chacune), toutes sur le même gabarit. Un passage sur toutes prendrait plusieurs heures de rendu ; à lancer après la prochaine publication si besoin.

### Contenu de toutes les fiches (15 décembre)
Contrôle des 69 500 fiches belges et néerlandaises et des 480 fiches France : prix de la jauge égal au prix le plus bas, badge « Le moins cher » sur l'offre la moins chère et en stock, photo présente, pas de français sur wanneerkopen.com.
- « indisponible » en français dans la légende du graphique de prix sur 2 200 fiches néerlandaises : traduit (« niet op voorraad »).
- 296 fiches France sur 480 sans photo (images Costway bloquées hors de leur site) : bandeau compact avec l'icône du rayon (#431). 62 fiches BE/NL sans photo, même traitement.
- Badge « Le moins cher » : aucune erreur.
- « versions » en français sur les cartes groupées de tous les rayons néerlandais : traduit (« versies »).
- Rayons France sans photo (Costway) : déshumidificateurs, massage, dessertes, fitness, poussettes, pianos ; cartes avec icône du rayon (#415).
- 5 fiches belges dont la jauge diffère du prix le plus bas : leur seule offre est épuisée (la jauge garde le dernier prix en stock). Pas de correction.

### Rayons France contre Belgique, rayon par rayon (132 rayons communs)
Comparaison des blocs de chaque rayon France avec le même rayon belge :
- 26 identiques.
- 64 avec un bloc en plus en France : « Comparer les prix en France » (voulu).
- 59 sans le dépliant « Tous les modèles suivis » en France : il n'apparaît qu'au-delà de 240 modèles, seuil que les rayons France n'atteignent pas (voulu).
- 3 sans les liens « Par modèle », « Par budget » ou « Comparer » en France : la version France ne publie aucune page de modèle, de budget ou de comparaison pour ces trois rayons (elle en publie 47, 64 et 136 pour les autres).
Aucun rayon France ne s'écarte autrement du gabarit belge.

## Gabarit des pages catégories, toutes pages (15 décembre)

Rendu en ligne de toutes les pages catégories (BE 144, FR 132, NL 144), ordinateur 1366×800 et iPhone 390×844.

- Squelette identique sur les trois sites : en-tête, bandeau, grille, puis questions, FAQ, calendrier annuel, rail.
- Les « gabarits différents » viennent de blocs optionnels qui dépendent des données du rayon : index « Tous les modèles » (plus de 240 modèles), puces de filtres rapides, guide, liens Par modèle / budget / Comparer, saison (France), recettes. BE a 31 combinaisons, NL 26, FR 19.
- Au-dessus de la ligne de flottaison : la première carte produit est toujours visible, mais sa position varie de 421 à 670 px sur ordinateur et de 410 à 591 px sur téléphone selon les blocs présents.
- Aucune erreur, aucun rayon sans carte visible au premier écran.
- Cause des écarts de position (ordinateur, Belgique) : 81 rayons à 562 px ; +12 px pour l'univers cuisine et +24 px pour l'univers meubles (habillage d'en-tête propre à l'univers, voulu) ; cartes à collectionner à 618-670 px (en-tête spécifique, voulu) ; ordinateurs portables à 620 px car ses 10 filtres passent sur deux lignes. Forcer les filtres sur une ligne rend leurs valeurs illisibles (« T… ») : non retenu.

## Pourquoi la France n'avait pas le gabarit belge

L'ancienne section `/fr/` avait ses propres pages d'accueil et de rayon (`src/app/fr/page.tsx` et son propre gabarit de rayon), écrites à part et déjà présentes avant le 12 décembre. Les optimisations du gabarit belge (en-tête d'univers, barre de tri, grille, encarts) ont été faites dans les pages belges uniquement. Ces copies françaises ne les recevaient donc pas. Le 14 décembre, #417 les a supprimées : la version France est maintenant construite à partir des pages belges (`scripts/france.mjs`), ce qui rend un nouvel écart impossible sans modifier le gabarit commun.
