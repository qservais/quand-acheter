# wanneerkopen.com : diagnostic et plan ×10 — 20 décembre 2026

But : multiplier par dix le trafic Google du site néerlandais. Base : 57 clics en trois semaines, soit environ 80 par mois au rythme d'avant la chute. Cible : 600 à 800 clics par mois.

## Diagnostic

Les deux sites ont le même âge : quandacheter.com a des données Search Console depuis le 29 novembre, wanneerkopen.com depuis le 1er décembre. Jusqu'au 8 décembre, le néerlandais suivait la courbe du français à moitié du volume.

Le 9 décembre, tout le site néerlandais a été déclassé d'un coup : 540 impressions par jour en position 18, puis 30 à 100 en position 40 à 50. Tous les gabarits, les Pays-Bas comme la Belgique, mobile comme ordinateur. Le français, lui, est passé de 1 150 à 2 400 impressions par jour.

Ce qui est établi :

- Les pages restent indexées, explorées sans erreur, avec le bon canonique (20 adresses inspectées). Ce n'est pas une panne.
- Robots, redirections, plan du site, données structurées : identiques sur les deux sites.
- Le matin du 9, environ 6 000 fiches bol à trois jours de relevés sont passées en index.
- Le site français a ouvert autant de fiches minces (35 369 au plan du site) sans chuter. Les fiches minces seules n'expliquent donc pas l'écart.

Ce qui distingue le néerlandais, vérifié en ligne le 20 décembre :

- du français dans les pages : « Prix record » 371 fois dans le rayon laptops, « Courbe de prix de chaque modèle. » dans la description de /wanneer-kopen/ps5/, « Avis calculé sur… » et « Livraison chez » sur les fiches ; 654 textes sans traduction dans le dictionnaire ;
- environ 2 100 fiches bol sous un nom français, des descriptions et caractéristiques de marchand en français sur 25 fiches examinées sur 40 ;
- environ 2 500 fiches ont changé d'adresse entre le 7 et le 19 (nom français puis néerlandais), sans redirection.

Cause retenue, probable et non prouvable : Google classe le site comme contenu traduit en masse et de langue mêlée. La fin de la prime de nouveauté d'un domaine de huit jours a pu s'y ajouter. La bascule vers Cloudflare Workers la veille n'a laissé aucune trace d'erreur, mais l'état du 8 et du 9 n'est plus vérifiable.

Non vérifié, à regarder dans l'interface Search Console : actions manuelles, rapport Pages, statistiques d'exploration du 8 au 10 décembre.

## Trois freins en plus de la chute

1. **Les Pays-Bas ne sont pas visés.** `lang="nl-BE"`, « in België » dans les titres, 188 « België » et aucun « Nederland » dans le dictionnaire, événements belges seulement. Or 53 % des impressions venaient des Pays-Bas, marché trois fois plus grand que la Flandre.
2. **Les requêtes du concept n'existent presque pas en néerlandais.** « beste moment om … te kopen », « wanneer … kopen », « prijsverloop » : 10 à 40 recherches par mois. La demande est ailleurs : événements, prix d'un produit, dates de sortie, comparatifs.
3. **Aucune autorité.** 11 domaines référents, de mauvaise qualité. Il faut viser les pages de résultats tenues par de petits sites, pas celles des marchands.

## Plan

### 1. Arrêter les dégâts (fait dans cette branche)

- Zéro texte français : les 654 textes manquants traduits (`nl/textes-rattrapage.json`), `STRICT=1` passe. Traductions non relues par un néerlandophone.
- Une fiche néerlandaise n'est ouverte aux moteurs que si elle a un nom néerlandais dans `data/nl.json`. Effet limité : 180 des 7 320 fiches qui atteignent 14 jours le 21 décembre restent fermées, 7 140 s'ouvrent quand même.
- Description et caractéristiques de marchand retirées de toutes les fiches néerlandaises (page et JSON-LD) : elles sont relevées en français et aucun champ ne dit leur langue.
- Renvoi de langue réparé sur quandacheter.com (le script cherchait `nl-BE`, disparu le 13 décembre).

