# Silo « smartphones » — 17 décembre 2026

But : que /meilleur-moment-pour-acheter/smartphones/ garde seule « quand acheter un smartphone » / « meilleur moment pour acheter un smartphone » et gagne en clics, et que chaque marque ait sa page recadrée sur sa propre requête. Aucune date ni aucun chiffre écrits à la main : tout vient des prix relevés (`src/lib/smartphones-silo.ts`) et se recalcule à chaque publication.

## Point de départ

- GSC (3 mois) : la mère fait 331 impressions, position 7,8, CTR 0,9 %. « quand acheter un smartphone » et « meilleur moment pour acheter un smartphone » sont en position 8,6.
- Le titre précédent (« Quand acheter un smartphone ? Meilleur moment en 2027 ») était le même que celui de tous les rayons. La description ne donnait aucun chiffre propre au rayon.
- Données au 16 décembre 2026 : 703 fiches (bol 338, Coolblue 365), 168 modèles uniques en stock. Relevés quotidiens depuis le 29 novembre 2026 ; avant cette date, seulement des prix d’archives publiques (marqués `a`).

## Schéma du silo

| Page | Rôle | Requête cible | Indexée si |
|---|---|---|---|
| /meilleur-moment-pour-acheter/smartphones/ | Mère | quand acheter un smartphone, meilleur moment pour acheter un smartphone | toujours |
| /quand-acheter/google-pixel/ | Fille (existante, recadrée par son bloc) | quand acheter un Google Pixel | ≥ 5 modèles en stock et ≥ 3 suivis depuis 14 jours (`filleOk`) |
| /quand-acheter/samsung-galaxy-a/ | Fille (nouvelle) | quand acheter un Galaxy A | même seuil |
| /quand-acheter/xiaomi/ | Fille (nouvelle) | quand acheter un Xiaomi (Redmi, Poco) | même seuil |
| /quand-acheter/iphone/…, /quand-acheter/samsung-galaxy…/ | Silos Apple et Galaxy S (autres agents) | — | liés seulement |
| /selection/smartphones-moins-de-300-euros/, …-500-… | Budget (existant, `lib/collections`) | smartphone moins de 300 € / 500 € | règle existante |
| /meilleur/smartphones-entre-…-euros/ | Fourchettes (existantes, `lib/tranches`) | meilleur smartphone entre … et … € | règle existante |

Pas de nouvelle page budget : les sélections et fourchettes existent déjà et sont liées depuis la mère (« Par budget ») et depuis chaque fille.

Pages non créées faute de données : OnePlus (4 modèles en stock, 1 suivi 14 j), Motorola (23 modèles, aucun suivi 14 j), Oppo (11 modèles, aucun suivi 14 j), Nothing (3 modèles), Fairphone (2 modèles). À créer quand une marque passe le seuil `filleOk` (ajouter l’entrée dans `config/families.mjs` et son slug dans `FILLES` et `PAS_NL_FAMILLES`).

## Donnée unique et visuel par page

| Page | Visuel | Donnée unique |
|---|---|---|
| Mère | réponse directe datée sous le titre (verdict du mois, fenêtre de référence réelle) + puces « le bon mois par marque » ; tableau par marque ; frise des générations (existante) | modèles au plus bas relevé après une baisse / à prix stable / au-dessus ; écart médian ancienne/nouvelle génération à stockage égal ; décote de la génération précédente depuis son premier prix connu |
| Google Pixel | chiffres clés + frise des générations Pixel + liste de décote | 7 modèles sur 8 au plus bas relevé après une baisse (16/12) ; Pixel 10 et 10 Pro XL −25 % depuis leur premier prix connu |
| Galaxy A | chiffres clés + frise A1x/A2x/A3x/A5x | écart médian −13 % pour la génération d’avant ; décote A56 −22 %, A36 +15 % |
| Xiaomi | chiffres clés + frise Redmi | Redmi Note 15 plus cher que le Note 17 (+62 €) : l’ancienne génération n’est pas toujours la bonne affaire |

« Quelle marque baisse le plus vite » : classement affiché seulement si au moins 3 marques ont chacune au moins 3 modèles à décote mesurée (90 jours entre premier prix et prix du jour). Au 17/12/2026 : non (Samsung 6, Apple 3, Google 2) → pas de classement.

Honnêteté : la fenêtre de référence est écrite telle qu’elle est (« plus bas relevé depuis le 29 novembre 2026 ») tant qu’elle fait moins de 25 jours ; un premier prix tiré des archives est marqué « (archives) ». La « première apparition » d’une génération sur le site n’est pas utilisée comme date de sortie : la plupart des fiches sont entrées au même moment (29 novembre), au début des relevés quotidiens.

## Titre et extrait de la mère

- Titre : « Quand acheter un smartphone en {année d’achat} ? Le bon mois par marque » (59 signes, sans le nom du site).
- Description : « Meilleur moment pour acheter un smartphone : janvier, septembre et novembre. Au {date}, {n} modèles sur {m} au plus bas relevé, génération précédente jusqu’à {€} de moins. iPhone, Galaxy, Pixel, Xiaomi. »
- Les titres des filles restent ceux du gabarit (« Quand acheter un {X} en {année} ? Meilleur moment, dès … ») : aucun doublon dans le silo, ni avec les guides, sélections et fourchettes (vérifié).

## Variantes

- Néerlandais : Galaxy A et Xiaomi absents (`PAS_NL_FAMILLES`, `config/langues.mjs`), pas de hreflang vers elles ; les blocs du silo ne s’affichent pas (`LANGUE`). Google Pixel garde sa page néerlandaise, sans le bloc.
- France : jumelle /fr/ d’une fille seulement si elle passe le même seuil sur les fiches livrables en France (`filleOuverteFr`, `lib/france`).

## Calendrier éditorial du rayon

| Quand | Quoi |
|---|---|
| Janvier | Soldes : vérifier la part « au plus bas après une baisse » sur la mère ; Galaxy S (silo Galaxy). |
| Fin février – mars | Les relevés quotidiens atteignent 90 jours : la décote se mesure sur nos propres prix, plus seulement sur les archives. Revoir si le classement des marques s’ouvre. |
| Arrivée d’un nouveau Galaxy A | Contrôler la frise de la page Galaxy A (ancienne et nouvelle génération côte à côte). |
| Août – septembre | Présentation des Pixel puis des iPhone (silo Apple) : la page Pixel montre la baisse de la génération d’avant. |
| Novembre | Black Friday : description de la mère et chiffres clés à vérifier dans les résultats. |
| Chaque mois | Ouvrir une fille OnePlus, Motorola ou Oppo dès qu’elle passe `filleOk`. Pas d’article tant que les données ne le rendent pas vrai (historique quotidien de moins de 90 jours). |