### 2. Semaine suivante

- Passer `STRICT=1` dans la publication : un texte français non traduit bloque au lieu de sortir.
- Ouvrir les fiches par paliers (par exemple 500 par jour) : 7 140 s'ouvrent d'un coup le 21 décembre, environ 11 000 autres avant la fin du mois.
- Les 3 461 fiches Coolblue sans nom relevé portent un nom français passé mot à mot : les fermer aux moteurs ou relever leur nom néerlandais.
- Redirection quand une fiche change d'adresse.
- Maillage : les pages d'entrée mènent à 6 636 fiches hors index contre 1 794 indexées. Lier d'abord les fiches ouvertes.
- Étoffer les 35 pages solden par rayon (médiane 197 mots) avec le bloc de statistiques du site français.

### 3. Viser les Pays-Bas (décision de fond)

Une seule adresse par page, deux marchés : `lang="nl"`, titres sans « in België », et dans la page les deux jeux de marchands et d'événements. Vocabulaire à doubler : uitverkoop et solden, telefoon et gsm, droger et droogkast, magnetron et microgolfoven, « aanbieding » et « solden ».

### 4. Pages à créer, par ordre de rendement

Volumes mensuels moyens Pays-Bas / Flandre (Google Ads via DataForSEO, 20 décembre).

| Pages | Exemples | Remarque |
|---|---|---|
| Événements marchands | mediamarkt btw weg ermee (1 970 / 380), bol 7-daagse (350 / 170), singles day (3 200 / 1 100), prime day (4 400 / 2 600) | pages de résultats vides ou datées |
| Solden et uitverkoop | solden 2027, wintersolden (100 / 8 900), wanneer beginnen de solden (10 / 3 900), wanneer begint de uitverkoop (320) | pic en janvier, à publier tout de suite |
| Sorties | ps6 release (4 200 / 1 450), samsung s27 (3 600 / 1 740), nieuwe iphone (3 200 / 1 040) | difficulté 0 à 9 |
| Comparatifs avec verdict prix | oled of qled (4 160 / 960), iphone 17 vs 17 pro (1 780 / 550), iphone 16 of 17 (1 730 / 550) | tenus par des vendeurs de coques |
| Prix d'un produit | samsung s26 ultra prijs (2 600 / 640), goedkoopste iphone (2 500 / 990), iphone 17 pro prijs (1 880 / 710) | éviter « ps5 prijs », verrouillé |
| Black Friday par rayon et par magasin | black friday ps5, tv, iphone, mediamarkt, coolblue, bol (8 800 / 3 400 pour les magasins) | à mettre en ligne avant septembre 2027 |

Les guides « beste moment om … te kopen » restent comme pages piliers pour le maillage, sans attendre de trafic direct.

### 5. Autorité

Dix à vingt domaines référents propres en six mois : données de prix citables par la presse (vraies et fausses promos du Black Friday, baromètre des solden), annuaires et médias néerlandais et flamands.

## Estimation

| Horizon | Clics par mois | Condition |
|---|---|---|
| Mars 2027 | 400 à 800 | chute effacée, pages du point 4 publiées en janvier |
| Juin 2027 | 1 300 à 2 600 | positions 5 à 12 sur comparatifs et événements, premiers liens |
| Novembre 2027 | 5 000 à 15 000 sur le mois | pages Black Friday indexées avant septembre |

Sans liens entrants, retenir le bas de chaque fourchette. Onze pages de résultats sur seize testées affichent un aperçu IA, ce qui réduit les clics sur les requêtes d'information.

## Questions ouvertes

- Viser les Pays-Bas à égalité avec la Flandre (point 3) : change les titres et le ton de tout le site.
- Les crédits Semrush et OpenSEO sont épuisés ; les volumes viennent de DataForSEO via Firecrawl.
